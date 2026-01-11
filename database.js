const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'bricks.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database.');
        initDb();
    }
});

function initDb() {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE,
            password TEXT,
            role TEXT DEFAULT 'user'
        )`);

        // Products Table
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            image TEXT,
            price REAL
        )`);

        // Orders Table
        db.run(`CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT,
            customer_email TEXT,
            customer_phone TEXT,
            items TEXT,
            subtotal REAL,
            labor_cost REAL,
            final_total REAL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Seed Admin User
        const adminEmail = 'kalai123@gmail.com';
        const adminPass = 'Avm1234';
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(adminPass, salt);

        db.get("SELECT * FROM users WHERE email = ?", [adminEmail], (err, row) => {
            if (!row) {
                db.run("INSERT INTO users (email, password, role) VALUES (?, ?, 'admin')", [adminEmail, hash], (err) => {
                    if (err) console.error("Error creating admin:", err);
                    else console.log("Admin user created.");
                });
            }
        });

        // Seed Initial Products
        const products = [
            { name: "Raw Bricks", price: 5.50, image: "images/raw-brick.jpg" },
            { name: "Burnt Bricks", price: 7.50, image: "images/burnt-brick.jpg" },
            { name: "Chamber Bricks", price: 10.50, image: "images/chamber-brick.jpg" },
            { name: "Stripe Bricks", price: 9.50, image: "images/stripe-brick.jpg" }
        ];

        db.get("SELECT count(*) as count FROM products", [], (err, row) => {
            if (row && row.count === 0) {
                const stmt = db.prepare("INSERT INTO products (name, price, image) VALUES (?, ?, ?)");
                products.forEach(p => {
                    stmt.run(p.name, p.price, p.image);
                });
                stmt.finalize();
                console.log("Initial products seeded.");
            }
        });
    });
}

module.exports = db;
