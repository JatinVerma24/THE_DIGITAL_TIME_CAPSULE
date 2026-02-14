const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const filePath = path.join(__dirname, "capsules.json");

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../UI')));

/* ---------- Helper Functions ---------- */

function readCapsules() {
  if (!fs.existsSync(filePath)) return [];
  const data = fs.readFileSync(filePath);
  return JSON.parse(data);
}

function writeCapsules(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

/* ---------- POST: Create Capsule ---------- */

app.post("/capsule", (req, res) => {
  const { message, openAt } = req.body;

  if (!message || !openAt) {
    return res.status(400).json({ error: "Message and open date are required" });
  }

  const capsules = readCapsules();

  const newCapsule = {
    id: capsules.length + 1,
    message,
    openAt,
    status: "locked"
  };

  capsules.push(newCapsule);
  writeCapsules(capsules);

  res.status(201).json(newCapsule);
});

/* ---------- GET: All Capsules ---------- */

app.get("/capsules", (req, res) => {
  const capsules = readCapsules();
  res.json(capsules);
});

/* ---------- GET: Open Capsule ---------- */

app.get("/capsule/:id", (req, res) => {
  const capsules = readCapsules();
  const id = parseInt(req.params.id);

  const capsule = capsules.find(c => c.id === id);

  if (!capsule) {
    return res.status(404).json({ error: "Capsule not found" });
  }

  const now = new Date();
  const openTime = new Date(capsule.openAt);

  // Strict Time Enforcement
  if (now < openTime) {
    return res.status(500).json({
      error: "Server Error: Capsule not ready to open",
      openAt: capsule.openAt,
      status: capsule.status
    });
  }

  if (capsule.status === "opened") {
    return res.json({
      message: "Capsule already opened",
      originalMessage: capsule.message
    });
  }

  capsule.status = "opened";
  writeCapsules(capsules);

  res.json({
    message: capsule.message,
    openedAt: new Date()
  });
});

/* ---------- Start Server ---------- */

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
