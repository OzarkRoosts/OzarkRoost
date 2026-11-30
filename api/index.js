// Vercel serverless entrypoint. Preserve the original route while routing
// all dynamic requests through this single Express function.
const app = require('../server');

module.exports = function handler(req, res) {
  const url = new URL(req.url || '/', 'https://vercel.internal');
  const originalPath = url.searchParams.get('__vercel_original_path') || '/';
  url.searchParams.delete('__vercel_original_path');
  req.url = originalPath + (url.search ? url.search : '');
  return app(req, res);
};
