const http = require('http');

const data = JSON.stringify({ username: 'admin', password: 'admin123' });

const options = {
  hostname: 'localhost',
  port: 4000,
  path: '/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length,
  },
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Body:', body);
  });
});

req.on('error', (err) => { 
  console.error('Request error:', err && err.message);
  console.error('Full error object:', err);
});
req.on('timeout', () => console.error('Request timeout'));
req.setTimeout(5000);
req.write(data);
req.end();
