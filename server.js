
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Backend is running successfully"
    });
});

app.use("/api/employees", employeeRoutes);

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
    try {
        const requiredVars = [
            "DB_HOST",
            "DB_PORT",
            "DB_USER",
            "DB_NAME"
        ];

        const missingVars = requiredVars.filter(
            key => !process.env[key]
        );

        if (missingVars.length > 0) {
            throw new Error(
                "Missing environment variables: " +
                missingVars.join(", ")
            );
        }

        console.log("Checking database configuration...");

        console.log("DB_HOST:", process.env.DB_HOST);
        console.log("DB_PORT:", process.env.DB_PORT);
        console.log("DB_NAME:", process.env.DB_NAME);
        console.log("DB_SSL:", process.env.DB_SSL);
        console.log("Password configured:",
            Boolean(process.env.DB_PASSWORD));

        console.log("Connecting to MySQL...");

        await db.query("SELECT 1");

        console.log("MySQL connected successfully");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed");
        console.error("Error Name:", error.name);
        console.error("Error Code:", error.code);
        console.error("Error Message:", error.message);

        if (error.errors) {
            console.error("Connection errors:", error.errors);
        }

        process.exit(1);
    }
}

startServer();
