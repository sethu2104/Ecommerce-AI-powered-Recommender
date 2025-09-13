import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
    const [products, setProducts] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const API_URL = 'http://localhost:3001';

    // Fetch all products on component mount
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await axios.get(`${API_URL}/api/products`);
                setProducts(response.data);
            } catch (err) {
                setError('Failed to fetch products.');
                console.error(err);
            }
        };
        fetchProducts();
    }, []);

    // Fetch recommendations when a product is clicked
    const fetchRecommendations = async (productId) => {
        setLoading(true);
        setRecommendations([]);
        setError('');
        try {
            const response = await axios.get(`${API_URL}/api/recommendations/${productId}`);
            setRecommendations(response.data);
        } catch (err) {
            setError('Failed to fetch recommendations.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container">
            <header className="app-header">
                <h1>Smart E-commerce</h1>
                <p>Click on a product to see recommendations</p>
            </header>
            <main className="main-content">
                <div className="products-list-container">
                    <h2>All Products</h2>
                    <div className="products-grid">
                        {products.length > 0 ? (
                            products.map(product => (
                                <div key={product.id} className="product-card" onClick={() => fetchRecommendations(product.id)}>
                                    <h3>{product.name}</h3>
                                    <p>{product.description}</p>
                                </div>
                            ))
                        ) : (
                            <p>No products found.</p>
                        )}
                    </div>
                </div>

                <div className="recommendations-container">
                    <h2>Recommended for You</h2>
                    {loading ? (
                        <p>Loading recommendations...</p>
                    ) : error ? (
                        <p className="error-message">{error}</p>
                    ) : recommendations.length > 0 ? (
                        <div className="recommendations-list">
                            {recommendations.map(rec => (
                                <div key={rec.id} className="recommended-item">
                                    <h4>{rec.name}</h4>
                                    <p>{rec.description}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p>Click on a product to get recommendations.</p>
                    )}
                </div>
            </main>
        </div>
    );
}

export default App;