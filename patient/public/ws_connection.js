const ws = new WebSocket("ws://localhost:8003");

const currentEl = document.getElementById("currentNumber");
const yourEl = document.getElementById("yourNumber");
const btn = document.getElementById("takeNumberBtn");

let myNumber = null;

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);

  if (msg.type === "currentNumber") {
    currentEl.textContent = msg.value ?? "–";
  }

  if (msg.type === "queueUpdated") {
    const queue = msg.queue || [];

    if (myNumber === null && queue.length > 0) {
      myNumber = queue[queue.length - 1];
      yourEl.textContent = myNumber;
      btn.disabled = true;
      btn.textContent = "Number taken";
    }
  }
};

btn.addEventListener("click", () => {
  if (myNumber !== null) return;
  ws.send(JSON.stringify({ type: "takeNumber" }));
});

