import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline
from sklearn.metrics import classification_report
import os

# Load URL dataset - expects columns: 'url', 'label' (1=phishing, 0=legit)
df = pd.read_csv('data/urls.csv')
df = df.dropna(subset=['url', 'label'])

urls = df['url'].astype(str)
labels = df['label'].astype(int)

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(urls, labels, test_size=0.2, random_state=42)

# Build pipeline (vectorizer + classifier)
pipeline = make_pipeline(
    TfidfVectorizer(max_features=20000, ngram_range=(1, 2)),
    MultinomialNB()
)

# Train
pipeline.fit(X_train, y_train)

# Evaluate
pred = pipeline.predict(X_test)
print(classification_report(y_test, pred))

# Save pipeline (no dicts, consistent with email model)
os.makedirs('models', exist_ok=True)
joblib.dump(pipeline, 'models/url_model.joblib')
print('✅ URL model pipeline saved successfully!')
