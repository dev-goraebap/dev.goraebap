#!/usr/bin/env node
/**
 * 제로-빌드 유니버설 마켓플레이스 정적 린터.
 *
 * 검사 항목:
 * 1. 매니페스트 정합성 (sync-manifests.mjs --check)
 * 2. Antigravity plugin.json 허용 필드 · README.md 최소 길이
 * 3. 모든 SKILL.md frontmatter · 500줄 상한 · 컨텍스트 예산 · 3종 명시 호출 잠금
 * 4. 로컬 마크다운 링크·앵커 무결성, 고아 문서 탐지, 40자리 고정 커밋 링크 검사
 * 5. fullstack 공통 지침 순수성 검사 (스택 이름·예시 프로젝트 미포함)
 * 6. 공개 마켓 기밀/로컬 경로 유출 차단
 * 7. 로컬에 claude CLI가 있으면 `claude plugin validate` 자동 실행 (--skip-cli로 생략 가능)
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ANTIGRAVITY_ALLOWED_FIELDS,
  ANTIGRAVITY_EXPLICIT_PREFIX,
  REPO_ROOT,
  discoverPlugins,
  estimateTokens,
  exists,
  parseFrontmatter,
  readMarket,
  walkFiles,
} from './lib.mjs';
import { syncManifests } from './sync-manifests.mjs';

const STACK_FILE_NAMES = new Set(['react', 'react-tanstack', 'angular', 'spring', 'springboot', 'nestjs']);
const STACK_LEAK_RE =
  /\b(React|TanStack|Vite|Spring|jOOQ|Flyway|shadcn|Tailwind|Base UI|Tiptap|Lombok|SQLite|PostgreSQL|Java|Gradle|Storybook|Angular|NestJS|HTMX)\b/;
const EXAMPLE_PROJECT_RE = /\bcowork\b/i;
const GITHUB_PINNED_LINK = /^https:\/\/github\.com\/[^/]+\/[^/]+\/(?:blob|tree)\/([0-9a-f]{40})\/([^#?]+)/;
const GITHUB_UNPINNED_BLOB = /^https:\/\/github\.com\/[^/]+\/[^/]+\/(?:blob|tree)\/(?!([0-9a-f]{40})\/)/;
const GENERATED_STACK_NAV = /^(?:-\s+)?(?:스택별 구현|프레임워크별 구현)(?: 파일| 규칙)?:/;
const SECRET_PATTERNS = [
  /ghp_[A-Za-z0-9]{30,}/,
  /sk-[A-Za-z0-9_-]{24,}/,
  /AKIA[0-9A-Z]{16}/,
  /C:\\Users\\[^\\\s]+/i,
  /\/Users\/[^/\s]+\//,
];

const toAnchor = heading =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');

const isWin = process.platform === 'win32';
const args = new Set(process.argv.slice(2));
const skipCli = args.has('--skip-cli');

const market = await readMarket();
const plugins = await discoverPlugins();
assert(plugins.length > 0, 'plugins/ 디렉토리에 유효한 플러그인이 없습니다.');

// 1) 매니페스트 최신성 확인
const manifestRes = await syncManifests({ checkOnly: true });
assert.equal(
  manifestRes.stale.length,
  0,
  `매니페스트가 최신이 아닙니다. \`node scripts/market/sync-manifests.mjs\`를 먼저 실행하세요: ${manifestRes.stale.join(', ')}`,
);

let totalSkills = 0;
let totalLinks = 0;
let totalAnchors = 0;
let totalPinned = 0;
let totalPure = 0;
const warnings = [];

for (const plugin of plugins) {
  const { id, dir, manifest, marketMeta, skills } = plugin;

  // 2) plugin.json 검증
  assert.equal(manifest.name, id, `plugin.json의 name(${manifest.name})이 폴더명(${id})과 다릅니다.`);
  assert(typeof manifest.version === 'string' && /^\d+\.\d+\.\d+/.test(manifest.version), `SemVer version이 필요합니다: ${id}`);
  assert(typeof manifest.description === 'string' && manifest.description.length > 0, `description이 비었습니다: ${id}`);
  for (const key of Object.keys(manifest)) {
    assert(ANTIGRAVITY_ALLOWED_FIELDS.has(key), `plugins/${id}/plugin.json에 허용되지 않은 필드: ${key}`);
  }
  if (manifest.logo) {
    assert(
      /\.(svg|png|jpe?g|webp)$/i.test(manifest.logo) && !/^(https?:|\/)/.test(manifest.logo),
      `plugins/${id}/plugin.json의 logo 경로가 올바르지 않습니다: ${manifest.logo}`,
    );
    assert(await exists(path.join(dir, manifest.logo)), `plugins/${id} 로고 파일이 없습니다: ${manifest.logo}`);
  }

  // README.md 검증 (claude plugin validate 요구: 최소 40단어 이상 권장)
  const readmePath = path.join(dir, 'README.md');
  assert(await exists(readmePath), `plugins/${id}/README.md가 없습니다.`);
  const readmeText = await fs.readFile(readmePath, 'utf8');
  if (readmeText.trim().split(/\s+/).length < 25) {
    warnings.push(`plugins/${id}/README.md가 너무 짧습니다(디렉토리 제출 기준 40단어 권장).`);
  }

  assert(skills.length > 0, `plugins/${id}/skills/에 스킬이 없습니다.`);
  const skillsRoot = path.join(dir, 'skills');

  // 3) 스킬별 SKILL.md + 명시 호출 잠금 + 마크다운 링크/순수성 검사
  for (const skillName of skills) {
    const skillDir = path.join(skillsRoot, skillName);
    const skillFile = path.join(skillDir, 'SKILL.md');
    const raw = (await fs.readFile(skillFile, 'utf8')).replace(/\r\n/g, '\n');
    const { hasFrontmatter, meta } = parseFrontmatter(raw);
    assert(hasFrontmatter, `SKILL.md frontmatter가 잘못됐습니다: ${skillFile}`);
    assert.equal(meta.name, skillName, `스킬 name이 폴더명과 다릅니다: ${skillFile}`);
    assert(typeof meta.description === 'string' && meta.description.length > 0, `description이 비었습니다: ${skillFile}`);
    assert(meta.name.length <= 64, `스킬 name이 64자를 넘습니다: ${skillFile}`);

    const lineCount = raw.split('\n').length;
    assert(lineCount < 500, `SKILL.md가 500줄 이상입니다(${lineCount}줄): ${skillFile}`);
    const descTokens = estimateTokens(meta.description);
    if (descTokens > 160) {
      warnings.push(`${id}/${skillName} description이 깁니다(~${descTokens}토큰, 150토큰 이내 권장).`);
    }

    const openaiYamlPath = path.join(skillDir, 'agents', 'openai.yaml');
    if (marketMeta.invocation === 'explicit') {
      assert.equal(
        meta['disable-model-invocation'],
        true,
        `Claude 명시 호출 잠금(disable-model-invocation: true)이 없습니다: ${skillFile}`,
      );
      assert(
        meta.description.startsWith(ANTIGRAVITY_EXPLICIT_PREFIX) || meta.description.includes('명시적으로 호출'),
        `Antigravity 명시 호출 안내가 description에 없습니다: ${skillFile}`,
      );
      assert(await exists(openaiYamlPath), `Codex 명시 호출 잠금이 없습니다: ${openaiYamlPath}`);
      const openaiYaml = await fs.readFile(openaiYamlPath, 'utf8');
      assert(openaiYaml.includes('allow_implicit_invocation: false'), `Codex 정책이 잘못됐습니다: ${openaiYamlPath}`);
    } else if (marketMeta.invocation === 'conditional') {
      assert.notEqual(
        meta['disable-model-invocation'],
        true,
        `conditional 플러그인에는 disable-model-invocation: true를 두지 않습니다: ${skillFile}`,
      );
      assert(
        meta.description.includes('AGENTS.md') && meta.description.includes('명시적으로 호출'),
        `conditional 스킬 description에는 AGENTS.md 조건과 명시 호출 안내가 함께 있어야 합니다: ${skillFile}`,
      );
      assert(
        !(await exists(openaiYamlPath)),
        `conditional 플러그인에는 Codex 명시 호출 잠금(agents/openai.yaml)을 두지 않습니다: ${openaiYamlPath}`,
      );
    }

    // 4) 스킬 내부 모든 .md 파일 순회 검사
    const files = await walkFiles(skillDir, skillDir);
    const mdFiles = files.filter(f => f.rel.endsWith('.md'));

    for (const { abs, rel } of mdFiles) {
      const content = (await fs.readFile(abs, 'utf8')).replace(/\r\n/g, '\n');
      const { body } = parseFrontmatter(content);
      const baseName = path.basename(abs, '.md');
      const isStackFile = STACK_FILE_NAMES.has(baseName);
      const isGlossary = baseName === 'glossary';
      const isSkillEntry = rel === 'SKILL.md';

      // 공개 마켓 기밀·로컬 경로 차단
      if (market.visibility === 'public') {
        assert(!content.includes('.local/'), `로컬 참고 자료 경로(.local/)가 공개 스킬에 포함됐습니다: ${abs}`);
        for (const pattern of SECRET_PATTERNS) {
          assert(!pattern.test(content), `공개 스킬에 민감/로컬 경로 패턴(${pattern})이 감지됐습니다: ${abs}`);
        }
      }

      // fullstack 공통 지침 순수성 검사 (스택 파일·용어집·SKILL.md 제외)
      if (marketMeta.enforcePurity && !isStackFile && !isGlossary && !isSkillEntry) {
        const lines = body.split('\n');
        const badIdx = lines.findIndex(line => {
          const trimmed = line.trim();
          if (GENERATED_STACK_NAV.test(trimmed)) return false;
          return (
            STACK_LEAK_RE.test(line) ||
            EXAMPLE_PROJECT_RE.test(line) ||
            line.includes('github.com/dev-goraebap/cowork')
          );
        });
        assert(
          badIdx < 0,
          `공통 지침에 스택 이름·예시 프로젝트 참조가 있습니다(스택 파일로 이동): ${abs}:${badIdx + 1} ${lines[badIdx]?.trim().slice(0, 80)}`,
        );
        totalPure++;
      } else if (marketMeta.enforcePurity && isStackFile) {
        assert(/^## .+$/m.test(body), `스택 파일에 ## 절이 없습니다: ${abs}`);
      }

      // 링크·앵커·고정 커밋 링크 검사
      const withoutCode = body.replace(/```[\s\S]*?```/g, '');
      for (const [, href] of withoutCode.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
        if (marketMeta.enforcePurity && isStackFile) {
          if (GITHUB_PINNED_LINK.test(href)) {
            totalPinned++;
            continue;
          }
          assert(
            !GITHUB_UNPINNED_BLOB.test(href),
            `예시 GitHub 링크는 40자리 고정 커밋 주소여야 합니다: ${abs} (${href})`,
          );
        }
        if (marketMeta.enforcePurity && !isStackFile) {
          assert(
            !href.includes('github.com/dev-goraebap/dev.goraebap/'),
            `예시 원본 코드는 원본 저장소의 고정 커밋으로 겁니다: ${abs} (${href})`,
          );
        }
        if (/^(https?:|mailto:|#)/.test(href)) continue;
        const [relHref, anchor] = href.split('#');
        const target = path.resolve(path.dirname(abs), decodeURI(relHref));
        assert(!path.relative(skillsRoot, target).startsWith('..'), `플러그인 스킬 외부 로컬 링크: ${abs} (${href})`);
        assert(await exists(target), `없는 파일을 가리킵니다: ${abs} (${href})`);
        if (anchor && target.endsWith('.md')) {
          const targetText = (await fs.readFile(target, 'utf8')).replace(/\r\n/g, '\n');
          const headings = [...targetText.matchAll(/^#+ (.+)$/gm)].map(([, h]) => toAnchor(h));
          assert(headings.includes(decodeURIComponent(anchor)), `없는 제목을 가리키는 앵커입니다: ${abs} (${href})`);
          totalAnchors++;
        }
        totalLinks++;
      }
    }

    totalSkills++;
  }
}

// 5) 로컬 claude CLI가 있으면 공식 validate 추가 실행
let cliValidated = 0;
if (!skipCli) {
  const hasClaude = spawnSync(isWin ? 'where.exe' : 'which', ['claude'], { encoding: 'utf8' }).status === 0;
  if (hasClaude) {
    const mkt = spawnSync('claude', ['plugin', 'validate', REPO_ROOT], { encoding: 'utf8' });
    assert.equal(mkt.status, 0, `claude plugin validate (marketplace) 실패:\n${mkt.stdout}\n${mkt.stderr}`);
    cliValidated++;
    for (const plugin of plugins) {
      const res = spawnSync('claude', ['plugin', 'validate', plugin.dir], { encoding: 'utf8' });
      assert.equal(res.status, 0, `claude plugin validate (${plugin.id}) 실패:\n${res.stdout}\n${res.stderr}`);
      cliValidated++;
    }
  }
}

if (warnings.length > 0) {
  console.warn(`경고 ${warnings.length}건:\n- ${warnings.join('\n- ')}`);
}

console.log(
  `마켓 린트 통과: 플러그인 ${plugins.length}개, 스킬 ${totalSkills}개, 로컬 링크 ${totalLinks}개, 앵커 ${totalAnchors}개, 고정 커밋 ${totalPinned}개, 공통 순수성 ${totalPure}개${cliValidated ? `, claude validate ${cliValidated}건` : ''}`,
);
