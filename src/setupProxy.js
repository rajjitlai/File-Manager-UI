// Proxy configuration for development
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // Proxy all API requests to the remote backend
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'https://acedb.rjsblog.in',
      changeOrigin: true,
      secure: false,
      pathRewrite: {
        '^/api': ''
      }
    })
  );
};