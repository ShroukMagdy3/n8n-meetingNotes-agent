import express from "express";
import axios from "axios";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.post("/process-meeting", async (req, res) => {
  try {
    const { notes } = req.body;

    if (!notes) {
      return res.status(400).json({ error: "notes is required" });
    }

    const response = await axios.post(process.env.N8N_URL, {
      notes,
    });

    res.json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    const data = error.response?.data;

    console.error("n8n request failed:", data || error.message);

    res.status(status).json({
      error: "n8n request failed",
      details: data || error.message,
    });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
