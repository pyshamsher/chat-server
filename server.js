const http = require('http');
const { WebSocketServer } = require('ws');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<!DOCTYPE html>
<html><head><title>Chat</title><style>
  body { font-family: sans-serif; max-width: 600px; margin: 40px auto; }
  #messages { border: 1px solid #ccc; height: 400px; overflow-y: auto; padding: 10px; margin-bottom: 10px; }
  #messages div { margin: 4px 0; }
  form { display: flex; gap: 8px; }
  input { flex: 1; padding: 8px; }
  button { padding: 8px 16px; }
</style></head><body>
  <h2>Chat Room</h2>
  <div id="messages"></div>
  <form id="form">
    <input id="name" placeholder="Name" style="width:100px" required>
    <input id="msg" placeholder="Message" autofocus required>
    <button>Send</button>
  </form>
  <script>
    const ws = new WebSocket(\`ws://\${location.host}\`);
    const messages = document.getElementById('messages');
    ws.onmessage = e => {
      const div = document.createElement('div');
      div.textContent = e.data;
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
    };
    document.getElementById('form').onsubmit = e => {
      e.preventDefault();
      const name = document.getElementById('name').value;
      const msg = document.getElementById('msg').value;
      ws.send(JSON.stringify({ name, msg }));
      document.getElementById('msg').value = '';
    };
  </script>
</body></html>`);
  }
});

const wss = new WebSocketServer({ server });
const clients = new Set();

wss.on('connection', ws => {
  clients.add(ws);
  ws.on('message', data => {
    try {
      const { name, msg } = JSON.parse(data);
      const text = `${name}: ${msg}`;
      clients.forEach(c => { if (c.readyState === 1) c.send(text); });
    } catch {}
  });
  ws.on('close', () => clients.delete(ws));
});

server.listen(process.env.PORT || 3000, () => console.log('Chat server running'));
