const fs = require('fs');
const https = require('https');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  https
    .createServer(
      {
        key: fs.readFileSync('../../backend/express_camunda/apache-certs/mirorim.ddns.net/privkey1.pem'),
        cert: fs.readFileSync('../../backend/express_camunda/apache-certs/mirorim.ddns.net/cert1.pem'),
      },
      (req, res) => {
        // Mengatur header CORS agar bisa diakses dari web lain termasuk http://localhost
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        
        if (req.method === 'OPTIONS') {
          res.writeHead(204);
          res.end();
          return;
        }

        return handle(req, res);
      }
    )
    .listen(5003, (err) => {
      if (err) throw err;
      console.log('> Server is running at https://localhost:5003');
    });
});

