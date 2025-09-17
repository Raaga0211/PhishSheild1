from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os

app = Flask(__name__)
CORS(app)

# Load models (pipelines)
url_model = joblib.load("models/url_model.joblib")
email_model = joblib.load("models/email_model.joblib")

@app.route('/predict_url', methods=['POST'])
def predict_url():
    data = request.json or {}
    url = data.get('url', '')
    if not url:
        return jsonify({'error': 'no url provided'}), 400

    prediction = url_model.predict([url])[0]
    proba = url_model.predict_proba([url])[0].max()

    return jsonify({
        'prediction': 'phishing' if prediction == 1 else 'safe',
        'score': round(float(proba), 2)
    })

@app.route('/predict_email', methods=['POST'])
def predict_email():
    data = request.json or {}
    subject = data.get('subject', '')
    body = data.get('body', '')
    if not body:
        return jsonify({'error': 'no email body provided'}), 400

    text = subject + " " + body
    prediction = email_model.predict([text])[0]
    proba = email_model.predict_proba([text])[0].max()

    return jsonify({
        'prediction': 'phishing' if prediction == 1 else 'safe',
        'score': round(float(proba), 2)
    })

if __name__ == '__main__':
    app.run(port=5000, debug=True)
