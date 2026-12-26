import { rspack } from '@rspack/core';

import { createAppConfig, FORUM_PORT } from '../../config/rspack.mjs';

export default (env, { mode }) => {
  const config = createAppConfig({ directory: import.meta.dirname, port: 3000, env, mode });
  const localForumUrl = config.devServer ? `http://${config.devServer.host}:${FORUM_PORT}` : '';
  const forumUrl = process.env.WISEPEN_FORUM_URL?.trim() || localForumUrl;
  if (forumUrl && !['http:', 'https:'].includes(new URL(forumUrl).protocol)) {
    throw new Error('WISEPEN_FORUM_URL 只接受 HTTP 或 HTTPS 地址');
  }
  config.plugins.push(
    new rspack.DefinePlugin({ __WISEPEN_FORUM_URL__: JSON.stringify(forumUrl) }),
  );
  return config;
};
