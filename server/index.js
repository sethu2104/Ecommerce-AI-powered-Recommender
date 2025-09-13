const express = require('express');
const mongoose = require('mongoose');
const axios = require('axios');
const cors = require('cors');
const Product = require('./models/Product');
require('dotenv').config();

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// // MongoDB connection
// mongoose.connect('mongodb://localhost:27017/ecommerce-db', {
//     useNewUrlParser: true,
//     useUnifiedTopology: true,
// });

mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

// Seed initial product data to the database
const seedProducts = async () => {
    const products = [
        { id: 1, name: 'Laptop Pro', description: 'High-performance laptop for professional use.', price: 1200 },
        { id: 2, name: 'Wireless Headphones', description: 'Noise-cancelling headphones for immersive audio.', price: 200 },
        { id: 3, name: 'Gaming Mouse', description: 'Ergonomic gaming mouse with high DPI.', price: 75 },
        { id: 4, name: 'Mechanical Keyboard', description: 'Tactile mechanical keyboard for typing and gaming.', price: 150 },
        { id: 5, name: '4K Monitor', description: 'Stunning 4K resolution monitor for visuals.', price: 500 },
        { id: 6, name: 'External Hard Drive', description: 'Fast and reliable external storage solution.', price: 100 },
        { id: 7, name: 'Webcam', description: 'High-definition webcam for video calls.', price: 60 },
        { id: 8, name: 'Microphone', description: 'Professional studio microphone for clear audio.', price: 250 },
        { id: 9, name: 'Smartphone', description: 'Latest generation smartphone with advanced camera.', price: 900 },
        { id: 10, name: 'Smartwatch', description: 'Health and fitness tracking smartwatch.', price: 300 },
    ];

    try {
        const existingProductsCount = await Product.countDocuments();
        if (existingProductsCount === 0) {
            await Product.insertMany(products);
            console.log('Database seeded with initial products.');
        } else {
            console.log('Database already contains products. Skipping seeding.');
        }
    } catch (err) {
        console.error('Error seeding the database:', err);
    }
};

mongoose.connection.on('connected', () => {
    console.log('Connected to MongoDB');
    seedProducts(); // Seed the database when connected
});

// API route to get all products
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// API route to get recommendations from the AI service
app.get('/api/recommendations/:productId', async (req, res) => {
    const { productId } = req.params;

    try {
        const response = await axios.post('http://localhost:5000/recommend', {
            product_id: parseInt(productId),
        });
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching recommendations:', error.message);
        res.status(500).json({ error: 'Failed to get recommendations' });
    }
});

app.listen(PORT, () => {
    console.log(`Node.js server running on http://localhost:${PORT}`);
});