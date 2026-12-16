
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const orderSchema = new mongoose.Schema({
    customer: {
        name: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
        address: { type: String, required: true }
    },
    items: [{
        productId: Number,
        name: String,
        price: Number,
        size: String,
        color: String,
        quantity: Number
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Order = mongoose.model("Order", orderSchema);

app.post("/api/orders", async (req, res) => {
    try {
        const { customer, items } = req.body;

        if (
            !customer ||
            !customer.name ||
            !customer.email ||
            !customer.phone ||
            !customer.address ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message: "Please complete all order details."
            });
        }

        const order = new Order({ customer, items });
        await order.save();

        res.status(201).json({
            message: "Order saved successfully",
            orderId: order._id
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Could not save order."
        });
    }
});

async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`YASSO STORE running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("MongoDB Connection Error:", error.message);
    }
}

startServer();
