#!/usr/bin/env node
/**
 * 로컬 PC의 Claude Code · Codex · Antigravity 3종 에이전트에
 * 마켓플레이스 플러그인을 일괄 동기화한다(미니 aifx).
 *
 * - 기본값은 현재 dev.goraebap 저장소 1개이며,
 *   `~/.config/goraebap-market/sources.json`에 비공개 레포 등을 추가하면 멀티 레지스트리로 확장된다.
 * - `--local` 옵션을 주면 origin/main 대신 현재 작업 트리(로컬 파일)를 바로 Antigravity 등에 반영한다.
 *
 * 사용법:
 *   node scripts/market/sync-local.mjs                  # origin/main 변경 시 3종 동기화
 *   node scripts/market/sync-local.mjs --force          # SHA 동일해도 강제 동기화
 *   node scripts/market/sync-local.mjs --local          # 현재 로컬 작업 트리 기준으로 Antigravity 즉시 반영
 *   node scripts/market/sync-local.mjs --schedule-hint  # Windows 작업 스케줄러 등록 명령 출력
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO_ROOT } from './lib.mjs';

const STATE_FILE = path.join(os.homedir(), '.cache', 'dev-goraebap', 'plugin-sync.json');
const SOURCES_FILE = path.join(os.homedir(), '.config', 'goraebap-market', 'sources.json');
const ANTIGRAVITY_PLUGINS_ROOT = path.join(os.homedir(), '.gemini', 'config', 'plugins');
const CLAUDE_SKILLS_ROOT = path.join(os.homedir(), '.claude', 'skills');
const CODEX_SKILLS_ROOT = path.join(os.homedir(), '.codex', 'skills');

const args = new Set(process.argv.slice(2));
const force = args.has('--force');
const localMode = args.has('--local');
const isWin = process.platform === 'win32';

if (args.has('--schedule-hint')) {
  const scriptPath = fileURLToPath(import.meta.url);
  console.log('매일 오전 9시 자동 동기화 (Windows PowerShell):');
  console.log(`schtasks /Create /SC DAILY /ST 09:00 /TN "DevGoraebapPluginSync" /TR "node \\"${scriptPath}\\"" /F`);
  console.log('\n삭제 시:');
  console.log('schtasks /Delete /TN "DevGoraebapPluginSync" /F');
  process.exit(0);
}

function runCommand(cmd, cmdArgs, options = {}) {
  const res = isWin
    ? spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/c', cmd, ...cmdArgs], {
        cwd: options.cwd ?? REPO_ROOT,
        encoding: 'utf8',
        stdio: options.inherit ? 'inherit' : 'pipe',
      })
    : spawnSync(cmd, cmdArgs, {
        cwd: options.cwd ?? REPO_ROOT,
        encoding: 'utf8',
        stdio: options.inherit ? 'inherit' : 'pipe',
      });
  return {
    ok: res.status === 0,
    status: res.status ?? 1,
    stdout: (res.stdout || '').trim(),
    stderr: (res.stderr || '').trim(),
  };
}

function loadRegistries() {
  try {
    const parsed = JSON.parse(fs.readFileSync(SOURCES_FILE, 'utf8'));
    if (Array.isArray(parsed.registries) && parsed.registries.length > 0) {
      return parsed.registries;
    }
  } catch {
    // sources.json이 없으면 현재 저장소 1개만 기본 사용
  }
  return [
    {
      name: 'dev-goraebap',
      repo: 'dev-goraebap/dev.goraebap',
      localPath: REPO_ROOT,
      visibility: 'public',
    },
  ];
}

function readState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function writeState(next) {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(next, null, 2) + '\n', 'utf8');
}

function readMarketMeta(repoDir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(repoDir, 'market.json'), 'utf8'));
  } catch {
    return {};
  }
}

function listPluginsFromWorktree(repoDir) {
  const pluginsDir = path.join(repoDir, 'plugins');
  if (!fs.existsSync(pluginsDir)) return [];
  return fs
    .readdirSync(pluginsDir, { withFileTypes: true })
    .filter(e => e.isDirectory() && !e.name.startsWith('.') && fs.existsSync(path.join(pluginsDir, e.name, 'plugin.json')))
    .map(e => e.name)
    .sort();
}

function listSkillNamesFromWorktree(repoDir, pluginName) {
  const skillsDir = path.join(repoDir, 'plugins', pluginName, 'skills');
  if (!fs.existsSync(skillsDir)) return [];
  return fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter(e => e.isDirectory() && !e.name.startsWith('.') && fs.existsSync(path.join(skillsDir, e.name, 'SKILL.md')))
    .map(e => e.name)
    .sort();
}

function syncDirFromGit(repoDir, ref, prefix, dst) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'goraebap-sync-'));
  try {
    const fileList = execFileSync('git', ['ls-tree', '-r', '--name-only', ref, prefix], {
      cwd: repoDir,
      encoding: 'utf8',
    })
      .trim()
      .split(/\r?\n/)
      .filter(Boolean);
    if (fileList.length === 0) throw new Error(`${ref}에서 ${prefix} 파일을 찾지 못했습니다.`);
    for (const gitPath of fileList) {
      const rel = gitPath.slice(prefix.length + 1);
      const outPath = path.join(tmpDir, rel);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      const blob = execFileSync('git', ['show', `${ref}:${gitPath}`], {
        cwd: repoDir,
        maxBuffer: 10 * 1024 * 1024,
      });
      fs.writeFileSync(outPath, blob);
    }
    fs.rmSync(dst, { recursive: true, force: true });
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.cpSync(tmpDir, dst, { recursive: true });
    return fileList.length;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function syncDirFromLocal(src, dst) {
  fs.rmSync(dst, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(src, dst, { recursive: true });
}

function syncUnlistedSkillsToDir(repoDir, unlistedPlugins, targetRoot) {
  const synced = [];
  for (const p of unlistedPlugins) {
    for (const skill of listSkillNamesFromWorktree(repoDir, p)) {
      const dst = path.join(targetRoot, skill);
      if (localMode) {
        syncDirFromLocal(path.join(repoDir, 'plugins', p, 'skills', skill), dst);
      } else {
        syncDirFromGit(repoDir, 'origin/main', `plugins/${p}/skills/${skill}`, dst);
      }
      synced.push(skill);
    }
  }
  return synced;
}

function getGitCommonDir(dir) {
  if (!dir || !fs.existsSync(dir)) return null;
  try {
    const raw = execFileSync('git', ['rev-parse', '--git-common-dir'], {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    const normalized = path.resolve(dir, raw);
    return isWin ? normalized.toLowerCase() : normalized;
  } catch {
    return null;
  }
}

const registries = loadRegistries();
const prevState = readState();
const nextState = { ...prevState, registries: { ...(prevState.registries ?? {}) } };
const hasClaude = runCommand(isWin ? 'where' : 'which', ['claude']).ok;
const hasCodex = runCommand(isWin ? 'where' : 'which', ['codex']).ok;
const invokedCommonDir = localMode ? getGitCommonDir(REPO_ROOT) : null;

let overallOk = true;

for (const reg of registries) {
  const configuredDir = reg.localPath ? path.resolve(reg.localPath) : REPO_ROOT;
  const sameGitRepo =
    localMode && invokedCommonDir !== null && getGitCommonDir(configuredDir) === invokedCommonDir;
  const repoDir = sameGitRepo ? REPO_ROOT : configuredDir;
  if (!fs.existsSync(repoDir)) {
    console.warn(`[SKIP] ${reg.name}: 로컬 경로가 없습니다 (${repoDir})`);
    continue;
  }

  let sha = 'local';
  if (!localMode) {
    const fetchRes = runCommand('git', ['fetch', 'origin', 'main', '--quiet'], { cwd: repoDir });
    if (!fetchRes.ok) {
      console.error(`[FAIL] ${reg.name}: origin/main 조회 실패: ${fetchRes.stderr || fetchRes.stdout}`);
      overallOk = false;
      continue;
    }
    sha = execFileSync('git', ['rev-parse', 'origin/main'], { cwd: repoDir, encoding: 'utf8' }).trim();
    if (!force && prevState.registries?.[reg.name]?.sha === sha) {
      console.log(`[OK] ${reg.name}: 이미 최신 상태입니다 (origin/main ${sha.slice(0, 8)}). 강제 동기화: --force`);
      continue;
    }
  }

  const marketMeta = readMarketMeta(repoDir);
  const plugins = listPluginsFromWorktree(repoDir);
  const listedPlugins = plugins.filter(p => marketMeta.plugins?.[p]?.listed !== false);
  const unlistedPlugins = plugins.filter(p => marketMeta.plugins?.[p]?.listed === false);
  console.log(
    `\n[${reg.name}] 플러그인 ${plugins.length}개 동기화 (${localMode ? `로컬 작업 트리: ${repoDir}` : `origin/main ${sha.slice(0, 8)}`}): ${plugins.join(', ')}`,
  );
  const results = [];

  // Claude Code (공개 플러그인은 마켓플레이스, 비공개 유틸리티는 ~/.claude/skills)
  if (hasClaude) {
    let claudeOk = true;
    const notes = [];
    if (!localMode && reg.repo && listedPlugins.length > 0) {
      const mkt = runCommand('claude', ['plugin', 'marketplace', 'update', reg.name], { cwd: repoDir });
      if (!mkt.ok) {
        runCommand('claude', ['plugin', 'marketplace', 'add', reg.repo], { cwd: repoDir });
      }
      for (const p of listedPlugins) {
        runCommand('claude', ['plugin', 'uninstall', `${p}@${reg.name}`], { cwd: repoDir });
        const inst = runCommand('claude', ['plugin', 'install', `${p}@${reg.name}`], { cwd: repoDir });
        if (!inst.ok) {
          claudeOk = false;
          notes.push(`${p}: ${(inst.stderr || inst.stdout).split('\n')[0]}`);
        }
      }
    }
    let unlistedSkills = [];
    if (unlistedPlugins.length > 0) {
      try {
        unlistedSkills = syncUnlistedSkillsToDir(repoDir, unlistedPlugins, CLAUDE_SKILLS_ROOT);
      } catch (error) {
        claudeOk = false;
        notes.push(`skills: ${String(error.message || error)}`);
      }
    }
    const okParts = [];
    if (!localMode && reg.repo) okParts.push(`마켓 ${listedPlugins.length}개`);
    if (unlistedSkills.length > 0) okParts.push(`로컬 스킬 ${unlistedSkills.join(', ')}`);
    results.push({
      agent: 'Claude Code',
      ok: claudeOk,
      note: claudeOk ? `${okParts.join(' + ') || '변경 없음'} 동기화 완료` : notes.join('; '),
    });
  } else {
    results.push({ agent: 'Claude Code', ok: true, note: 'CLI 미설치(건너뜀)' });
  }

  // Codex (공개 플러그인은 마켓플레이스, 비공개 유틸리티는 ~/.codex/skills)
  if (hasCodex) {
    let codexOk = true;
    const notes = [];
    if (!localMode && reg.repo && listedPlugins.length > 0) {
      const mkt = runCommand('codex', ['plugin', 'marketplace', 'upgrade', reg.name], { cwd: repoDir });
      if (!mkt.ok) {
        runCommand('codex', ['plugin', 'marketplace', 'add', reg.repo, '--ref', 'main'], { cwd: repoDir });
      }
      for (const p of listedPlugins) {
        runCommand('codex', ['plugin', 'remove', `${p}@${reg.name}`], { cwd: repoDir });
        const add = runCommand('codex', ['plugin', 'add', `${p}@${reg.name}`], { cwd: repoDir });
        if (!add.ok) {
          codexOk = false;
          notes.push(`${p}: ${(add.stderr || add.stdout).split('\n')[0]}`);
        }
      }
    }
    let unlistedSkills = [];
    if (unlistedPlugins.length > 0) {
      try {
        unlistedSkills = syncUnlistedSkillsToDir(repoDir, unlistedPlugins, CODEX_SKILLS_ROOT);
      } catch (error) {
        codexOk = false;
        notes.push(`skills: ${String(error.message || error)}`);
      }
    }
    const okParts = [];
    if (!localMode && reg.repo) okParts.push(`마켓 ${listedPlugins.length}개`);
    if (unlistedSkills.length > 0) okParts.push(`로컬 스킬 ${unlistedSkills.join(', ')}`);
    results.push({
      agent: 'Codex',
      ok: codexOk,
      note: codexOk ? `${okParts.join(' + ') || '변경 없음'} 동기화 완료` : notes.join('; '),
    });
  } else {
    results.push({ agent: 'Codex', ok: true, note: 'CLI 미설치(건너뜀)' });
  }

  // Antigravity (공개·비공개 플러그인 모두 ~/.gemini/config/plugins에 동기화)
  try {
    let fileTotal = 0;
    for (const p of plugins) {
      const dst = path.join(ANTIGRAVITY_PLUGINS_ROOT, p);
      if (localMode) {
        syncDirFromLocal(path.join(repoDir, 'plugins', p), dst);
      } else {
        fileTotal += syncDirFromGit(repoDir, 'origin/main', `plugins/${p}`, dst);
      }
    }
    results.push({
      agent: 'Antigravity',
      ok: true,
      note: localMode ? `${plugins.length}개 로컬 복사 완료` : `${plugins.length}개 (${fileTotal}개 파일) 동기화 완료`,
    });
  } catch (error) {
    results.push({ agent: 'Antigravity', ok: false, note: String(error.message || error) });
  }

  for (const item of results) {
    console.log(`- [${item.ok ? 'OK' : 'FAIL'}] ${item.agent}: ${item.note}`);
  }

  const regOk = results.every(r => r.ok);
  if (regOk && !localMode) {
    nextState.registries[reg.name] = { sha, syncedAt: new Date().toISOString() };
  }
  if (!regOk) overallOk = false;
}

if (overallOk && !localMode) {
  writeState(nextState);
}
process.exit(overallOk ? 0 : 1);
