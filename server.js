const http = require('http');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production' && process.env.npm_lifecycle_event !== 'start';
const host = 'localhost';
const port = Number(process.env.PORT || 3000);

const app = next({ dev, hostname: host, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = http.createServer((req, res) => {
    handle(req, res);
  });

  try {
    const { Server } = require('socket.io');
    const { attachSocketHandlers } = require('./lib/socket/server');

    const io = new Server(server, {
      path: '/socket.io',
      cors: {
        origin: '*',
      },
    });

    attachSocketHandlers(io);
    console.log('Socket.io enabled on /socket.io');
  } catch (error) {
    console.warn('Socket.io not enabled. Install socket.io and socket.io-client to enable realtime chat.');
  }

  server.listen(port, () => {
    console.log(`> Ready on http://${host}:${port}`);
  });
});
