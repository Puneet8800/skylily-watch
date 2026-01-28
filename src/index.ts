#!/usr/bin/env node
/**
 * skylily-watch v1.0.0
 * File watcher with command execution
 */

import { watch, existsSync } from 'fs';
import { spawnSync } from 'child_process';
import { join, extname } from 'path';

const c = { reset: '\x1b[0m', bright: '\x1b[1m', dim: '\x1b[2m', green: '\x1b[32m', yellow: '\x1b[33m', cyan: '\x1b[36m', magenta: '\x1b[35m' };

let debounce: NodeJS.Timeout | null = null;

function watchDir(dir: string, cmd: string, ext?: string): void {
  console.log(`\n${c.bright}${c.magenta}👁 sky-watch${c.reset}`);
  console.log(`${c.dim}Watching: ${dir}${c.reset}`);
  console.log(`${c.dim}Command: ${cmd}${c.reset}`);
  if (ext) console.log(`${c.dim}Filter: *${ext}${c.reset}`);
  console.log(`${c.dim}Press Ctrl+C to stop${c.reset}\n`);
  
  watch(dir, { recursive: true }, (event, filename) => {
    if (!filename) return;
    if (ext && extname(filename) !== ext) return;
    if (filename.includes('node_modules') || filename.includes('.git')) return;
    
    // Debounce
    if (debounce) clearTimeout(debounce);
    debounce = setTimeout(() => {
      const time = new Date().toLocaleTimeString();
      console.log(`${c.dim}${time}${c.reset} ${c.cyan}${event}${c.reset} ${filename}`);
      console.log(`${c.yellow}▶${c.reset} ${cmd}\n`);
      
      const result = spawnSync('sh', ['-c', cmd], { stdio: 'inherit' });
      
      if (result.status === 0) console.log(`${c.green}✓${c.reset} Done\n`);
      else console.log(`${c.yellow}⚠${c.reset} Exit ${result.status}\n`);
    }, 100);
  });
}

const args = process.argv.slice(2);
if (args.includes('--version') || args.includes('-V')) { console.log('sky-watch v1.0.0'); process.exit(0); }
if (args.includes('--help') || args.includes('-h') || args.length === 0) {
  console.log(`\n${c.magenta}👁 sky-watch${c.reset}\n\nUsage:\n  sky-watch <dir> <cmd>           Watch and run\n  sky-watch <dir> <cmd> --ext .ts  Filter by extension\n\nExamples:\n  sky-watch src "npm run build"\n  sky-watch . "npm test" --ext .ts\n`);
  process.exit(0);
}

const extIdx = args.indexOf('--ext');
const ext = extIdx >= 0 ? args[extIdx + 1] : undefined;
const dir = args[0] || '.';
const cmd = args.slice(1).filter(a => a !== '--ext' && a !== ext).join(' ');

if (!existsSync(dir)) {
  console.log(`${c.yellow}Directory not found: ${dir}${c.reset}`);
  process.exit(1);
}

watchDir(dir, cmd, ext);
