const { TARGET_SPECS } = require('./build_target_latest_json.cjs');

function releaseTargets(scope) {
  const all = Object.keys(TARGET_SPECS);
  if (scope === 'all') return all;
  if (scope === 'windows') return all.filter(target => target.startsWith('windows-'));
  if (scope === 'windows-x64-nsis') return ['windows-x86_64-nsis'];
  if (scope === 'windows-macos') return ['windows-x86_64-nsis', ...all.filter(target => target.startsWith('darwin-'))];
  throw new Error(`Unknown release scope: ${scope}`);
}

function windowsMatrix(scope) {
  const targets = releaseTargets(scope);
  const runners = [
    { arch: 'x64', platform: 'windows-latest', target: 'x86_64-pc-windows-msvc', cache_target: 'windows' },
    { arch: 'arm64', platform: 'windows-11-arm', target: 'aarch64-pc-windows-msvc', cache_target: 'windows-aarch64' },
  ];
  return runners.flatMap(runner => {
    const selected = targets.filter(target => target.startsWith('windows-' + runner.target.split('-')[0] + '-'));
    if (!selected.length) return [];
    return [{ ...runner, bundles: selected.map(target => target.split('-').pop()).join(','),
      updater_targets: selected.join(','), portable: runner.arch === 'x64' && selected.some(target => target.endsWith('-msi')) }];
  });
}

if (require.main === module) {
  const [mode, scope = 'all'] = process.argv.slice(2);
  const targets = releaseTargets(scope);
  if (mode === 'windows-matrix') console.log(JSON.stringify(windowsMatrix(scope)));
  else if (mode === 'targets') console.log(targets.join(','));
  else if (mode === 'carry') console.log(Object.keys(TARGET_SPECS).filter(target => !targets.includes(target)).join('\n'));
  else throw new Error('Expected windows-matrix, targets, or carry');
}
module.exports = { releaseTargets, windowsMatrix };
