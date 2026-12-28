#!/usr/bin/env node
/*
 * Production release packager (same file in every application repository).
 *
 * Builds one versioned, production-only ZIP from an existing build:
 *   static apps : the Vite dist/ folder + the IIS web.config
 *   node apps   : one bundled + minified main.js, production node_modules,
 *                 Prisma schema + migrations, and the migration-only Prisma config
 *
 * Output (in --out, default release-out/):
 *   <app>-<version>.zip            the package
 *   <app>-<version>.zip.sha256     checksum
 *   <app>-<version>.manifest.json  what was built, from which commit (this file gets signed)
 *
 * The package never contains source code, source maps, Git data, dev config or secrets;
 * the scan at the end fails the run if anything like that slips in.
 *
 * Usage:
 *   node deploy/package-release.mjs [--version <v>] [--out <dir>] [--keep-stage]
 *   node deploy/package-release.mjs --check-build-env     (static apps: check VITE_* values before building)
 *
 * Run it after the normal build (npm run build). Settings: deploy/release.config.json
 */
import { createHash } from 'node:crypto';
import { spawnSync, execFileSync } from 'node:child_process';
import {
  copyFileSync, cpSync, createReadStream, existsSync, mkdirSync, readFileSync,
  readdirSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { basename, extname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const cfg = JSON.parse(readFileSync(join(root, 'deploy', 'release.config.json'), 'utf8'));
const args = parseArgs(process.argv.slice(2));

if (args['check-build-env']) process.exit(checkBuildEnv() ? 0 : 1);

const commit = process.env.GITHUB_SHA || git(['rev-parse', 'HEAD']) || 'unknown';
const dirty = !process.env.GITHUB_SHA && (git(['status', '--porcelain']) ?? '') !== '';
const version = args.version || process.env.RELEASE_VERSION || localVersion(commit);
if (!/^[0-9A-Za-z][0-9A-Za-z._-]{0,63}$/.test(version)) fail(`Invalid version "${version}" (letters, digits, . _ - only).`);
// Which environment the build is for (e.g. uat, production). Builds with environment-specific
// URLs baked in set it; the server refuses a package made for a different environment.
const environment = process.env.RELEASE_ENVIRONMENT || null;
if (environment !== null && !/^[a-z][a-z0-9-]{0,19}$/.test(environment)) fail(`Invalid RELEASE_ENVIRONMENT "${environment}".`);

const name = `${cfg.app}-${version}`;
const outDir = resolve(root, args.out || 'release-out');
const stageRoot = join(outDir, 'stage');
const stage = join(stageRoot, name);
const zipPath = join(outDir, `${name}.zip`);

log(`Packaging ${cfg.app} ${version} (${cfg.type}${environment ? `, ${environment}` : ''}) from ${commit.slice(0, 12)}${dirty ? ' + uncommitted changes' : ''}`);
if (dirty) warn('The working tree has uncommitted changes. Use CI builds for production releases.');
rmSync(stage, { recursive: true, force: true });
rmSync(zipPath, { force: true });
mkdirSync(stage, { recursive: true });

if (cfg.type === 'static') await packStatic();
else if (cfg.type === 'node') await packNode();
else fail(`Unknown type "${cfg.type}" in release.config.json`);

writeJson(join(stage, 'RELEASE.json'), {
  app: cfg.app, version, type: cfg.type, environment, commit, builtAt: new Date().toISOString(),
  node: process.version, platform: `${process.platform}-${process.arch}`,
});

const fileCount = scan(stage);
zip(stage, zipPath);
const sha256 = await hashFile(zipPath);
const bytes = statSync(zipPath).size;
writeFileSync(`${zipPath}.sha256`, `${sha256}  ${basename(zipPath)}\n`);
writeJson(join(outDir, `${name}.manifest.json`), {
  schema: 1,
  app: cfg.app,
  version,
  type: cfg.type,
  environment,
  commit,
  dirty,
  builtAt: new Date().toISOString(),
  builder: process.env.GITHUB_ACTIONS
    ? { ci: true, repository: process.env.GITHUB_REPOSITORY, ref: process.env.GITHUB_REF, runId: process.env.GITHUB_RUN_ID }
    : { ci: false },
  package: { file: basename(zipPath), sha256, bytes, files: fileCount },
});
if (!args['keep-stage']) rmSync(stageRoot, { recursive: true, force: true });

log(`Done: ${relative(root, zipPath)} (${(bytes / 1048576).toFixed(1)} MB, ${fileCount} files)`);
log(`SHA-256: ${sha256}`);

// ---------------------------------------------------------------- static apps

async function packStatic() {
  const dist = resolve(root, cfg.distDir || 'dist');
  if (!existsSync(join(dist, 'index.html'))) fail(`${relative(root, dist)}/index.html not found. Run npm run build first.`);
  const exclude = new Set(cfg.exclude || []);
  cpSync(dist, stage, {
    recursive: true,
    filter: (src) => !exclude.has(basename(src)) && !src.endsWith('.map'),
  });
  const webConfig = join(root, 'deploy', 'iis', 'web.config');
  if (!existsSync(webConfig)) fail('deploy/iis/web.config is missing.');
  copyFileSync(webConfig, join(stage, 'web.config'));
}

// ------------------------------------------------------------------ node apps

async function packNode() {
  const entry = join(root, cfg.entry || 'dist/main.js');
  if (!existsSync(entry)) fail(`${relative(root, entry)} not found. Run npm run build first.`);

  // 1. Bundle the compiled JavaScript (tsc already emitted the decorator metadata NestJS needs).
  //    Third-party packages stay external; keepNames preserves class names used by NestJS.
  const { build } = await import('esbuild');
  await build({
    entryPoints: [entry],
    outfile: join(stage, 'main.js'),
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    packages: 'external',
    minify: true,
    keepNames: true,
    legalComments: 'none',
    sourcemap: false,
    logLevel: 'warning',
  });

  // 2. Production dependencies only, installed from the lockfile straight into the package folder
  //    (no folder moves: Windows can briefly lock freshly written files).
  //    Must run on the target OS (Windows): Prisma's migration engine and argon2 are native.
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const { scripts: _scripts, ...installPkg } = pkg; // no postinstall: the Prisma client is already in main.js
  writeJson(join(stage, 'package.json'), installPkg);
  copyFileSync(join(root, 'package-lock.json'), join(stage, 'package-lock.json'));
  run('npm', ['ci', '--omit=dev', '--no-audit', '--no-fund'], stage);
  rmSync(join(stage, 'package-lock.json'));
  rmSync(join(stage, 'node_modules', '.package-lock.json'), { force: true });
  for (const required of cfg.requiredFiles || []) {
    if (!existsSync(join(stage, required))) fail(`Expected ${required} after install (build on ${cfg.buildPlatform || 'the target OS'}).`);
  }

  writeJson(join(stage, 'package.json'), {
    name: pkg.name, version: pkg.version, private: true, type: pkg.type,
    engines: pkg.engines, dependencies: pkg.dependencies,
  });

  // 3. Database migrations: schema + migration SQL only (no seeds, no scripts).
  const migrations = join(root, 'prisma', 'migrations');
  mkdirSync(join(stage, 'prisma', 'migrations'), { recursive: true });
  copyFileSync(join(root, 'prisma', 'schema.prisma'), join(stage, 'prisma', 'schema.prisma'));
  copyFileSync(join(migrations, 'migration_lock.toml'), join(stage, 'prisma', 'migrations', 'migration_lock.toml'));
  for (const dir of readdirSync(migrations, { withFileTypes: true })) {
    const sql = join(migrations, dir.name, 'migration.sql');
    if (!dir.isDirectory() || !existsSync(sql)) continue;
    mkdirSync(join(stage, 'prisma', 'migrations', dir.name));
    copyFileSync(sql, join(stage, 'prisma', 'migrations', dir.name, 'migration.sql'));
  }
  copyFileSync(join(root, 'deploy', 'release', 'prisma.config.mjs'), join(stage, 'prisma.config.mjs'));
}

// ----------------------------------------------------------------------- scan

/** Fails the run if the package contains source, maps, dev config, keys, secrets or tooling notes. */
function scan(dir) {
  const problems = [];
  const warnings = [];
  const badNames = new Set([
    '.git', '.github', '.vscode', '.idea', '.claude', '.npmrc', 'src', 'test', 'coverage',
    'CLAUDE.md', 'AGENTS.md', 'Dockerfile', 'docker-compose.yml', 'nest-cli.json', 'package-lock.json',
  ]);
  const badExt = new Set(['.map', '.ts', '.tsx', '.mts', '.cts', '.pem', '.key', '.pfx', '.p12', '.jks', '.kdbx']);
  const textExt = new Set(['.js', '.mjs', '.cjs', '.html', '.css', '.json', '.txt', '.xml', '.config', '.svg', '.md']);
  const secretPatterns = [
    [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
    [/\bAKIA[0-9A-Z]{16}\b/, 'AWS access key'],
    [/postgres(?:ql)?:\/\/[^\s:@/'"`]+:[^\s@/'"`]+@/i, 'database URL with password'],
    [/\bcfsk_ma_(?:prod|test)_[A-Za-z0-9]{8,}/, 'Cashfree secret key'],
    [/co-authored-by:/i, 'commit attribution text'],
    [/noreply@anthropic\.com|generated with \[?claude/i, 'tooling attribution text'],
  ];
  let count = 0;

  const walk = (abs, inModules) => {
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      const path = join(abs, entry.name);
      const rel = relative(dir, path).replaceAll('\\', '/');
      const modules = inModules || entry.name === 'node_modules';
      if (entry.isDirectory()) {
        if (!inModules && badNames.has(entry.name)) problems.push(`${rel}/ (not allowed in a release)`);
        walk(path, modules);
        continue;
      }
      count++;
      const ext = extname(entry.name).toLowerCase();
      if (inModules) {
        // Third-party code: only hard secrets are checked (packages legitimately ship .ts typings etc.).
        if (entry.name === '.env' || entry.name === '.npmrc') problems.push(`${rel} (secret file)`);
        if ((ext === '.pem' || ext === '.key') && /PRIVATE KEY/.test(readFileSync(path, 'utf8'))) problems.push(`${rel} (private key)`);
        continue;
      }
      if (entry.name.startsWith('.env')) problems.push(`${rel} (environment file)`);
      if (badNames.has(entry.name)) problems.push(`${rel} (not allowed in a release)`);
      if (badExt.has(ext) || /^tsconfig.*\.json$|^vite\.config\./.test(entry.name)) problems.push(`${rel} (source, map or key file)`);
      if (textExt.has(ext) && statSync(path).size < 20 * 1048576) {
        const text = readFileSync(path, 'utf8');
        for (const [re, what] of secretPatterns) if (re.test(text)) problems.push(`${rel} (contains ${what})`);
        // web.config legitimately proxies /api to 127.0.0.1; anything else pointing at localhost is suspicious.
        if (cfg.type === 'static' && entry.name !== 'web.config' && /\/\/(localhost|127\.0\.0\.1)[:/]/.test(text)) warnings.push(`${rel} mentions localhost`);
      }
    }
  };
  walk(dir, false);

  for (const w of warnings) warn(w);
  if (problems.length) fail(`Release scan failed:\n  - ${problems.join('\n  - ')}`);
  log(`Scan passed: ${count} files, no source, maps, keys or secrets.`);
  return count;
}

// ------------------------------------------------------------ build env check

function checkBuildEnv() {
  let ok = true;
  for (const key of cfg.requiredBuildVars || []) {
    const value = (process.env[key] || '').trim();
    if (!value) { console.error(`✗ ${key} is not set`); ok = false; continue; }
    if (cfg.httpsBuildVars?.includes(key) && !value.startsWith('https://')) { console.error(`✗ ${key} must start with https://`); ok = false; continue; }
    if (/localhost|127\.0\.0\.1/.test(value)) { console.error(`✗ ${key} points at localhost`); ok = false; continue; }
    console.log(`✓ ${key} = ${value}`);
  }
  for (const key of cfg.optionalBuildVars || []) console.log(`  ${key} = ${(process.env[key] || '').trim() || '(empty)'}`);
  if (!ok) console.error('Set these in GitHub: Settings → Environments → ' + (process.env.RELEASE_ENVIRONMENT || '<environment>') + ' → Environment variables.');
  return ok;
}

// -------------------------------------------------------------------- helpers

function zip(srcDir, target) {
  if (process.platform === 'win32') {
    // .NET's ZipFile is ~30x faster than Windows' tar.exe on node_modules-sized trees.
    // Paths go through environment variables, so no quoting issues.
    const script = 'Add-Type -AssemblyName System.IO.Compression.FileSystem; '
      + '[System.IO.Compression.ZipFile]::CreateFromDirectory($env:ZIP_SRC, $env:ZIP_DST, '
      + '[System.IO.Compression.CompressionLevel]::Optimal, $false)';
    // Absolute path: with a custom env, Windows PATH lookup is unreliable.
    const powershell = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    const r = spawnSync(powershell, ['-NoProfile', '-NonInteractive', '-Command', script], {
      stdio: 'inherit', env: { ...process.env, ZIP_SRC: srcDir, ZIP_DST: target },
    });
    if (r.status !== 0) fail(`Creating ${basename(target)} failed (${r.error?.message ?? `exit ${r.status}`}).`);
  } else {
    run('zip', ['-q', '-r', '-X', target, ...readdirSync(srcDir)], srcDir);
  }
}

function hashFile(path) {
  return new Promise((ok, ko) => {
    const hash = createHash('sha256');
    createReadStream(path).on('data', (d) => hash.update(d)).on('end', () => ok(hash.digest('hex'))).on('error', ko);
  });
}

function run(cmd, cmdArgs, cwd) {
  const r = spawnSync(cmd, cmdArgs, { cwd, stdio: 'inherit', shell: process.platform === 'win32' && cmd === 'npm' });
  if (r.status !== 0) fail(`${basename(cmd)} ${cmdArgs.slice(0, 3).join(' ')} failed (exit ${r.status ?? r.error?.message}).`);
}

function git(gitArgs) {
  try { return execFileSync('git', gitArgs, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { return null; }
}

function localVersion(sha) {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `local-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}-${sha.slice(0, 7)}`;
}

function parseArgs(list) {
  const out = {};
  for (let i = 0; i < list.length; i++) {
    const key = list[i].replace(/^--/, '');
    if (list[i + 1] && !list[i + 1].startsWith('--')) out[key] = list[++i];
    else out[key] = true;
  }
  return out;
}

function writeJson(path, value) { writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`); }
function log(msg) { console.log(`[release] ${msg}`); }
function warn(msg) { console.warn(`[release] warning: ${msg}`); }
function fail(msg) { console.error(`[release] ERROR: ${msg}`); process.exit(1); }
