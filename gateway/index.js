import express from "express";

const app = express();
app.use(express.json());

// Service configuration
const services = {
  patients: { port: 8001 },
  receptionist: { port: 8002 },
  server: { port: 8003 },
};

// Forward requests to microservices
async function forwardRequest(req, res, serviceName) {
  const service = services[serviceName];
  if (!service) {
    return res.status(404).send("Service not found");
  }

  let path = req.originalUrl.replace(`/${serviceName}`, "");
  if (path === "" || path === "/") path = "/";

  const url = `http://localhost:${service.port}${path}`;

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
    const response = await fetch(url);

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
    forwardRequest(req, res, serviceName)
  );
});

// Health check
app.get("/ping", (req, res) => res.send("pong"));

const port = 8000;
app.listen(port, () => {
  console.log(`Gateway running at http://localhost:${port}/`);
});
