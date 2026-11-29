import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const PLUGINS_DIR = path.join(REPO_ROOT, 'plugins');
export const MARKET_FILE = path.join(REPO_ROOT, 'market.json');

export const ANTIGRAVITY_ALLOWED_FIELDS = new Set([
  'name',
  'displayName',
  'version',
  'description',
  'logo',
  'suggestedPrompts',
  'author',
  'homepage',
  'repository',
  'disabled',
]);

export const ANTIGRAVITY_EXPLICIT_PREFIX = '사용자가 명시적으로 호출했을 때만 사용합니다. ';

export const jsonString = value => `${JSON.stringify(value, null, 2)}\n`;

export async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function readMarket(repoRoot = REPO_ROOT) {
  const raw = await fs.readFile(path.join(repoRoot, 'market.json'), 'utf8');
  return JSON.parse(raw);
}

/**
 * 플러그인 목록을 plugins/<name>/plugin.json 기준으로 수집한다.
 */
export async function discoverPlugins(repoRoot = REPO_ROOT) {
  const pluginsDir = path.join(repoRoot, 'plugins');
  const entries = await fs.readdir(pluginsDir, { withFileTypes: true }).catch(() => []);
  const market = await readMarket(repoRoot);
  const out = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name.startsWith('_')) continue;
    const dir = path.join(pluginsDir, entry.name);
    const manifestPath = path.join(dir, 'plugin.json');
    if (!(await exists(manifestPath))) continue;
    const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
    const marketMeta = market.plugins?.[entry.name] ?? {
      tier: 'experimental',
      channel: 'canary',
      category: 'Productivity',
      invocation: 'explicit',
      listed: true,
    };
    const skillsDir = path.join(dir, 'skills');
    const skillEntries = await fs.readdir(skillsDir, { withFileTypes: true }).catch(() => []);
    const skills = [];
    for (const sk of skillEntries) {
      if (!sk.isDirectory()) continue;
      const skillFile = path.join(skillsDir, sk.name, 'SKILL.md');
      if (await exists(skillFile)) skills.push(sk.name);
    }
    skills.sort();
    out.push({
      id: entry.name,
      dir,
      manifestPath,
      manifest,
      marketMeta,
      skills,
    });
  }

  // market.json에 선언된 순서를 우선하고 나머지는 알파벳 정렬
  const declaredOrder = Object.keys(market.plugins ?? {});
  out.sort((a, b) => {
    const ia = declaredOrder.indexOf(a.id);
    const ib = declaredOrder.indexOf(b.id);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.id.localeCompare(b.id);
  });
  return out;
}

/**
 * 단순 평면 YAML frontmatter 파서 (외부 npm 의존성 없이 Node 내장만으로 동작).
 */
export function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);
  if (!match) return { hasFrontmatter: false, meta: {}, body: normalized };
  const meta = {};
  const lines = match[1].split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = /^([a-zA-Z0-9_-]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const key = kv[1];
    let val = kv[2].trim();
    if (val === '|' || val === '>') {
      const block = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1] === '')) {
        i++;
        block.push(lines[i].replace(/^\s{2}/, ''));
      }
      meta[key] = (val === '>' ? block.join(' ') : block.join('\n')).trim();
      continue;
    }
    if (val === 'true') meta[key] = true;
    else if (val === 'false') meta[key] = false;
    else if (/^-?\d+$/.test(val)) meta[key] = Number(val);
    else if (val.startsWith('"') && val.endsWith('"')) {
      try {
        meta[key] = JSON.parse(val);
      } catch {
        meta[key] = val.slice(1, -1);
      }
    } else if (val.startsWith("'") && val.endsWith("'")) {
      meta[key] = val.slice(1, -1).replace(/''/g, "'");
    } else {
      meta[key] = val;
    }
  }
  return { hasFrontmatter: true, meta, body: match[2] };
}

export async function walkFiles(dir, base = dir, out = []) {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkFiles(full, base, out);
    } else {
      out.push({
        abs: full,
        rel: path.relative(base, full).split(path.sep).join('/'),
      });
    }
  }
  return out;
}

export async function writeIfChanged(filePath, content) {
  const prev = await fs.readFile(filePath, 'utf8').catch(() => null);
  if (prev?.replace(/\r\n/g, '\n') === content) return false;
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, content, 'utf8');
  return true;
}

export function estimateTokens(text) {
  // 한글/영문 혼합 마크다운 근사치 (공백·한글 음절 비중 반영)
  const chars = text.length;
  const korean = (text.match(/[가-힣]/g) ?? []).length;
  const other = chars - korean;
  return Math.ceil(korean * 0.7 + other * 0.28);
}
