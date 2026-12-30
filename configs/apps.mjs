import { globSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';

const require = createRequire(import.meta.url);

export function workspacePackages(area) {
  return globSync(`../${area}/*/package.json`, { cwd: import.meta.dirname })
    .map((file) => {
      const { name, scripts } = require(file);
      return { name, scripts, directory: dirname(require.resolve(file)) };
    })
    .filter(({ name }) => typeof name === 'string' && name.trim());
}

export const appPackages = workspacePackages('apps');
