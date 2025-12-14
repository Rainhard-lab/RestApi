const morgan = require('morgan');

// Custom logger that captures timestamp, method, URL, status, and response time.
const logger = morgan((tokens, req, res) => {
  const timestamp = new Date().toISOString();
  return [
    timestamp,
    tokens.method(req, res),
    tokens.url(req, res),
    tokens['remote-addr'](req, res),
    tokens.status(req, res),
    tokens['response-time'](req, res),
    'ms',
  ].join(' ');
});

module.exports = logger;
