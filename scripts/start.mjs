import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

import { appPackages } from '../configs/apps.mjs';

const startDirs = new Map();
for (const { name, scripts, directory } of appPackages) {
  if (typeof scripts?.start !== 'string' || !scripts.start.trim()) continue;
  if (startDirs.has(name)) {
    console.error(`应用名 ${name} 重复，请检查 ${startDirs.get(name)} 和 ${directory}。`);
    process.exit(1);
  }
  startDirs.set(name, directory);
}

const apps = [...startDirs.keys()].sort();
if (!apps.length) {
  console.error('未找到可启动的应用，请检查 apps/*/package.json 中的 name 和 scripts.start。');
  process.exit(1);
}

async function selectApp() {
  const menu = createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: '选择应用（输入编号或名称）> ',
  });

  try {
    for (const [index, app] of apps.entries()) {
      console.log(`${index + 1}. ${app}`);
    }
    menu.prompt();

    for await (const line of menu) {
      const answer = line.trim();
      const app = apps.find((name, index) => answer === name || answer === String(index + 1));
      if (app) return app;

      console.log('请输入列表中的编号或应用名称。');
      menu.prompt();
    }
  } finally {
    menu.close();
  }
}

const [requestedApp, ...extraArgs] = process.argv.slice(2);
const directory = startDirs.get(requestedApp ?? (await selectApp()));

if (!directory || extraArgs.length > 0) {
  console.error(`用法：pnpm start [应用名]。可选应用：${apps.join('、')}。`);
  process.exit(1);
}

const child = spawn('pnpm', ['run', 'start'], { cwd: directory, stdio: 'inherit' });

child.on('error', (error) => {
  console.error('启动开发服务器失败：', error);
  process.exitCode = 1;
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exitCode = code ?? 1;
});
