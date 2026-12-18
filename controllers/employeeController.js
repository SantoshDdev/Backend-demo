const db = require("../config/db");

// Get all employees
exports.getEmployees = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM employees");
        res.status(200).json(rows);
        } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
};
// Add an employee
exports.addEmployee = async (req, res) => {
    try {
        const { name, email, department } = req.body;
        
        if (!name || !email || !department) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }
        
        const [result] = await db.query(
            "INSERT INTO employees (name, email, department) VALUES (?, ?, ?)",
            [name, email, department]
        );

        res.status(201).json({
            message: "Employee added successfully",
            id: result.insertId
        });

    } catch (error) {
        console.error(error);
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }
        res.status(500).json({ message: "Internal server error" });
    }
};