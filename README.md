# PhishShield - Quickstart

1. Place CSV datasets in `data/`:
   - `data/urls.csv` (columns: url,label)
   - `data/emails.csv` (columns: subject (opt), body, label)

2. Create virtualenv:
   python3 -m venv phishenv
   source phishenv/bin/activate

3. Install:
   pip install pandas scikit-learn flask joblib tldextract validators

4. Train:
   python train_url_model.py
   python train_email_model.py

5. Start server:
   python app.py

6. Load extension in Chrome:
   - chrome://extensions -> Developer mode -> Load unpacked -> select extension/ folder

Notes: This is a starter project. Models are basic. Improve features/data for better accuracy.
