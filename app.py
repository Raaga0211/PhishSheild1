from flask import Flask, request, jsonify
from flask_cors import CORS
import re
import urllib.parse

app = Flask(__name__)
CORS(app)  # Enable CORS for browser requests

# Simple phishing detection rules (replace with your actual ML model)
def is_suspicious_url(url):
    """Basic heuristic-based phishing detection"""
    try:
        parsed = urllib.parse.urlparse(url)
        domain = parsed.netloc.lower()
        path = parsed.path.lower()
        
        # Suspicious patterns
        suspicious_keywords = [
            'login', 'signin', 'account', 'verify', 'update', 'secure',
            'bank', 'paypal', 'amazon', 'microsoft', 'google', 'apple',
            'suspended', 'limited', 'urgent', 'immediate', 'click'
        ]
        
        suspicious_chars = ['-', '_']
        
        # Check for suspicious patterns
        score = 0
        
        # Multiple subdomains
        if domain.count('.') > 2:
            score += 1
            
        # Suspicious keywords in domain or path
        full_url = url.lower()
        for keyword in suspicious_keywords:
            if keyword in full_url:
                score += 1
                
        # Suspicious characters in domain
        for char in suspicious_chars:
            if char in domain:
                score += 0.5
                
        # Very long domain
        if len(domain) > 30:
            score += 1
            
        # IP address instead of domain
        if re.match(r'^\d+\.\d+\.\d+\.\d+', domain):
            score += 2
            
        # Shortened URLs
        short_domains = ['bit.ly', 'tinyurl.com', 'short.link', 't.co']
        if any(short in domain for short in short_domains):
            score += 1
            
        return score >= 2
        
    except Exception as e:
        print(f"Error analyzing URL {url}: {e}")
        return False

def is_suspicious_email(subject, body):
    """Basic heuristic-based email phishing detection"""
    text = (subject + " " + body).lower()
    
    phishing_keywords = [
        'urgent', 'immediate', 'suspend', 'verify', 'click here',
        'limited time', 'act now', 'congratulations', 'winner',
        'free money', 'nigerian prince', 'inheritance', 'lottery',
        'tax refund', 'irs', 'security alert', 'account locked'
    ]
    
    score = 0
    for keyword in phishing_keywords:
        if keyword in text:
            score += 1
            
    # Check for excessive urgency words
    urgency_words = ['urgent', 'immediate', 'asap', 'now', 'quickly']
    urgency_count = sum(1 for word in urgency_words if word in text)
    if urgency_count >= 2:
        score += 2
        
    return score >= 3

@app.route('/predict_url', methods=['POST'])
def predict_url():
    try:
        data = request.get_json()
        url = data.get('url', '')
        
        if not url:
            return jsonify({'error': 'No URL provided'}), 400
            
        # Analyze URL
        is_phishing = is_suspicious_url(url)
        
        response = {
            'url': url,
            'prediction': 'phishing' if is_phishing else 'legitimate',
            'confidence': 0.85 if is_phishing else 0.75
        }
        
        print(f"URL Analysis: {url} -> {response['prediction']}")
        return jsonify(response)
        
    except Exception as e:
        print(f"Error in predict_url: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/predict_email', methods=['POST'])
def predict_email():
    try:
        data = request.get_json()
        subject = data.get('subject', '')
        body = data.get('body', '')
        
        if not body:
            return jsonify({'error': 'No email body provided'}), 400
            
        # Analyze email
        is_phishing = is_suspicious_email(subject, body)
        
        response = {
            'subject': subject,
            'prediction': 'phishing' if is_phishing else 'legitimate',
            'confidence': 0.80 if is_phishing else 0.70
        }
        
        print(f"Email Analysis: {subject[:50]}... -> {response['prediction']}")
        return jsonify(response)
        
    except Exception as e:
        print(f"Error in predict_email: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'message': 'PhishShield ML Server is running',
        'endpoints': ['/predict_url', '/predict_email']
    })

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        'message': 'PhishShield ML Server',
        'version': '1.0',
        'endpoints': {
            'POST /predict_url': 'Analyze URL for phishing',
            'POST /predict_email': 'Analyze email for phishing',
            'GET /health': 'Health check'
        }
    })

if __name__ == '__main__':
    print("Starting PhishShield ML Server on http://localhost:5000")
    print("Available endpoints:")
    print("  POST /predict_url - URL phishing detection")
    print("  POST /predict_email - Email phishing detection")
    print("  GET /health - Health check")
    
    app.run(host='localhost', port=5000, debug=True)