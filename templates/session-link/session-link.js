#!/usr/bin/env node
'use strict';

// dev-harness 세션 연계 훅.
// save-session, resume-session, strategic-compact를 쓰는 시점과 컨텍스트 압축 직후에
// Claude가 할 일을 additionalContext로 넣는다. 훅은 파일을 쓰지 않고 지시만 넣는다.
// 등록 이벤트: UserPromptSubmit, PreToolUse(matcher Skill), SessionStart(matcher compact)

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const TAG = '[dev-harness 세션 연계]';
const COMMAND_RE = /^\/(?:[\w-]+:)?(save-session|resume-session|strategic-compact)(?:\s+([\s\S]*))?$/;

function readStdin() {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
}

function git(cwd, args) {
  try {
    return execFileSync('git', args, {
      cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 2000,
    }).trim();
  } catch {
    return '';
  }
}

function projectRoot(cwd) {
  return git(cwd, ['rev-parse', '--show-toplevel']) || cwd;
}

// 지금 작업 트리와, 워크트리라면 본 저장소의 작업 트리. 세션 파일은 어느 쪽 경로로도 저장됐을 수 있다.
function projectRoots(root) {
  const roots = [root];
  const common = git(root, ['rev-parse', '--path-format=absolute', '--git-common-dir']);
  if (path.basename(common) === '.git') {
    const main = path.dirname(common);
    if (main !== root) roots.push(main);
  }
  return roots;
}

// 이 프로젝트에 obsidian-vault 규칙이 없으면 null. 있으면 이름과 볼트 상태를 돌려준다.
function vaultInfo(root) {
  let first;
  try {
    first = fs.readFileSync(path.join(root, '.claude', 'rules', 'obsidian-vault.md'), 'utf8').split('\n', 1)[0];
  } catch {
    return null;
  }
  const m = first.match(/^<!--\s*obsidian-vault:\s*([A-Za-z0-9_-]+)\s*-->/);
  if (!m) return null;
  const name = m[1];
  const vault = process.env.CLAUDE_OBSIDIAN_VAULT;
  if (!vault) return { name, problem: '볼트 경로 환경 변수(CLAUDE_OBSIDIAN_VAULT)가 없다' };
  try {
    fs.readdirSync(vault);
  } catch (err) {
    return { name, vault, problem: `볼트를 읽을 수 없다(${err.code || err.message})` };
  }
  return { name, vault };
}

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const BOUNDARY = '([\\s/)`\'",]|$)';

