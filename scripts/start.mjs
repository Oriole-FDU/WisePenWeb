import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

const apps = ['wisepen', 'forum'];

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
const app = requestedApp ?? (await selectApp());

if (!apps.includes(app) || extraArgs.length > 0) {
  console.error('请运行 pnpm start wisepen 或 pnpm start forum。');
  process.exit(1);
}

const child = spawn('pnpm', ['--filter', app, 'run', 'start'], { stdio: 'inherit' });

child.on('error', (error) => {
  console.error('启动开发服务器失败：', error);
  process.exitCode = 1;
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exitCode = code ?? 1;
});
