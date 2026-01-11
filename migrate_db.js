const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'bricks.db');

const db = new sqlite3.Database(dbPath);

console.log("Checking orders table schema...");

db.run("ALTER TABLE orders ADD COLUMN customer_email TEXT", (err) => {
    if (err) {
        if (err.message.includes("duplicate column name")) {
            console.log("Column 'customer_email' already exists.");
        } else {
            console.error("Error altering table:", err.message);
        }
    } else {
        console.log("Successfully added 'customer_email' column to orders table.");
    }
});

db.close();
