const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const sequelize = require('./config/database');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: 'avm-bricks-secret-key',
    resave: false,
    saveUninitialized: false
}));

// Serve index.html explicitly for root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Auth Middleware
const isAdmin = (req, res, next) => {
    if (req.session.user && req.session.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Unauthorized: Admin access required' });
    }
};

// --- API ROUTES ---

// Login
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(400).json({ error: 'User not found' });

        if (bcrypt.compareSync(password, user.password)) {
            req.session.user = { id: user.id, email: user.email, role: user.role };
            res.json({ message: 'Login successful', role: user.role });
        } else {
            res.status(400).json({ error: 'Invalid password' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Signup
app.post('/api/signup', async (req, res) => {
    const { email, password } = req.body;

    // Check if user is the special admin email
    let role = 'user';
    if (email === 'kalai123@gmail.com') role = 'admin';

    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);

    try {
        await User.create({ email, password: hash, role });
        res.json({ message: 'User created successfully' });
    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        res.status(500).json({ error: err.message });
    }
});

// Logout
app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out' });
});

// Get Current User
app.get('/api/me', (req, res) => {
    if (req.session.user) {
        res.json({ user: req.session.user });
    } else {
        res.status(401).json({ error: 'Not logged in' });
    }
});

// Get Products (Public)
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.findAll();
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Product (Admin only)
app.put('/api/products/:id', isAdmin, async (req, res) => {
    const { price } = req.body;
    const { id } = req.params;
    try {
        await Product.update({ price }, { where: { id } });
        res.json({ message: 'Product updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add Product (Admin only)
app.post('/api/products', isAdmin, async (req, res) => {
    const { name, price, image } = req.body;
    try {
        const product = await Product.create({ name, price, image });
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete Product (Admin only)
app.delete('/api/products/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        await Product.destroy({ where: { id } });
        res.json({ message: 'Product deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Orders (Admin only)
app.get('/api/orders', isAdmin, async (req, res) => {
    try {
        const orders = await Order.findAll({ order: [['created_at', 'DESC']] });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get My Orders (Logged in user)
app.get('/api/my-orders', async (req, res) => {
    if (!req.session.user) return res.status(401).json({ error: 'Not logged in' });

    const email = req.session.user.email;
    try {
        const orders = await Order.findAll({ where: { customer_email: email }, order: [['created_at', 'DESC']] });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Booking
app.post('/api/booking', async (req, res) => {
    const { name, phone, cart, laborCost } = req.body;

    let total = 0;
    cart.forEach(item => {
        total += item.price * item.quantity;
    });

    const finalTotal = total + (parseFloat(laborCost) || 0);

    // Save Order to DB
    const itemsStr = JSON.stringify(cart);
    const customerEmail = req.session.user ? req.session.user.email : null; // Get email from session if logged in

    try {
        await Order.create({
            customer_name: name,
            customer_email: customerEmail,
            customer_phone: phone,
            items: itemsStr,
            subtotal: total,
            labor_cost: parseFloat(laborCost) || 0,
            final_total: finalTotal
        });

        res.json({
            customer: { name, phone },
            items: cart,
            subtotal: total,
            laborCost: parseFloat(laborCost) || 0,
            finalTotal: finalTotal,
            message: "Booking confirmed!"
        });
    } catch (err) {
        console.error("Order save error:", err);
        res.status(500).json({ error: "Booking Failed" });
    }
});

// Start Server & Sync DB
app.listen(PORT, async () => {
    console.log(`Server running at http://localhost:${PORT}`);
    try {
        await sequelize.sync({ alter: true }); // Automatically updates schema, careful in prod but great for migration
        console.log('Database synced successfully.');
        await seedData();
    } catch (err) {
        console.error('Database sync failed:', err);
    }
});

async function seedData() {
    // Seed Admin
    const adminEmail = 'kalai123@gmail.com';
    const admin = await User.findOne({ where: { email: adminEmail } });
    if (!admin) {
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync('Avm1234', salt);
        await User.create({ email: adminEmail, password: hash, role: 'admin' });
        console.log("Admin user seeded");
    }

    // Seed Products
    const count = await Product.count();
    if (count === 0) {
        const products = [
            { name: "Raw Bricks", price: 5.50, image: "images/raw-brick.jpg" },
            { name: "Burnt Bricks", price: 7.50, image: "images/burnt-brick.jpg" },
            { name: "Chamber Bricks", price: 10.50, image: "images/chamber-brick.jpg" },
            { name: "Stripe Bricks", price: 9.50, image: "images/stripe-brick.jpg" }
        ];
        await Product.bulkCreate(products);
        console.log("Products seeded");
    }
}
