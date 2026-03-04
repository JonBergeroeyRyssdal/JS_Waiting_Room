const ws = new WebSocket("ws://localhost:8003");

const nextEl = document.getElementById("nextPatientNumber");
const btn = document.getElementById("callPatientBtn");

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);

  if (msg.type === "nextPatient") {
    nextEl.textContent = msg.value ?? "–";
  }
};

btn.addEventListener("click", () => {
  ws.send(JSON.stringify({ type: "callNext" }));
});