import express from "express";
import cors from "cors";

const app = express();
const PORT = 5001;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Simple backend running" });
});

app.get("/api/jobs", (req, res) => {
  res.json([
    { id: 1, title: "Frontend Developer" },
    { id: 2, title: "Backend Developer" }
  ]);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Simple backend running on http://localhost:${PORT}`);
});
