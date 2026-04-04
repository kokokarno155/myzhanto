#!/usr/bin/env node
import { execSync } from 'child_process';
import { readFileSync } from 'fs';
import { resolve } from 'path';

function getStagedFiles() {
  try {
    const out = execSync('git diff --cached --name-only --diff-filter=ACM', { encoding: 'utf8' });
    return out.split(/\r?\n/).filter(Boolean);
  } catch (e) {
    return [];
  }
}

function getAllTrackedFiles() {
  try {
    const out = execSync('git ls-files', { encoding: 'utf8' });
    return out.split(/\r?\n/).filter(Boolean);
  } catch (e) {
    return [];
  }
}

const ciMode = process.argv.includes('--ci');

const skipPrefixes = ['node_modules/', 'dist/', '.netlify/', '.git/', 'docs/'];
// Skip the scanner itself to avoid false positives from its own pattern strings.
const skipFiles = ['scripts/secret-scan.js'];

const patterns = [
  { name: 'Private key', regex: /-----BEGIN\s+(?:RSA|EC)?\s*PRIVATE KEY-----/i },
  { name: 'AWS Access Key', regex: /AKIA[0-9A-Z]{16}/ },
  { name: 'Google API Key', regex: /AIza[0-9A-Za-z-_]{35}/ },
  // Match actual key assignments — not env-var references or plain text mentions
  { name: 'Supabase Service Role', regex: /(?<!process\.env\.)\bSUPABASE_SERVICE_ROLE_KEY\s*=\s*['"]?[A-Za-z0-9+/=._-]{10,}/i },
  { name: 'GitHub token', regex: /ghp_[A-Za-z0-9_]{36}/ },
  // Require value to be quoted to reduce false positives on env-var references
  { name: 'Generic secret', regex: /(?:api[_-]?key|secret|password|passwd|token)["'=:\s]{1,3}["'][A-Za-z0-9\-_=+]{8,}['"]/i },
];

function scanFile(file) {
  try {
    const txt = readFileSync(file, 'utf8');
    const lines = txt.split(/\r?\n/);
    for (const p of patterns) {
      for (let i = 0; i < lines.length; i++) {
        if (p.regex.test(lines[i])) {
          return { file, pattern: p.name, line: i + 1, text: lines[i].trim() };
        }
      }
    }
  } catch (e) {
    // ignore binary or unreadable files
  }
  return null;
}

const files = ciMode ? getAllTrackedFiles() : getStagedFiles();
if (files.length === 0) {
  console.log(ciMode ? 'No tracked files to scan.' : 'No staged files to scan.');
  process.exit(0);
}

const findings = [];
for (const f of files) {
  if (skipPrefixes.some(p => f.startsWith(p)) || skipFiles.includes(f)) continue;
  const abs = resolve(f);
  const r = scanFile(abs);
  if (r) findings.push(r);
}

if (findings.length) {
  console.error('\nSecret scan failed: potential secrets found:');
  for (const f of findings) {
    console.error(`- ${f.file}:${f.line}  (${f.pattern})`);
    console.error(`  > ${f.text}`);
  }
  console.error('\nMove secrets to environment variables and avoid committing them.');
  process.exit(1);
}

console.log('Secret scan passed.');
process.exit(0);
