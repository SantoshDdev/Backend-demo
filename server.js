
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const initializeDatabase = require("./config/initDB");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Backend is running successfully"
    });
});

// Protect the local employee API
app.use("/api/employees", (req, res, next) => {
    if (
        !process.env.LOCAL_API_TOKEN ||
        req.headers["x-api-key"] !== process.env.LOCAL_API_TOKEN
    ) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    next();
});

app.use("/api/employees", employeeRoutes);

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
    try {
        await db.query("SELECT 1");
        console.log("MySQL connected successfully");

        await initializeDatabase();

        app.listen(PORT, "127.0.0.1", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1);
    }
}

startServer();
