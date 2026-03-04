const express = require("express");
const http = require("http");
const WebSocket = require("ws");

const app = express();
app.use(express.json());

// Check that server is running
app.get("/ping", (req, res) => {
  res.send("pong");
});

// HTTP server
const server = http.createServer(app);

// WebSocket server
const wss = new WebSocket.Server({ server });

// Patient queue
const queue = [];

// Number available to take
let currentNumber = generateRandomNumber();

// Generate random number
function generateRandomNumber() {
  return Math.floor(Math.random() * 1001);
}

// Send message to one client
function send(ws, message) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  }
}

// Send message to all clients
function broadcast(message) {
  const payload = JSON.stringify(message);

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

// When a client connects
wss.on("connection", (ws) => {
  // Send current number
  send(ws, {
    type: "currentNumber",
    value: currentNumber,
  });

  // Send next patient in queue
  send(ws, {
    type: "nextPatient",
    value: queue[0] ?? null,
  });

  // Send full queue
  send(ws, {
    type: "queueUpdated",
    queue,
  });

  // When a message is received
  ws.on("message", (data) => {
    const message = JSON.parse(data.toString());

    // Patient takes a number
    if (message.type === "takeNumber") {
      queue.push(currentNumber);
      currentNumber = generateRandomNumber();

      broadcast({
        type: "currentNumber",
        value: currentNumber,
      });

      broadcast({
        type: "queueUpdated",
        queue,
      });

      broadcast({
        type: "nextPatient",
        value: queue[0] ?? null,
      });
    }

    // Receptionist calls next patient
    if (message.type === "callNext") {
      queue.shift();

      broadcast({
        type: "nextPatient",
        value: queue[0] ?? null,
      });

      broadcast({
        type: "queueUpdated",
        queue,
      });
    }
  });
});

const PORT = 8003;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

