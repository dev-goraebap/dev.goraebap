#!/usr/bin/env node
/**
 * Gitea (https://goraebap.xyz/studio/dev.goraebap) 이슈·PR 관리 초경량 CLI (외부 의존성 0).
 *
 * 토큰 탐색 순서:
 *   1. process.env.GITEA_TOKEN
 *   2. ~/.gitea-token
 *
 * 주요 명령:
 *   node scripts/gitea.mjs issue list [--state open|closed|all] [--label a,b] [--json]
 *   node scripts/gitea.mjs issue view <number> [--json]
 *   node scripts/gitea.mjs issue create --title "..." [--body "..."] [--body-file path] [--label a,b]
 *   node scripts/gitea.mjs issue edit <number> [--title "..."] [--body "..."] [--body-file path] [--add-label a,b] [--close|--reopen]
 *   node scripts/gitea.mjs issue comment <number> (--body "..." | --body-file path)
 *   node scripts/gitea.mjs pr list [--state open|closed|all] [--json]
 *   node scripts/gitea.mjs pr create --title "..." --head <branch> [--base main] [--body "..."] [--body-file path] [--draft]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE_URL = (process.env.GITEA_URL || 'https://goraebap.xyz').replace(/\/+$/, '');
const OWNER = process.env.GITEA_OWNER || 'studio';
const REPO = process.env.GITEA_REPO || 'dev.goraebap';

function loadToken() {
  if (process.env.GITEA_TOKEN) return process.env.GITEA_TOKEN.trim();
  const candidates = [path.join(os.homedir(), '.gitea-token')];
  for (const file of candidates) {
    if (fs.existsSync(file)) {
      const val = fs.readFileSync(file, 'utf8').trim();
      if (val) return val;
    }
  }
  return '';
}

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positionals.push(arg);
      continue;
    }
    const key = arg.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      flags[key] = true;
    } else {
      flags[key] = next;
      i++;
    }
  }
  return { positionals, flags };
}

function readBody(flags) {
  if (flags['body-file']) return fs.readFileSync(String(flags['body-file']), 'utf8');
  if (typeof flags.body === 'string') return flags.body;
  return undefined;
}

async function api(method, endpoint, body) {
  const token = loadToken();
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `token ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE_URL}/api/v1${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const msg = typeof data === 'object' && data?.message ? data.message : text;
    throw new Error(`Gitea API ${method} ${endpoint} failed (${res.status}): ${msg}`);
  }
  return data;
}

async function resolveLabelIds(csv) {
  if (!csv) return [];
  const names = String(csv)
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  if (names.length === 0) return [];
  const all = await api('GET', `/repos/${OWNER}/${REPO}/labels?limit=100`);
  const byName = new Map(all.map(l => [l.name, l.id]));
  const ids = [];
  for (const name of names) {
    const id = byName.get(name);
    if (!id) throw new Error(`라벨을 찾을 수 없습니다: ${name}`);
    ids.push(id);
  }
  return ids;
}

function printIssueSummary(issue) {
  const labels = (issue.labels || []).map(l => l.name).join(', ');
  const author = issue.user?.login || '?';
  console.log(`#${issue.number} [${issue.state}] ${issue.title} (${author})${labels ? ` [${labels}]` : ''}`);
}

async function main() {
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const [resource, action, target] = positionals;

  if (resource === 'issue') {
    if (action === 'list') {
      const params = new URLSearchParams({
        type: 'issues',
        state: String(flags.state || 'open'),
        limit: String(flags.limit || '50'),
      });
      if (flags.label) params.set('labels', String(flags.label));
      const issues = await api('GET', `/repos/${OWNER}/${REPO}/issues?${params.toString()}`);
      if (flags.json) {
        console.log(JSON.stringify(issues, null, 2));
      } else if (issues.length === 0) {
        console.log('(열린 이슈 없음)');
      } else {
        for (const issue of issues) printIssueSummary(issue);
      }
      return;
    }

    if (action === 'view') {
      if (!target) throw new Error('이슈 번호가 필요합니다.');
      const [issue, comments] = await Promise.all([
        api('GET', `/repos/${OWNER}/${REPO}/issues/${target}`),
        api('GET', `/repos/${OWNER}/${REPO}/issues/${target}/comments`),
      ]);
      const full = { ...issue, comments };
      if (flags.json) {
        console.log(JSON.stringify(full, null, 2));
      } else {
        printIssueSummary(issue);
        console.log(issue.html_url);
        console.log('\n' + (issue.body || ''));
        if (comments.length > 0) {
          console.log('\n--- 댓글 ---');
          for (const c of comments) {
            console.log(`@${c.user?.login || '?'}: ${c.body}`);
          }
        }
      }
      return;
    }

    if (action === 'create') {
      if (!flags.title) throw new Error('--title이 필요합니다.');
      const payload = {
        title: String(flags.title),
        body: readBody(flags) ?? '',
      };
      if (flags.label) payload.labels = await resolveLabelIds(flags.label);
      const created = await api('POST', `/repos/${OWNER}/${REPO}/issues`, payload);
      console.log(flags.json ? JSON.stringify(created, null, 2) : `Created #${created.number}: ${created.html_url}`);
      return;
    }

    if (action === 'edit') {
      if (!target) throw new Error('이슈 번호가 필요합니다.');
      const payload = {};
      if (flags.title) payload.title = String(flags.title);
      const body = readBody(flags);
      if (body !== undefined) payload.body = body;
      if (flags.close) payload.state = 'closed';
      if (flags.reopen) payload.state = 'open';

      let updated = null;
      if (Object.keys(payload).length > 0) {
        updated = await api('PATCH', `/repos/${OWNER}/${REPO}/issues/${target}`, payload);
      }
      if (flags['add-label']) {
        const ids = await resolveLabelIds(flags['add-label']);
        await api('POST', `/repos/${OWNER}/${REPO}/issues/${target}/labels`, { labels: ids });
      }
      if (flags.comment) {
        await api('POST', `/repos/${OWNER}/${REPO}/issues/${target}/comments`, { body: String(flags.comment) });
      }
      console.log(flags.json ? JSON.stringify(updated ?? { number: Number(target), ok: true }, null, 2) : `Updated #${target}`);
      return;
    }

    if (action === 'comment') {
      if (!target) throw new Error('이슈 번호가 필요합니다.');
      const body = readBody(flags);
      if (!body) throw new Error('--body 또는 --body-file이 필요합니다.');
      const res = await api('POST', `/repos/${OWNER}/${REPO}/issues/${target}/comments`, { body });
      console.log(flags.json ? JSON.stringify(res, null, 2) : `Commented on #${target}`);
      return;
    }
  }

  if (resource === 'pr') {
    if (action === 'list') {
      const params = new URLSearchParams({
        state: String(flags.state || 'open'),
        limit: String(flags.limit || '30'),
      });
      const prs = await api('GET', `/repos/${OWNER}/${REPO}/pulls?${params.toString()}`);
      if (flags.json) {
        console.log(JSON.stringify(prs, null, 2));
      } else if (prs.length === 0) {
        console.log('(열린 PR 없음)');
      } else {
        for (const pr of prs) console.log(`#${pr.number} [${pr.state}] ${pr.title} (${pr.head?.label} -> ${pr.base?.label})`);
      }
      return;
    }

    if (action === 'create') {
      if (!flags.title || !flags.head) throw new Error('--title과 --head가 필요합니다.');
      const rawTitle = String(flags.title);
      const title = flags.draft && !/^WIP:/i.test(rawTitle) ? `WIP: ${rawTitle}` : rawTitle;
      const payload = {
        title,
        head: String(flags.head),
        base: String(flags.base || 'main'),
        body: readBody(flags) ?? '',
      };
      const pr = await api('POST', `/repos/${OWNER}/${REPO}/pulls`, payload);
      console.log(flags.json ? JSON.stringify(pr, null, 2) : `Created PR #${pr.number}: ${pr.html_url}`);
      return;
    }
  }

  console.error('사용법: node scripts/gitea.mjs <issue|pr> <list|view|create|edit|comment> [args]');
  process.exit(1);
}

main().catch(err => {
  console.error(err.message || err);
  process.exit(1);
});
