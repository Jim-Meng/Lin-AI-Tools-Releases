const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync, spawnSync } = require('node:child_process');

const upstream = 'jinpengaaaaa-ctrl/bigTools';
const repository = process.env.GITHUB_REPOSITORY || 'LinXiAI-CN/Lin-AI-Tools-Releases';
const stateFile = '.github/upstream-sync.json';
const versionPattern = /^v(\d+)\.(\d+)\.(\d+)$/;
const shaPattern = /^[a-f0-9]{40}$/;
const versionFiles = new Set(['package.json', 'package-lock.json', 'Cargo.lock', 'src-tauri/Cargo.toml', 'src-tauri/tauri.conf.json']);
const localFiles = new Set(['CHANGELOG.md', 'CHANGELOG.zh-CN.md', 'README.md']);
const protectedUi = new Set(['src/App.tsx', 'src/components/ShopBanner.tsx', 'src/components/platform/AccountPageHeader.tsx', 'src/styles/linAiTools.css', 'src/styles/base.css']);

const read = file => fs.readFileSync(file, 'utf8');
const readJson = file => JSON.parse(read(file));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 24 * 1024 * 1024 });
const gh = (...args) => JSON.parse(execFileSync('gh', ['api', ...args], { encoding: 'utf8' }));
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const writeJson = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
const compareVersions = (a, b) => {
  const aa = versionPattern.exec(a), bb = versionPattern.exec(b);
  assert(aa && bb, 'Unexpected release version');
  for (let i = 1; i <= 3; i++) { if (Number(aa[i]) !== Number(bb[i])) return Number(aa[i]) - Number(bb[i]); }
  return 0;
};

function withoutVersion(file, content) {
  if (file.endsWith('.json')) {
    const value = JSON.parse(content);
    delete value.version;
    if (file === 'package-lock.json' && value.packages?.['']) delete value.packages[''].version;
    return JSON.stringify(value);
  }
  return content.replace(/(^name = "(?:big-tools|bigTools)"\r?\nversion = )"[^"\r\n]+"/gm, '$1"VERSION"');
}

