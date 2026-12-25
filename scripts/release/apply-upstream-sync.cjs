const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { setTimeout: sleep } = require('node:timers/promises');

const repo = process.env.GITHUB_REPOSITORY;
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const validVersion = /^v\d+\.\d+\.\d+$/;

async function dispatch(tag) {
  assert(validVersion.test(tag));
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const runs = JSON.parse(execFileSync('gh', ['api', `repos/${repo}/actions/workflows/release.yml/runs?branch=${tag}&per_page=5`], { encoding: 'utf8' })).workflow_runs;
      if (runs.length) return;
      execFileSync('gh', ['workflow', 'run', 'release.yml', '--repo', repo, '--ref', tag, '-f', 'publish=true'], { stdio: 'inherit' });
      return;
    } catch (error) {
      if (attempt === 3) throw new Error(`Could not dispatch automatic release ${tag}`);
      await sleep(3000);
    }
  }
}

async function main() {
  assert.equal(process.env.GITHUB_REPOSITORY_ID, '1503583860');
  assert.match(repo, /^[a-z0-9-]+\/[a-z0-9_.-]+$/i);
  const directory = process.argv[2];
  const plan = JSON.parse(fs.readFileSync(path.join(directory, 'plan.json'), 'utf8'));
  assert(['ready', 'record', 'dispatch'].includes(plan.status));
  assert(validVersion.test(plan.tag));
  assert(/^[a-f0-9]{40}$/.test(plan.base));
  assert.equal(git('rev-parse', 'HEAD').trim(), plan.base);
  const tag = `v${plan.version}`;
  assert(validVersion.test(tag));
  if (plan.status === 'dispatch') {
    assert(git('ls-remote', '--refs', 'origin', `refs/tags/${tag}`).trim(), 'Automatic release tag is missing');
    return dispatch(tag);
  }
  const remoteMain = git('ls-remote', '--refs', 'origin', 'refs/heads/main').trim().split(/\s+/)[0];
  if (remoteMain !== plan.base) {
    console.log('The source branch changed during validation; the next scheduled run will re-plan.');
    return;
  }
  const patch = fs.readFileSync(path.join(directory, 'sync.patch'));
  assert.equal(crypto.createHash('sha256').update(patch).digest('hex'), plan.patchSha);
  execFileSync('git', ['apply', '--index'], { input: patch });
  assert.deepEqual(git('diff', '--cached', '--name-only', '-z').split('\0').filter(Boolean).sort(), plan.stagedFiles);
  assert.equal(JSON.parse(fs.readFileSync('package.json', 'utf8')).version, plan.version);
  assert.equal(JSON.parse(fs.readFileSync('.github/upstream-sync.json', 'utf8')).commit, plan.commit);
  git('config', 'user.name', 'github-actions[bot]');
  git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
  git('commit', '-m', `Sync validated upstream changes from ${plan.tag}`);
  if (plan.status === 'record') {
    git('push', 'origin', 'HEAD:refs/heads/main');
    return;
  }
  assert.equal(git('ls-remote', '--refs', 'origin', `refs/tags/${tag}`).trim(), '', 'Release tag already exists');
  git('tag', tag);
  git('push', '--atomic', 'origin', 'HEAD:refs/heads/main', `refs/tags/${tag}`);
  await dispatch(tag);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
