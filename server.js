const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static website files from /public
app.use(express.static(path.join(__dirname, "public")));

// Connect to SQLite database (creates appointments.db automatically)
const db = new sqlite3.Database(path.join(__dirname, "appointments.db"), (err) => {
  if (err) {
    console.error("Database connection error:", err.message);
  } else {
    console.log("Connected to SQLite database.");
  }
});

// Create appointments table if it doesn't exist
db.run(`
  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    treatment TEXT NOT NULL,
    preferred_date TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// API route: Save a new appointment from the website
app.post("/api/appointments", (req, res) => {
  const { patientName, patientPhone, treatmentSelect, preferredDate } = req.body;

  if (!patientName || !patientPhone || !preferredDate) {
    return res.status(400).json({ error: "कृपया आवश्यक माहिती भरा." });
  }

  const sql = `
    INSERT INTO appointments (patient_name, phone, treatment, preferred_date)
    VALUES (?, ?, ?, ?)
  `;

  db.run(sql, [patientName, patientPhone, treatmentSelect, preferredDate], function (err) {
    if (err) {
      console.error("Insert error:", err.message);
      return res.status(500).json({ error: "अपॉइंटमेंट सेव्ह करताना अडचण आली." });
    }
    res.status(201).json({
      id: this.lastID,
      message: "तुमची अपॉइंटमेंट यशस्वीरित्या नोंदवली गेली आहे."
    });
  });
});

// API route: View saved appointments (useful for clinic admin check)
app.get("/api/appointments", (req, res) => {
  db.all("SELECT * FROM appointments ORDER BY created_at DESC", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: "डेटा वाचताना अडचण आली." });
    }
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});