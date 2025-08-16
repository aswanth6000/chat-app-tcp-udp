// UDP chat relay server for multiple users
// Usage: node udp-server.js 9001

const dgram = require("dgram");
const PORT = parseInt(process.argv[2] || "9001", 10);
const server = dgram.createSocket("udp4");

// Map key => { address, port, name, lastSeen }
const clients = new Map();

function keyOf(rinfo) {
  return `${rinfo.address}:${rinfo.port}`;
}
function send(to, text) {
  server.send(Buffer.from(text), to.port, to.address);
}
function broadcast(fromKey, text) {
  for (const [k, c] of clients) {
    if (k === fromKey) continue;
    send(c, text);
  }
}

server.on("message", (msg, rinfo) => {
  console.log("rinfo", rinfo);

  const key = keyOf(rinfo);
  const text = msg.toString("utf-8").trim();
  const now = Date.now();

  if (!clients.has(key)) {
    if (text.startsWith("HELLO ")) {
      const name = text.slice(6).trim();
      clients.set(key, {
        address: rinfo.address,
        port: rinfo.port,
        name,
        lastSeen: now,
      });
      send(rinfo, `Hello, ${name}! You are registered.\n`);
      broadcast(key, `🔔 ${name} joined.`);
    } else {
      send(rinfo, "Please register: HELLO <name>\n");
    }
    return;
  }

  const c = clients.get(key);
  c.lastSeen = now;

  if (text === "BYE") {
    clients.delete(key);
    broadcast(key, `👋 ${c.name} left.`);
    return;
  }

  if (text.length > 0) {
    broadcast(key, `🗨️  ${c.name}: ${text}`);
  }
});

server.on("listening", () => {
  const { port } = server.address();
  console.log(`UDP chat server listening on port ${port}`);
});

server.bind(PORT);
