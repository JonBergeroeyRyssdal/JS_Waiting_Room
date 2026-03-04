# Noroff – Backend Development Year 2  
## JIP Course Assignment – Microservice Queue System

This project implements a **microservice-based patient queue system** where patients take numbers and the receptionist calls the next one.

The system uses:

- Node.js  
- Express  
- WebSockets  
- Bootstrap 5  

---

## Architecture Overview

The application is split into independent services.

### Microservices

| Service | Port | Responsibility |
|--------|------|----------------|
| Gateway | 8000 | Entry point and routing between services |
| Patient | 8002 | Patient UI where numbers are taken |
| Receptionist | 8003 | Receptionist UI for calling next patient |
| Queue Server | WS | Maintains FIFO queue & real-time updates |

---

## How It Works

The **Queue Server** is the brain of the system.

It:

- Generates numbers  
- Keeps the queue in **First-In-First-Out (FIFO)** order  
- Stores the current active number  
- Pushes live updates to connected clients  

Both Patient and Receptionist services connect via **WebSockets**.

When:

- a patient takes a number → everyone updates  
- receptionist calls next → everyone updates  

No manual refresh is required.

---

## Data Structure Choice

A **queue (array)** is used.

Reason:

- Simple  
- Efficient  
- Perfect match for FIFO logic  
- Fast push (add patient) and shift (call next)

Example:

```js
const queue = [];

queue.push(patientNumber); // add
queue.shift(); // remove first
```

---

## Real-Time Communication

WebSockets are used instead of HTTP polling.

Benefits:

- Instant updates  
- Lower network overhead  
- Better user experience  
- No page refresh needed

---

## Installation

Run in **each microservice**:

```bash
npm install
```

---

## Start the Application

Run in **each microservice**:

```bash
npm start
```

---

## Access the Application

After startup:

- Patient UI → `/patients`  
- Receptionist UI → `/receptionist`

---

## Design Decisions

### Why Microservices?
- Separation of responsibility  
- Easier to maintain  
- Easier to debug  
- Scalable  
- Services can run independently

### Why WebSockets?
Because the queue must update **live** across multiple clients.

### Why FIFO?
Because real hospitals and waiting rooms work in arrival order.



