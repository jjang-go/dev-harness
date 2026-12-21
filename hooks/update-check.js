#!/usr/bin/env node
'use strict';

// dev-harness 갱신 확인.
// SessionStart(startup) 훅: 갱신할 것이 있으면 additionalContext로 알린다. 파일은 상태 파일만 쓴다.
//   - 매 세션(로컬): dev-harness 버전이 바뀌었으면 ~/.claude 복사본과 템플릿 비교
//   - 하루 한 번: 로드된 버전과 마켓 사본 버전 비교(로컬), 자동 갱신이 꺼진 하네스 마켓의 새 커밋, security-audit 원격 커밋(네트워크)
// --report: 날짜 제한 없이 모든 상태를 JSON으로 출력한다(/dev-harness:update가 쓴다). 상태 파일은 쓰지 않는다.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

const TAG = '[dev-harness 갱신 알림]';
const HOME = os.homedir();
const ROOT = process.env.CLAUDE_PLUGIN_ROOT || path.resolve(__dirname, '..');
const DATA = process.env.CLAUDE_PLUGIN_DATA || '';
const MARKETS = [
  ['jjang-go', 'dev-harness'],
  ['omc', 'oh-my-claudecode'],
  ['harness-marketplace', 'harness'],
  ['fluent-korean', 'fluent-korean'],
  ['agricidaniel-claude-obsidian', 'claude-obsidian'],
];

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function run(cmd, args, cwd) {
  return new Promise(resolve => {
    const env = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
    execFile(cmd, args, { cwd, env, timeout: 5000, encoding: 'utf8' }, (err, stdout) => {
      resolve(err ? '' : stdout.trim());
    });
  });
}

const remoteHead = (url, ref = 'HEAD') => run('git', ['ls-remote', url, ref]).then(out => out.split(/\s/)[0] || '');

// 템플릿 → 설치 위치. 설치된 것만 비교한다.
function copyPairs() {
  const pairs = [
    ['templates/session-tools/commands/save-session.md', '.claude/commands/save-session.md'],
    ['templates/session-tools/commands/resume-session.md', '.claude/commands/resume-session.md'],
    ['templates/session-tools/skills/strategic-compact/SKILL.md', '.claude/skills/strategic-compact/SKILL.md'],
    ['templates/session-link/session-link.js', '.claude/scripts/hooks/dev-harness-session-link.js'],
    ['templates/rules/codegraph-korean.md', '.claude/rules/codegraph-korean.md'],
  ];
  const base = path.join(ROOT, 'templates/session-tools/scripts');
  const walk = dir => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else pairs.push([path.relative(ROOT, full), path.join('.claude/scripts', path.relative(base, full))]);
    }
  };
  try { walk(base); } catch { /* 템플릿이 없으면 비교할 것도 없다 */ }
  return pairs;
}

function changedCopies() {
  const changed = [];
  for (const [src, dest] of copyPairs()) {
    const target = path.join(HOME, dest);
    if (!fs.existsSync(target)) continue;
    try {
      if (!fs.readFileSync(path.join(ROOT, src)).equals(fs.readFileSync(target))) changed.push(`~/${dest}`);
    } catch { /* 읽을 수 없는 파일은 건너뛴다 */ }
  }
  return changed;
}

function autoUpdateOn(name, settings, known) {
  const s = settings?.extraKnownMarketplaces?.[name]?.autoUpdate;
  if (typeof s === 'boolean') return s;
  return known?.[name]?.autoUpdate === true;
}

function autoUpdateBlocked(settings) {
  const env = { ...(settings?.env || {}), ...process.env };
  if (env.FORCE_AUTOUPDATE_PLUGINS === '1') return null;
  return ['DISABLE_UPDATES', 'DISABLE_AUTOUPDATER', 'CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC'].find(k => env[k]) || null;
}

