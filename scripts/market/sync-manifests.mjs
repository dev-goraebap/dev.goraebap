#!/usr/bin/env node
/**
 * plugins/<x>/plugin.json + market.json을 단일 원본으로 삼아
 * 에이전트별 매니페스트(.claude-plugin/plugin.json, .codex-plugin/plugin.json),
 * Codex 명시 호출 정책(skills/<skill>/agents/openai.yaml),
 * 루트 마켓플레이스(.claude-plugin/marketplace.json, .agents/plugins/marketplace.json)를 동기화한다.
 *
 * 사용법:
 *   node scripts/market/sync-manifests.mjs          # 파일 생성·갱신
 *   node scripts/market/sync-manifests.mjs --check  # 변경 필요한 파일이 있으면 실패(CI용)
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO_ROOT, discoverPlugins, jsonString, readMarket, writeIfChanged } from './lib.mjs';

const CODEX_EXPLICIT_YAML = 'policy:\n  allow_implicit_invocation: false\n';

export async function computeExpectedManifests(repoRoot = REPO_ROOT) {
  const market = await readMarket(repoRoot);
  const plugins = await discoverPlugins(repoRoot);
  const expected = new Map();

  const claudeMarketplacePlugins = [];
  const codexMarketplacePlugins = [];

  for (const plugin of plugins) {
    const { id, manifest, marketMeta, skills } = plugin;
    const relPluginDir = `plugins/${id}`;

    // 1) Claude plugin manifest
    const claudeManifest = {
      name: manifest.name,
      version: manifest.version,
      description: manifest.description,
      author: manifest.author ?? market.owner,
      skills: './skills/',
    };
    expected.set(`${relPluginDir}/.claude-plugin/plugin.json`, jsonString(claudeManifest));

    // 2) Codex plugin manifest
    const codexManifest = {
      name: manifest.name,
      version: manifest.version,
      description: manifest.description,
      author: manifest.author ?? market.owner,
      skills: './skills/',
      requires_local_executor: true,
      interface: {
        displayName: manifest.displayName ?? manifest.name,
        shortDescription: manifest.description,
        developerName: market.owner?.name ?? market.name,
      },
    };
    expected.set(`${relPluginDir}/.codex-plugin/plugin.json`, jsonString(codexManifest));

    // 3) Codex explicit invocation policy per skill (explicit 전용 플러그인에만 생성)
    if (marketMeta.invocation === 'explicit') {
      for (const skillName of skills) {
        expected.set(`${relPluginDir}/skills/${skillName}/agents/openai.yaml`, CODEX_EXPLICIT_YAML);
      }
    }

    // 4) Root marketplace entries (listed !== false)
    if (marketMeta.listed !== false) {
      claudeMarketplacePlugins.push({
        name: manifest.name,
        source: `./${relPluginDir}`,
        description: manifest.description,
      });
      codexMarketplacePlugins.push({
        name: manifest.name,
        source: {
          source: 'local',
          path: `./${relPluginDir}`,
        },
        policy: {
          installation: 'AVAILABLE',
          authentication: 'ON_INSTALL',
        },
        category: marketMeta.category ?? 'Productivity',
      });
    }
  }

  expected.set(
    '.claude-plugin/marketplace.json',
    jsonString({
      name: market.name,
      description: market.description,
      owner: market.owner,
      plugins: claudeMarketplacePlugins,
    }),
  );

  expected.set(
    '.agents/plugins/marketplace.json',
    jsonString({
      name: market.name,
      interface: {
        displayName: market.displayName ?? market.name,
      },
      plugins: codexMarketplacePlugins,
    }),
  );

  return { expected, plugins, market };
}

export async function syncManifests({ checkOnly = false, repoRoot = REPO_ROOT } = {}) {
  const { expected, plugins } = await computeExpectedManifests(repoRoot);
  const stale = [];
  let updated = 0;

  for (const [relPath, content] of expected) {
    const absPath = path.join(repoRoot, relPath);
    if (checkOnly) {
      const actual = await fs.readFile(absPath, 'utf8').catch(() => null);
      if (actual?.replace(/\r\n/g, '\n') !== content) stale.push(relPath);
    } else {
      const changed = await writeIfChanged(absPath, content);
      if (changed) updated++;
    }
  }

  return { stale, updated, total: expected.size, pluginCount: plugins.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const checkOnly = process.argv.includes('--check');
  const res = await syncManifests({ checkOnly });
  if (checkOnly) {
    if (res.stale.length > 0) {
      console.error(
        `매니페스트가 최신이 아닙니다. \`node scripts/market/sync-manifests.mjs\`를 실행하세요:\n- ${res.stale.join('\n- ')}`,
      );
      process.exit(1);
    }
    console.log(`매니페스트 최신 확인 완료 (플러그인 ${res.pluginCount}개, 생성 파일 ${res.total}개)`);
  } else {
    console.log(
      `매니페스트 동기화 완료 (플러그인 ${res.pluginCount}개, 총 ${res.total}개 중 ${res.updated}개 갱신)`,
    );
  }
}