// **Project:** 값에 절대 경로가 있으면 경로로만 비교하고, 경로가 없을 때만 저장소 이름으로 비교한다.
function belongsTo(content, roots) {
  const m = content.match(/^\*\*Project:\*\*(.*)$/m);
  if (!m) return false;
  const value = m[1].trim();
  if (/(^|[\s`'"(])(\/|~\/)/.test(value)) {
    return roots.some(r => new RegExp(escape(r) + BOUNDARY).test(value));
  }
  return roots.some(r => new RegExp('(^|[\\s`\'"(])' + escape(path.basename(r)) + BOUNDARY).test(value));
}

function savedToday(roots) {
  const dir = path.join(os.homedir(), '.claude', 'session-data');
  const now = new Date();
  let names;
  try {
    names = fs.readdirSync(dir).filter(n => n.endsWith('-session.tmp'));
  } catch {
    return false;
  }
  return names.some(n => {
    try {
      const file = path.join(dir, n);
      const t = fs.statSync(file).mtime;
      if (t.toDateString() !== now.toDateString()) return false;
      return belongsTo(fs.readFileSync(file, 'utf8'), roots);
    } catch {
      return false;
    }
  });
}

function forSave(root) {
  const v = vaultInfo(root);
  if (!v) return null;
  if (v.problem) {
    return `${TAG} 이 프로젝트에는 Obsidian 볼트 규칙(.claude/rules/obsidian-vault.md)이 있지만 ${v.problem}. ` +
      '세션 파일 저장을 마친 뒤 이 사실과 함께 `/dev-harness:doctor`로 원인을 확인하라고 한 줄로 알려라. 볼트 저장은 제안하지 않는다.';
  }
  return `${TAG} 세션 파일 저장을 마친 뒤, 이 세션의 결정·교훈·다시 시도하지 말 것 가운데 다른 세션에서도 쓸 만한 것만 골라 ` +
    '`/claude-obsidian:save`로 Obsidian 볼트에 저장할지 AskUserQuestion으로 한 번 물어라. 고른 항목을 선택지 설명에 적는다. ' +
    `저장하면 .claude/rules/obsidian-vault.md 규칙(태그 project/${v.name}, 허브 wiki/entities/${v.name}.md)을 따른다. ` +
    '세션 파일 전체나 비밀값은 옮기지 않는다. 사용자가 거절하면 다시 묻지 않는다.';
}

function forResume(root, args) {
  const parts = [];
  if (!args.trim()) {
    const paths = projectRoots(root).map(r => `\`${r}\``).join(' 또는 ');
    parts.push(`${TAG} 인자 없이 실행됐다. 후보는 \`**Project:**\` 줄이 이 저장소를 가리키는 세션 파일로 한정하라. ` +
      `줄에 경로가 있으면 ${paths}와 같은 경로(하위 경로 포함)인 것만, 경로 없이 이름만 있으면 \`${path.basename(root)}\`인 것만 해당한다. ` +
      '그런 파일이 없으면 다른 프로젝트의 파일을 불러오지 말고, 이 저장소의 세션 파일이 없다고 알린 뒤 최근 파일 몇 개를 보여 주고 고르게 하라.');
  }
  const v = vaultInfo(root);
  if (v && !v.problem) {
    const hub = path.join(v.vault, 'wiki', 'entities', `${v.name}.md`);
    if (fs.existsSync(hub)) {
      parts.push(`${TAG} 브리핑 전에 프로젝트 허브 \`${hub}\`를 읽기 전용으로 읽고, 세션 파일과 관련된 결정이나 열린 질문이 있으면 브리핑에 반영하라. 볼트 파일은 고치지 않는다.`);
    }
  }
  return parts.length ? parts.join('\n') : null;
}

function forCompactSkill() {
  return `${TAG} /compact를 권할 때는 그 전에 /save-session으로 지금 상태를 저장하라고 먼저 권하라. ` +
    '압축 요약은 세부 사항을 잃지만, 세션 파일은 다음 세션에서도 /resume-session으로 다시 읽을 수 있다.';
}

function afterCompact(root) {
  if (!fs.existsSync(path.join(os.homedir(), '.claude', 'commands', 'save-session.md'))) return null;
  if (savedToday(projectRoots(root))) return null;
  return `${TAG} 방금 컨텍스트가 압축됐고, 오늘 저장한 이 저장소의 세션 파일이 없다. ` +
    '다음 응답 끝에 /save-session으로 지금 상태를 저장해 두라고 한 번만 권하라.';
}

function route(input) {
  const event = input.hook_event_name;
  const cwd = input.cwd || process.cwd();
  let name;
  let args = '';

  if (event === 'UserPromptSubmit') {
    const m = String(input.prompt || '').trim().match(COMMAND_RE);
    if (!m) return null;
    name = m[1];
    args = m[2] || '';
  } else if (event === 'PreToolUse') {
    if (input.tool_name !== 'Skill') return null;
    const ti = input.tool_input || {};
    name = String(ti.skill || '').split(':').pop();
    args = String(ti.args || '');
  } else if (event === 'SessionStart') {
    if (input.source !== 'compact') return null;
    return afterCompact(projectRoot(cwd));
  } else {
    return null;
  }

  const root = projectRoot(cwd);
  if (name === 'save-session') return forSave(root);
  if (name === 'resume-session') return forResume(root, args);
  if (name === 'strategic-compact') return forCompactSkill();
  return null;
}

function main() {
  const input = readStdin();
  let text = null;
  try {
    text = route(input);
  } catch {
    text = null;
  }
  if (text) {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: { hookEventName: input.hook_event_name, additionalContext: text },
    }));
  }
  process.exit(0);
}

main();
