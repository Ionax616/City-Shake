// CityShake server: serves the game page and relays messages between players in a room.
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const PORT = process.env.PORT || 3000;
const page = fs.existsSync(path.join(__dirname, 'public', 'index.html')) ? path.join(__dirname, 'public', 'index.html') : path.join(__dirname, 'index.html');
const srv = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(fs.readFileSync(page));
});

const wss = new WebSocketServer({ server: srv, maxPayload: 64 * 1024 });
const rooms = new Map();
let nid = 1;
const send = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
const list = r => [...r].map(c => ({ id: c.id, presence: c.presence || null }));
const bc = r => { const l = list(r); r.forEach(c => send(c, { t: 'peers', peers: l })); };

wss.on('connection', ws => {
  ws.id = 'p' + (nid++) + Math.random().toString(36).slice(2, 6);
  ws.room = null;
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'join' && !ws.room) {
      const code = String(m.code || '').slice(0, 12);
      let r = rooms.get(code);
      if (!r) { r = new Set(); rooms.set(code, r); }
      if (r.size >= 12) return ws.close();
      r.add(ws); ws.room = code;
      send(ws, { t: 'hi', id: ws.id });
      bc(r);
    } else if (!ws.room) {
      return;
    } else if (m.t === 'pres') {
      ws.presence = m.d; bc(rooms.get(ws.room));
    } else if (m.t === 'msg') {
      rooms.get(ws.room).forEach(c => { if (c !== ws) send(c, { t: 'msg', topic: m.topic, d: m.d, from: ws.id }); });
    }
  });
  ws.on('close', () => {
    const r = rooms.get(ws.room); if (!r) return;
    r.delete(ws);
    if (r.size) bc(r); else rooms.delete(ws.room);
  });
});

setInterval(() => wss.clients.forEach(c => c.readyState === 1 && c.ping()), 30000);
srv.listen(PORT, () => console.log('CityShake running on http://localhost:' + PORT));
