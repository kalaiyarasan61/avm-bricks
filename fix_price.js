const db = require('./database');
db.serialize(() => {
    db.run("UPDATE products SET price = 5.50 WHERE name = 'Raw Bricks'", function (err) {
        if (err) console.error(err);
        else console.log(`Updated Raw Bricks price. Rows affected: ${this.changes}`);
    });
});
