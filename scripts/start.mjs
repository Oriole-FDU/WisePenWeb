import { spawn } from 'node:child_process';

const mode = process.argv[2];

if (mode && mode !== 'mock') {
  console.error('用法：pnpm start [mock]');
  process.exit(1);
}

const env = { ...process.env };
if (mode === 'mock') env.WISEPEN_MOCK = '1';
else delete env.WISEPEN_MOCK;

const child = spawn('pnpm', ['--filter', 'wisepen-web', 'run', 'start'], {
  env,
  stdio: 'inherit',
});

child.on('error', (error) => {
  console.error('启动开发服务器失败：', error);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
