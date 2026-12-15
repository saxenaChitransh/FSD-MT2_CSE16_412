
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log("MongoDB Error:", err));

// Home Route
app.get("/", (req, res) => {
    res.send("E-Commerce API is running");
});

// Module 1: Product Management
app.use("/api/products", require("./routes/productroute"));

// Module 2: Shopping Cart Management
app.use("/api/cart", require("./routes/cartroute"));

// Module 3: Order Management
app.use("/api/orders", require("./routes/orderroute"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
