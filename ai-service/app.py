import pandas as pd
from flask import Flask, request, jsonify
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import pickle

app = Flask(__name__)

# This is a sample function to generate and save a model.
# In a real-world application, you would train this offline.
def train_and_save_model():
    """Trains a simple content-based recommender and saves it."""
    products_data = {
        'id': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        'name': [
            'Laptop Pro', 'Wireless Headphones', 'Gaming Mouse', 'Mechanical Keyboard',
            '4K Monitor', 'External Hard Drive', 'Webcam', 'Microphone',
            'Smartphone', 'Smartwatch'
        ],
        'description': [
            'High-performance laptop for professional use.',
            'Noise-cancelling headphones for immersive audio.',
            'Ergonomic gaming mouse with high DPI.',
            'Tactile mechanical keyboard for typing and gaming.',
            'Stunning 4K resolution monitor for visuals.',
            'Fast and reliable external storage solution.',
            'High-definition webcam for video calls.',
            'Professional studio microphone for clear audio.',
            'Latest generation smartphone with advanced camera.',
            'Health and fitness tracking smartwatch.'
        ]
    }
    products_df = pd.DataFrame(products_data)
    
    # Create a TF-IDF vectorizer
    tfidf = TfidfVectorizer(stop_words='english')
    tfidf_matrix = tfidf.fit_transform(products_df['description'])
    
    # Compute the cosine similarity matrix
    cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)

    # Save the model components
    with open('model.pkl', 'wb') as f:
        pickle.dump({'products': products_df, 'cosine_sim': cosine_sim}, f)

# Train the model once at startup (or load from a pre-trained file)
try:
    with open('model.pkl', 'rb') as f:
        model = pickle.load(f)
        products_df = model['products']
        cosine_sim = model['cosine_sim']
except FileNotFoundError:
    print("Model not found. Training a new one...")
    train_and_save_model()
    with open('model.pkl', 'rb') as f:
        model = pickle.load(f)
        products_df = model['products']
        cosine_sim = model['cosine_sim']

@app.route('/recommend', methods=['POST'])
def recommend():
    """
    Receives a product ID and returns a list of recommended products.
    """
    data = request.json
    if 'product_id' not in data:
        return jsonify({'error': 'No product_id provided'}), 400

    product_id = data['product_id']

    # Get the index of the product that matches the ID
    try:
        idx = products_df[products_df['id'] == product_id].index[0]
    except IndexError:
        return jsonify({'error': 'Product not found'}), 404

    # Get the pairwise similarity scores of all products with that product
    sim_scores = list(enumerate(cosine_sim[idx]))

    # Sort the products based on the similarity scores
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)

    # Get the top 5 most similar products (excluding the product itself)
    sim_scores = sim_scores[1:6]

    # Get the product indices
    product_indices = [i[0] for i in sim_scores]

    # Return the recommended products
    recommended_products = products_df.iloc[product_indices][['id', 'name', 'description']].to_dict('records')
    
    return jsonify(recommended_products)

if __name__ == '__main__':
    app.run(port=5000, debug=True)