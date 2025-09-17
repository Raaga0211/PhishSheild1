from flask import Flask, request, jsonify
import joblib
from flask_cors import CORS 
import validators
import tldextract

app = Flask(__name__)

models_url = joblib.load('models/url_model.joblib')
url_model = models_url['model']
url_vec = models_url['vectorizer']

models_email = joblib.load('models/email_model.joblib')
email_model = models_email['model']
email_vec = models_email['vectorizer']

@app.route('/predict_url', methods=['POST'])
def predict_url():
    data = request.json or {}
    url = data.get('url','')
    if not url:
        return jsonify({'error':'no url provided'}), 400

    features_text = [url]
    X = url_vec.transform(features_text)
    pred = int(url_model.predict(X)[0])
    proba = None
    try:
        proba = float(max(url_model.predict_proba(X)[0]))
    except Exception:
        proba = None

    explanation = []
    if len(url) > 75:
        explanation.append('long_url')
    if '@' in url:
        explanation.append('has_at_symbol')
    try:
        reg = tldextract.extract(url).registered_domain
        if reg == '':
            explanation.append('invalid_domain')
    except Exception:
        explanation.append('invalid_domain')

    return jsonify({'prediction': 'phishing' if pred==1 else 'safe', 'score': proba, 'explanation': explanation})

@app.route('/predict_email', methods=['POST'])
def predict_email():
    data = request.json or {}
    subject = data.get('subject','')
    body = data.get('body','')
    if not body:
        return jsonify({'error':'no email body provided'}), 400

    text = (subject + ' ' + body)
    X = email_vec.transform([text])
    pred = int(email_model.predict(X)[0])
    proba = None
    try:
        proba = float(max(email_model.predict_proba(X)[0]))
    except Exception:
        proba = None

    sus_words = []
    words_to_check = ['verify','password','bank','account','login','click','urgent','update']
    for w in words_to_check:
        if w in body.lower() or w in subject.lower():
            sus_words.append(w)

    return jsonify({'prediction': 'phishing' if pred==1 else 'safe', 'score': proba, 'suspicious_words': sus_words})

if __name__ == '__main__':
    app.run(port=5000, debug=True)
