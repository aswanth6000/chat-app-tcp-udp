// UDP chat client
// Usage: node udp-client.js 127.0.0.1 9001 Alice

const dgram = require('dgram');
const readline = require('readline');

const HOST = process.argv[2] || '127.0.0.1';
const PORT = parseInt(process.argv[3] || '9001', 10);
const NAME = process.argv[4] || 'Anonymous';

const socket = dgram.createSocket('udp4');

socket.on('message', (msg) => {
  process.stdout.write(msg.toString('utf8'));
});

// Register
socket.send(Buffer.from(`HELLO ${NAME}`), PORT, HOST);

// Input loop
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (line) => {
  const text = (line || '').trim();
  if (text.toUpperCase() === 'BYE') {
    socket.send(Buffer.from('BYE'), PORT, HOST, () => {
      console.log('Goodbye!');
      socket.close();
      process.exit(0);
    });
  } else {
    socket.send(Buffer.from(text), PORT, HOST);
  }
});