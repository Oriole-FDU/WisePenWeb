import { createAppConfig, FORUM_PORT } from '../../configs/rspack.mjs';

export default (env, { mode }) =>
  createAppConfig({ directory: import.meta.dirname, port: FORUM_PORT, env, mode });
