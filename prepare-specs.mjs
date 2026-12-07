import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = dirname(fileURLToPath(import.meta.url));

const [destination, ...extra] = process.argv.slice(2);
if (!destination || extra.length) throw new Error('Usage: node prepare-specs.mjs NEW_PROJECT_DIRECTORY');

const target = resolve(destination);
if (existsSync(target)) throw new Error('Choose a new directory. The destination already exists.');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
git('lfs', 'version');

function checkout(directory, url, revision, folder) {
  git('init', '--quiet', directory);
  const run = (...args) => git('-C', directory, ...args);
  run('remote', 'add', 'origin', url);
  run('lfs', 'install', '--local');
  run('sparse-checkout', 'init', '--cone');
  run('sparse-checkout', 'set', folder);
  run('fetch', '--quiet', '--depth=1', '--filter=blob:none', 'origin', revision);
  run('checkout', '--quiet', '--detach', 'FETCH_HEAD');
  if (run('rev-parse', 'HEAD') !== revision) throw new Error('Source revision mismatch.');
  return run;
}

mkdirSync(dirname(target), { recursive: true });
const stage = mkdtempSync(join(dirname(target), '.learn-ar-'));
try {
  const samples = join(stage, 'samples');
  const run = checkout(samples, 'https://github.com/specs-devs/samples.git',
    'ea277158a476bbd6b23eb7ebc634809912a7d069', 'Base Template');
  const tree = run('ls-tree', '-r', '-l', '-z', 'HEAD', '--', 'Base Template');
  let checked = 0;
  for (const entry of tree.split('\0').filter(Boolean)) {
    const record = /^\d+ blob ([a-f0-9]+)\s+(\d+)\t(Base Template\/.+)$/.exec(entry);
    if (!record) throw new Error('Unexpected template tree entry.');
    if (Number(record[2]) > 200) continue;
    const pointer = run('cat-file', '-p', record[1]);
    const match = /^version https:\/\/git-lfs.github.com\/spec\/v1\r?\noid sha256:([0-9a-f]{64})\r?\nsize (\d+)$/.exec(pointer);
    if (!match) continue;
    const contents = readFileSync(join(samples, record[3]));
    if (contents.length !== Number(match[2]) || createHash('sha256').update(contents).digest('hex') !== match[1]) {
      throw new Error('Asset verification failed: ' + record[3]);
    }
    checked++;
  }
  if (checked === 0) throw new Error('No template assets could be verified.');

  const learn = join(stage, 'learn');
  checkout(learn, 'https://github.com/challengepost/learn-specs.git',
    '5d8bc0800346d38e468c29b15afcb7ca92280005', 'skills/plan-lens');
  const project = join(samples, 'Base Template');
  const skill = join(project, '.agents', 'skills', 'plan-lens');
  cpSync(join(learn, 'skills', 'plan-lens'), skill, { recursive: true });
  cpSync(join(learn, 'LICENSE'), join(skill, 'LICENSE'));
  cpSync(join(samples, 'LICENSE.md'), join(project, 'SPECS-samples-LICENSE.md'));
  // Restore the authored scene, assets and design evidence over the verified kit.
  for (const name of ['BaseTemplate.esproj', 'Assets', 'devpost']) {
    const authored = join(source, name);
    if (existsSync(authored)) cpSync(authored, join(project, name), { recursive: true });
  }
  for (const path of [join(project, 'BaseTemplate.esproj'), join(project, 'Assets', 'Scene.scene'), join(skill, 'SKILL.md')]) {
    if (!existsSync(path)) throw new Error('Incomplete project: ' + path);
  }
  if (existsSync(target)) throw new Error('The destination became occupied.');
  renameSync(project, target);
  console.log(join(target, 'BaseTemplate.esproj'));
} finally {
  rmSync(stage, { recursive: true, force: true });
}
