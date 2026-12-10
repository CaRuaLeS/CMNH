// Stop hook: when src/ has uncommitted changes, require the typecheck and the
// unit tests to pass before Claude can finish its turn. Exit code 2 sends
// Claude back to work with the output below; exit 0 lets it stop.
// Runs with plain `node`, so it works the same in Git Bash, PowerShell and sh.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  // No or malformed input: fall back to the project dir.
}
const root = input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();

const status = spawnSync('git', ['status', '--porcelain', '--', 'src'], { cwd: root, encoding: 'utf8' });
if (status.status !== 0 || !status.stdout.trim()) process.exit(0); // not a git repo, or nothing changed in src/

const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc');
const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs');
if (!existsSync(tsc) || !existsSync(vitest)) {
  process.stderr.write('verify-on-stop: node_modules missing, run `npm ci` to enable the typecheck/test gate.\n');
  process.exit(0);
}

const checks = [
  ['Typecheck (tsc --noEmit)', [tsc, '--noEmit']],
  ['Unit tests (vitest run)', [vitest, 'run', '--reporter=dot']],
];
for (const [label, args] of checks) {
  const r = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) {
    process.stderr.write(`${label} failed. Fix it before finishing:\n${r.stdout}${r.stderr}`);
    process.exit(2);
  }
}
process.exit(0);