async function collect() {
  const settings = readJson(path.join(HOME, '.claude/settings.json'));
  const known = readJson(path.join(HOME, '.claude/plugins/known_marketplaces.json')) || {};
  const loaded = readJson(path.join(ROOT, '.claude-plugin/plugin.json'))?.version || null;
  const ownClone = known['jjang-go']?.installLocation;
  const market = ownClone ? readJson(path.join(ownClone, '.claude-plugin/plugin.json'))?.version || null : null;
  const blocked = autoUpdateBlocked(settings);

  // git 저장소인 마켓만 비교한다(url·directory 형태의 마켓은 건너뛴다). ref가 고정돼 있으면 그 ref와 비교한다.
  const marketsP = Promise.all(MARKETS.filter(([name]) => known[name]).map(async ([name, plugin]) => {
    const on = !blocked && autoUpdateOn(name, settings, known);
    const loc = known[name].installLocation;
    const src = known[name].source || {};
    const url = src.url || (src.repo ? `https://github.com/${src.repo}.git` : '');
    const checked = !on && Boolean(url && loc);
    const [local, remote] = checked ? await Promise.all([run('git', ['rev-parse', 'HEAD'], loc), remoteHead(url, src.ref || 'HEAD')]) : ['', ''];
    return { name, plugin, autoUpdate: on, local, remote, behind: Boolean(local && remote && local !== remote), failed: checked && !(local && remote) };
  }));

  const installed = fs.existsSync(path.join(HOME, '.claude/skills/security-audit/SKILL.md'));
  const source = (() => { try { return fs.readFileSync(path.join(HOME, '.claude/skills/security-audit/.dev-harness-source'), 'utf8').trim().split(/\s+/); } catch { return null; } })();
  const securityAuditP = source && source.length >= 2
    ? remoteHead(source[0]).then(remote => ({ installed, commit: source[1], remote, behind: Boolean(remote && remote !== source[1]), failed: !remote }))
    : Promise.resolve({ installed });

  const [markets, securityAudit] = await Promise.all([marketsP, securityAuditP]);
  const failed = markets.some(m => m.failed) || Boolean(securityAudit.failed);
  return { loaded, market, blocked, failed, markets, securityAudit, changedCopies: changedCopies() };
}

function versionLess(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) < (pb[i] || 0);
  }
  return false;
}

async function hook() {
  if (!DATA) return null;
  const stateFile = path.join(DATA, 'update-state.json');
  const state = readJson(stateFile) || {};
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const lines = [];

  const loaded = readJson(path.join(ROOT, '.claude-plugin/plugin.json'))?.version || null;
  // 프로젝트마다 다른 범위의 dev-harness가 로드될 수 있다. 더 낮은 버전이 로드되면 비교하지 않고 기록도 내리지 않는다.
  const older = Boolean(loaded && state.lastSeenVersion && versionLess(loaded, state.lastSeenVersion));
  if (loaded && state.lastSeenVersion && state.lastSeenVersion !== loaded && !older) {
    const changed = changedCopies();
    if (changed.length) lines.push(`- dev-harness가 ${state.lastSeenVersion}에서 ${loaded}로 바뀌었고, setup이 복사한 파일 중 새 템플릿과 다른 것이 있다: ${changed.join(', ')}`);
  }

  let daily = null;
  if (state.lastCheckDate !== today) {
    daily = await collect();
    if (daily.loaded && daily.market && versionLess(daily.loaded, daily.market)) {
      lines.push(`- 이 세션에 로드된 dev-harness ${daily.loaded}가 마켓의 ${daily.market}보다 낡았다. 이 프로젝트에 project·local 범위로 설치된 것일 수 있다.`);
    }
    // omc는 oh-my-claudecode가 세션 시작 때 스스로 갱신을 알리므로 여기서는 알리지 않는다.
    const behind = daily.markets.filter(m => m.behind && m.name !== 'omc').map(m => `${m.plugin}(${m.name})`);
    if (behind.length) lines.push(`- 자동 갱신이 꺼진 마켓에 새 커밋이 있다: ${behind.join(', ')}`);
    if (daily.securityAudit.behind) lines.push(`- security-audit 원본에 새 커밋이 있다(설치 ${daily.securityAudit.commit.slice(0, 7)}, 최신 ${daily.securityAudit.remote.slice(0, 7)}).`);
  }

  try {
    fs.mkdirSync(DATA, { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify({
      lastSeenVersion: older ? state.lastSeenVersion : loaded || state.lastSeenVersion,
      // 조회에 실패한 것이 있으면 오늘 확인을 끝난 것으로 두지 않는다(다음 세션에 다시 확인).
      lastCheckDate: daily && !daily.failed ? today : state.lastCheckDate,
    }));
  } catch { /* 상태를 못 쓰면 다음 세션에 다시 확인한다 */ }

  if (!lines.length) return null;
  return `${TAG} 아래 갱신할 것이 있다. 첫 응답의 맨 앞에서 사용자에게 한 번만 짧게 알리고, \`/dev-harness:update\`로 확인하고 갱신할 수 있다고 안내하라. 사용자가 다른 일을 요청했으면 그 일을 이어서 한다.\n${lines.join('\n')}`;
}

async function main() {
  if (process.argv.includes('--report')) {
    process.stdout.write(JSON.stringify(await collect(), null, 2) + '\n');
    return;
  }
  let text = null;
  try {
    text = await hook();
  } catch {
    text = null;
  }
  if (text) {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));
  }
}

main().finally(() => process.exit(0));
