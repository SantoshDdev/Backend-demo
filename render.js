
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

const PORT = Number(process.env.PORT || 5000);

const LOCAL_API_URL = process.env.LOCAL_API_URL;
const LOCAL_API_TOKEN = process.env.LOCAL_API_TOKEN;
const DEMO_ACCESS_TOKEN = process.env.DEMO_ACCESS_TOKEN;

if (!LOCAL_API_URL || !LOCAL_API_TOKEN || !DEMO_ACCESS_TOKEN) {
    console.error("Missing required environment variables");
    process.exit(1);
}

app.use(cors({
    origin: [
        "https://frontend-demo-learning.vercel.app",
        "http://localhost:5173"
    ],
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "x-api-key"]
}));

app.use(express.json({ limit: "16kb" }));

app.get("/", (req, res) => {
    res.json({
        message: "Render backend is running successfully"
    });
});

// Protect the deployed demo API
function authorize(req, res, next) {
    if (req.headers["x-api-key"] !== DEMO_ACCESS_TOKEN) {
        return res.status(401).json({
            message: "Invalid access token"
        });
    }

    next();
}

// Forward requests to the local backend
async function forwardRequest(req, res) {
    try {
        const url =
            LOCAL_API_URL.replace(/\/+$/, "") +
            "/api/employees";

        const options = {
            method: req.method,
            headers: {
                "Content-Type": "application/json",
                "x-api-key": LOCAL_API_TOKEN,
                "ngrok-skip-browser-warning": "true"
            },
            signal: AbortSignal.timeout(20000)
        };

        if (req.method === "POST") {
            options.body = JSON.stringify(req.body);
        }

        const response = await fetch(url, options);
        const data = await response.json();

        return res.status(response.status).json(data);

    } catch (error) {
        console.error("Local backend unavailable:", error.message);

        return res.status(502).json({
            message:
                "Unable to connect to the local backend. " +
                "Check MySQL, Express and ngrok."
        });
    }
}

app.get("/api/employees", authorize, forwardRequest);
app.post("/api/employees", authorize, forwardRequest);

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Render server running on port ${PORT}`);
});
