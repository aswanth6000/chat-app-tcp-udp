// Minimal TCP chat client
// Usage: node tcp-client.js 127.0.0.1 9000 Alice

const net = require("net");
const readLine = require("readline");

const HOST = process.argv[2] || "127.0.0.1";
const PORT = parseInt(process.argv[3] || "9000", 10);
const NAME = process.argv[4] || "Anonymous";

const socket = net.createConnection({ host: HOST, port: PORT }, () => {
  socket.setEncoding("utf8");
  socket.write(NAME + "\n");
});

socket.on("data", (data) => {
  process.stdout.write(data);
});

socket.on("close", () => {
  console.log("\nDisconnected from server.");
  process.exit(0);
});


socket.on("error", (err)=> {
    console.error("Connection Error", err.message)
})

const rl = readLine.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.on("line", (line) => {
  socket.write(line + '\n');
});
