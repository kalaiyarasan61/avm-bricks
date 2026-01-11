// Global Cart State to persist across simple pages (using localStorage for simplicity)
const Cart = {
    add: (product) => {
        let cart = JSON.parse(localStorage.getItem('avm_cart')) || [];
        const existing = cart.find(p => p.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        localStorage.setItem('avm_cart', JSON.stringify(cart));
        alert(`${product.name} added to cart!`);
        localStorage.setItem('avm_cart', JSON.stringify(cart));
        alert(`${product.name} added to cart!`);
    },
    update: (id, quantity) => {
        let cart = JSON.parse(localStorage.getItem('avm_cart')) || [];
        const item = cart.find(p => p.id === id);
        if (item) {
            item.quantity = parseInt(quantity);
            if (item.quantity <= 0) {
                cart = cart.filter(p => p.id !== id);
            }
            localStorage.setItem('avm_cart', JSON.stringify(cart));
        }
    },
    remove: (id) => {
        let cart = JSON.parse(localStorage.getItem('avm_cart')) || [];
        cart = cart.filter(p => p.id !== id);
        localStorage.setItem('avm_cart', JSON.stringify(cart));
    },
    get: () => {
        return JSON.parse(localStorage.getItem('avm_cart')) || [];
    },
    clear: () => {
        localStorage.removeItem('avm_cart');
    }
};

// API Helper
const API = {
    get: async (url) => {
        const res = await fetch(url);
        return res.json();
    },
    post: async (url, data) => {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return res.json();
    },
    put: async (url, data) => {
        const res = await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return res.json();
    },
    delete: async (url) => {
        const res = await fetch(url, {
            method: 'DELETE'
        });
        return res.json();
    }
};

// Render Functions (used by specific pages)
const App = {
    loadProducts: async () => {
        const container = document.getElementById('product-list');
        if (!container) return;

        // Default fallback if server not running for demo
        let products = [];
        try {
            products = await API.get('/api/products');
        } catch (e) {
            console.warn("API fail, using fallback");
            // Fallback for visual demo if backend is offline
            products = [
                { id: 1, name: "Raw Bricks", price: 10.00, image: "images/raw-brick.jpg" },
                { id: 2, name: "Burnt Bricks", price: 12.00, image: "images/burnt-brick.jpg" },
                { id: 3, name: "Chamber Bricks", price: 15.00, image: "images/chamber-brick.jpg" },
                { id: 4, name: "Stripe Bricks", price: 18.00, image: "images/stripe-brick.jpg" }
            ];
        }

        container.innerHTML = products.map(p => {
            const price = parseFloat(p.price) || 0;
            return `
      <div class="card">
        <img src="${p.image}" alt="${p.name}">
        <div class="card-body">
          <h3 class="card-title">${p.name}</h3>
          <div class="card-price">₹${price.toFixed(2)}</div>
          <button class="btn" onclick="Cart.add({id: ${p.id}, name: '${p.name}', price: ${price}})">Add to Cart</button>
        </div>
      </div>
    `}).join('');
    },
    checkLogin: async () => {
        try {
            const res = await API.get('/api/me');
            if (res.user) {
                const emailDisplay = document.getElementById('user-email');
                if (emailDisplay) emailDisplay.innerText = res.user.email;
            }
        } catch (e) {
            // Not logged in, ignore
        }
    }
};
