const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.resolve(__dirname, 'bricks.db'));

db.serialize(() => {
    console.log("--- USERS ---");
    db.each("SELECT id, email, role FROM users", (err, row) => {
        console.log(row);
    });

    console.log("\n--- PRODUCTS ---");
    db.each("SELECT * FROM products", (err, row) => {
        console.log(row);
    });

    console.log("\n--- ORDERS ---");
    db.each("SELECT * FROM orders", (err, row) => {
        console.log(row);
    }, () => {
        // Complete
        console.log("\nDone.");
        db.close();
    });
});