function classify(file, oldText, newText, changedLines) {
  if (localFiles.has(file) || file.startsWith('.github/')) return 'local';
  if (versionFiles.has(file) && oldText !== null && newText !== null && withoutVersion(file, oldText) === withoutVersion(file, newText)) return 'local';
  if (protectedUi.has(file)) return 'review';
  const locale = /^src\/locales\/[^/]+\.json$/.test(file);
  const style = /^src\/(?:styles\/|components\/).*\.css$/.test(file);
  if (!locale && !style) return 'review';
  if (oldText === null || newText === null) return 'review';
  const brandOrLink = /big[\s._-]*tools|https?:\/\/|wss?:\/\/|wzyp|sponsor|advertisement|referral|promotion|lin-shop|shop(?:Link|Promotion|Coupon|Group|Visit)|top_right_ad|installed-version-badge|page-top-strip|account-page-header/i;
  if (brandOrLink.test(changedLines) || (style && /url\s*\(|@import|--(?:primary|bg-)|\\/i.test(changedLines)) || (locale && /<\/?[a-z][^>]*>/i.test(changedLines))) return 'review';
  if (locale) { JSON.parse(newText); }
  return 'safe';
}

function readBlob(commit, file) {
  const result = spawnSync('git', ['show', `${commit}:${file}`], { encoding: 'utf8', maxBuffer: 12 * 1024 * 1024 });
  return result.status === 0 ? result.stdout : null;
}

function output(plan, directory) {
  fs.mkdirSync(directory, { recursive: true });
  writeJson(path.join(directory, 'plan.json'), plan);
  if (process.env.GITHUB_OUTPUT) {
    for (const key of ['status', 'tag', 'base', 'version']) {
      const value = plan[key] || '';
      assert(!/[\r\n]/.test(value));
      fs.appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
    }
  }
  console.log(JSON.stringify({ status: plan.status, tag: plan.tag, changedFiles: plan.changedFiles, reason: plan.reason }));
}

function ensureIdleRelease(ownVersion) {
  const latest = gh(`repos/${repository}/releases/latest`).tag_name;
  return latest === `v${ownVersion}`;
}

function bumpVersion(version) {
  const match = versionPattern.exec(`v${version}`);
  assert(match, 'Invalid application version');
  const next = `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
  const pkg = readJson('package.json');
  pkg.version = next;
  writeJson('package.json', pkg);
  const lock = readJson('package-lock.json');
  lock.version = next;
  lock.packages[''].version = next;
  writeJson('package-lock.json', lock);
  execFileSync(process.execPath, ['scripts/sync-version.js'], { stdio: 'inherit' });
  return next;
}

function main() {
  const directory = path.resolve(process.env.SYNC_OUT_DIR || path.join(require('node:os').tmpdir(), 'lin-upstream-sync'));
  const state = readJson(stateFile);
  assert.equal(state.repository, upstream);
  assert(versionPattern.test(state.tag) && shaPattern.test(state.commit));
  const base = git('rev-parse', 'HEAD').trim();
  const release = gh(`repos/${upstream}/releases/latest`);
  assert(!release.draft && !release.prerelease && versionPattern.test(release.tag_name));
  const tag = release.tag_name;
  const candidate = gh(`repos/${upstream}/commits/${tag}`).sha;
  assert(shaPattern.test(candidate));
  const plan = { base, tag, commit: candidate, compare: `https://github.com/${upstream}/compare/${state.commit}...${candidate}` };
  const currentVersion = readJson('package.json').version;

  // A previous automated source push may precede its cloud release. Recover its dispatch without a second version bump.
  if (state.autoReleaseVersion === currentVersion && !ensureIdleRelease(currentVersion)) {
    const ownTag = `v${currentVersion}`;
    const runs = gh(`repos/${repository}/actions/workflows/release.yml/runs?branch=${ownTag}&per_page=5`).workflow_runs;
    if (!runs.length) return output({ ...plan, status: 'dispatch', version: currentVersion, reason: 'Previous automatic release is waiting to be dispatched.' }, directory);
    if (runs.some(run => run.status !== 'completed' || run.conclusion === 'success')) return output({ ...plan, status: 'defer', reason: 'Previous release is still being built.' }, directory);
    return output({ ...plan, status: 'review', reason: `Automatic Lin AI Tools ${ownTag} build failed; inspect the release workflow before retrying.`, releaseIssue: ownTag }, directory);
  }
  if (tag === state.tag && candidate === state.commit) return output({ ...plan, status: 'no_update' }, directory);
  if (compareVersions(tag, state.tag) <= 0) return output({ ...plan, status: 'review', reason: 'Upstream release moved backwards or changed an existing tag.' }, directory);
  if (!ensureIdleRelease(currentVersion)) return output({ ...plan, status: 'defer', reason: 'A local release is pending.' }, directory);
  assert.equal(git('status', '--porcelain').trim(), '', 'Worktree is not clean');

  // Only fetch upstream objects locally. The downstream commit remains a normal child of the published Lin AI Tools branch.
  git('fetch', '--no-tags', '--depth=1', `https://github.com/${upstream}.git`, state.commit);
  git('fetch', '--no-tags', '--depth=1', `https://github.com/${upstream}.git`, `refs/tags/${tag}`);
  assert.equal(git('rev-parse', 'FETCH_HEAD^{commit}').trim(), candidate, 'Upstream tag changed while fetching');
  const files = git('diff', '--name-only', '-z', '--no-renames', state.commit, candidate).split('\0').filter(Boolean);
  const review = [], safe = [];
  for (const file of files) {
    if (localFiles.has(file) || file.startsWith('.github/')) continue;
    const relevant = versionFiles.has(file) || /^src\/(?:locales|styles|components)\//.test(file) && /\.(?:json|css)$/.test(file);
    if (!relevant || protectedUi.has(file)) { review.push(file); continue; }
    const oldText = readBlob(state.commit, file), newText = readBlob(candidate, file);
    const lines = git('diff', '--no-renames', '--unified=0', state.commit, candidate, '--', file)
      .split('\n').filter(line => /^[+-]/.test(line) && !/^(\+\+\+|---)/.test(line)).join('\n');
    const result = classify(file, oldText, newText, lines);
    if (result === 'review') review.push(file);
    else if (result === 'safe') safe.push(file);
  }
  if (review.length) return output({ ...plan, status: 'review', changedFiles: files.length, review, safe, reason: 'Upstream includes application logic, protected UI, dependencies, credentials or other changes requiring review.' }, directory);
  if (safe.length) {
    const patch = execFileSync('git', ['diff', '--binary', '--full-index', '--no-renames', state.commit, candidate, '--', ...safe], { maxBuffer: 24 * 1024 * 1024 });
    const check = spawnSync('git', ['apply', '--3way', '--index', '--check'], { input: patch, encoding: 'utf8' });
    if (check.status !== 0) return output({ ...plan, status: 'review', changedFiles: files.length, safe, reason: 'Three-way merge conflicts with Lin AI Tools customizations.' }, directory);
    execFileSync('git', ['apply', '--3way', '--index'], { input: patch, stdio: ['pipe', 'pipe', 'pipe'] });
  }
  const version = safe.length ? bumpVersion(currentVersion) : currentVersion;
  const nextState = { repository: upstream, tag, commit: candidate, ...(safe.length ? { autoReleaseVersion: version } : {}) };
  writeJson(stateFile, nextState);
  if (safe.length) {
    const date = new Date().toISOString().slice(0, 10);
    for (const [file, note] of [['CHANGELOG.zh-CN.md', `自动合并上游 ${tag} 中通过规则检查的界面与翻译改动。`], ['CHANGELOG.md', `Automatically integrate validated presentation and translation changes from upstream ${tag}.`]]) {
      const original = read(file);
      fs.writeFileSync(file, original.replace(/\n## \[/, `\n## [${version}] - ${date}\n\n- ${note}\n\n## [`));
    }
    git('add', '--', 'package.json', 'package-lock.json', 'Cargo.lock', 'src-tauri/Cargo.toml', 'src-tauri/tauri.conf.json', 'CHANGELOG.md', 'CHANGELOG.zh-CN.md');
  }
  git('add', '--', stateFile);
  const patch = execFileSync('git', ['diff', '--cached', '--binary', '--full-index'], { maxBuffer: 24 * 1024 * 1024 });
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, 'sync.patch'), patch);
  output({ ...plan, status: safe.length ? 'ready' : 'record', version, changedFiles: files.length, safe, patchSha: sha(patch), stagedFiles: git('diff', '--cached', '--name-only', '-z').split('\0').filter(Boolean).sort() }, directory);
}

module.exports = { classify, withoutVersion, compareVersions };
if (require.main === module) main();
