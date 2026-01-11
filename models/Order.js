const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    customer_name: {
        type: DataTypes.STRING
    },
    customer_email: {
        type: DataTypes.STRING
    },
    customer_phone: {
        type: DataTypes.STRING
    },
    items: {
        type: DataTypes.TEXT // JSON string
    },
    subtotal: {
        type: DataTypes.FLOAT
    },
    labor_cost: {
        type: DataTypes.FLOAT
    },
    final_total: {
        type: DataTypes.FLOAT
    },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    updatedAt: false
});

module.exports = Order;
