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

function listPluginsFromWorktree(repoDir) {
  const pluginsDir = path.join(repoDir, 'plugins');
  if (!fs.existsSync(pluginsDir)) return [];
  return fs
    .readdirSync(pluginsDir, { withFileTypes: true })
    .filter(e => e.isDirectory() && !e.name.startsWith('.') && fs.existsSync(path.join(pluginsDir, e.name, 'plugin.json')))
    .map(e => e.name)
    .sort();
}

function syncAntigravityFromGit(repoDir, ref, pluginName) {
  const prefix = `plugins/${pluginName}`;
  const dst = path.join(ANTIGRAVITY_PLUGINS_ROOT, pluginName);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `goraebap-agy-${pluginName}-`));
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

function syncAntigravityFromLocal(repoDir, pluginName) {
  const src = path.join(repoDir, 'plugins', pluginName);
  const dst = path.join(ANTIGRAVITY_PLUGINS_ROOT, pluginName);
  fs.rmSync(dst, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(src, dst, { recursive: true });
}

const registries = loadRegistries();
const prevState = readState();
const nextState = { ...prevState, registries: { ...(prevState.registries ?? {}) } };
const hasClaude = runCommand(isWin ? 'where' : 'which', ['claude']).ok;
const hasCodex = runCommand(isWin ? 'where' : 'which', ['codex']).ok;

let overallOk = true;

for (const reg of registries) {
  const repoDir = reg.localPath ? path.resolve(reg.localPath) : REPO_ROOT;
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

  const plugins = listPluginsFromWorktree(repoDir);
  console.log(`\n[${reg.name}] 플러그인 ${plugins.length}개 동기화 (${localMode ? '로컬 작업 트리' : `origin/main ${sha.slice(0, 8)}`}): ${plugins.join(', ')}`);
  const results = [];

  // Claude Code (원격 마켓플레이스 동기화)
  if (hasClaude && !localMode && reg.repo) {
    const mkt = runCommand('claude', ['plugin', 'marketplace', 'update', reg.name], { cwd: repoDir });
    if (!mkt.ok) {
      runCommand('claude', ['plugin', 'marketplace', 'add', reg.repo], { cwd: repoDir });
    }
    let claudeOk = true;
    const notes = [];
    for (const p of plugins) {
      runCommand('claude', ['plugin', 'uninstall', `${p}@${reg.name}`], { cwd: repoDir });
      const inst = runCommand('claude', ['plugin', 'install', `${p}@${reg.name}`], { cwd: repoDir });
      if (!inst.ok) {
        claudeOk = false;
        notes.push(`${p}: ${(inst.stderr || inst.stdout).split('\n')[0]}`);
      }
    }
    results.push({ agent: 'Claude Code', ok: claudeOk, note: claudeOk ? `${plugins.length}개 최신화 완료` : notes.join('; ') });
  } else {
    results.push({ agent: 'Claude Code', ok: true, note: localMode ? '--local 모드 건너뜀' : 'CLI 미설치(건너뜀)' });
  }

  // Codex (원격 마켓플레이스 동기화)
  if (hasCodex && !localMode && reg.repo) {
    const mkt = runCommand('codex', ['plugin', 'marketplace', 'upgrade', reg.name], { cwd: repoDir });
    if (!mkt.ok) {
      runCommand('codex', ['plugin', 'marketplace', 'add', reg.repo, '--ref', 'main'], { cwd: repoDir });
    }
    let codexOk = true;
    const notes = [];
    for (const p of plugins) {
      runCommand('codex', ['plugin', 'remove', `${p}@${reg.name}`], { cwd: repoDir });
      const add = runCommand('codex', ['plugin', 'add', `${p}@${reg.name}`], { cwd: repoDir });
      if (!add.ok) {
        codexOk = false;
        notes.push(`${p}: ${(add.stderr || add.stdout).split('\n')[0]}`);
      }
    }
    results.push({ agent: 'Codex', ok: codexOk, note: codexOk ? `${plugins.length}개 최신화 완료` : notes.join('; ') });
  } else {
    results.push({ agent: 'Codex', ok: true, note: localMode ? '--local 모드 건너뜀' : 'CLI 미설치(건너뜀)' });
  }

  // Antigravity
  try {
    let fileTotal = 0;
    for (const p of plugins) {
      if (localMode) {
        syncAntigravityFromLocal(repoDir, p);
      } else {
        fileTotal += syncAntigravityFromGit(repoDir, 'origin/main', p);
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
