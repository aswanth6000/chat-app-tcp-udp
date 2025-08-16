// Minimal TCP chat server with newline-delimited messages
// Usage: node tcp-server.js 9000

const net = require("net");
const PORT = parseInt(process.argv[2] || "9000", 10);

const clients = new Set(); //{socket, name, buffer}

function broadcast(sender, text) {
  for (const c of clients) {
    if (c.socket.destroyed) continue;
    if (sender && c.name === sender) continue;
    c.socket.write(text + "\n");
  }
}

const server = net.createServer((socket) => {
  socket.setEncoding("utf-8");

  const client = { socket, name: null, buffer: "" };
  clients.add(client);

  socket.on("data", (chunk) => {
    client.buffer += chunk;
    let idx;
    while ((idx = client.buffer.indexOf("\n")) !== -1) {
      const line = client.buffer.slice(0, idx).trim();      

      client.buffer = client.buffer.slice(idx + 1);

      if (!client.name) {
        client.name = line || "Anonymous";
        socket.write(`Hello, ${client.name}! Type messages and press Enter.\n`);
        broadcast(null, `🔔 ${client.name} joined.`);
        continue;
      }
      if (line.length === 0) continue;
      broadcast(null, `🗨️  ${client.name}: ${line}`);
    }
  });
  socket.on("close", () => {
    clients.delete(client);
    if (client.name) broadcast(null, `👋 ${client.name} left.`);
  });

  socket.on("error", (err) => {
    // Avoid crashing on ECONNRESET, etc.
    console.error("Socket error:", err.message);
  });
});

server.listen(PORT, () => {
  console.log(`TCP chat server listening on port ${PORT}`);
});
