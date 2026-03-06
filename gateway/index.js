import "dotenv/config";
import express from "express";

const app = express();
app.use(express.json());

// Service configuration
const services = {
  patients: { baseUrl: process.env.PATIENT_URL || "http://localhost:8001" },
  receptionist: {
    baseUrl: process.env.RECEPTIONIST_URL || "http://localhost:8002",
  },
  server: { baseUrl: process.env.SERVER_URL || "http://localhost:8003" },
};

// Forward requests to microservices
async function forwardRequest(req, res, serviceName) {
  const service = services[serviceName];
  if (!service) {
    return res.status(404).send("Service not found");
  }

  let path = req.originalUrl.replace(`/${serviceName}`, "");
  if (path === "" || path === "/") path = "/";

  const url = `${service.baseUrl}${path}`;

  const headers = { ...req.headers };
  delete headers.host;

  const method = req.method.toUpperCase();

  const options = {
    method,
    headers,
  };

  if (method !== "GET" && method !== "HEAD") {
    options.body = JSON.stringify(req.body);
    options.headers["content-type"] = "application/json";
  }

  try {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 5000);

    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    res.status(response.status);

    const contentType = response.headers.get("content-type");
    if (contentType) res.setHeader("content-type", contentType);

    const arrayBuffer = await response.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (error) {
    console.error("Gateway forwarding error:", error);
    res.status(502).send("Bad gateway");
  }
}

// Routes
Object.keys(services).forEach((serviceName) => {
  app.use(`/${serviceName}`, (req, res) =>
    forwardRequest(req, res, serviceName),
  );
});

// Health check
app.get("/ping", (req, res) => res.send("pong"));
app.get("/", (req, res) => {
  res.send("Gateway is running. Try /patients or /receptionist");
});

const port = process.env.PORT || 8000;
app.listen(port, () => {
  console.log(`Gateway running on port ${port}`);
});
