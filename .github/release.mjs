// `plan` says whether this version still has to go to npm. `publish` sends what is missing, so a run that broke halfway can be repeated.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// React asks for tokens and core, so it goes last.
const names = ['tokens', 'core', 'css', 'tailwind', 'react'];
const packages = names.map((name) => JSON.parse(readFileSync(`packages/${name}/package.json`, 'utf8')));
const registry = process.env.PRESSO_REGISTRY ?? 'https://registry.npmjs.org';
const versions = [...new Set(packages.map((p) => p.version))];
if (versions.length > 1) throw new Error(`Packages must share one version, found ${versions.join(', ')}`);
const [version] = versions;
for (const p of packages) for (const [name, range] of Object.entries({ ...p.dependencies, ...p.devDependencies })) {
  if (name.startsWith('@presso-ui/') && range.replace('^', '') !== version) throw new Error(`${p.name} asks for ${name} ${range}, not ${version}`);
}

const missing = [];
for (const [i, p] of packages.entries()) {
  const r = await fetch(`${registry}/${p.name.replace('/', '%2f')}`);
  if (!r.ok && r.status !== 404) throw new Error(`${p.name}: npm answered ${r.status}`);
  if (r.status === 404 || !(await r.json()).versions[version]) missing.push(names[i]);
}

// A run that published but could not tag has to be able to finish.
const tagged = () => execFileSync('git', ['ls-remote', 'origin', `refs/tags/v${version}`], { encoding: 'utf8' }) !== '';
if (process.argv[2] === 'plan') console.log(`version=${version}\npublish=${missing.length > 0 || !tagged()}`);
else for (const name of missing) execFileSync('npm', ['publish', '-w', `packages/${name}`], { stdio: 'inherit' });
