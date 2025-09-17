import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report
import os

# Load URL dataset - expects columns: 'url', 'label' (1=phishing, 0=legit)
df = pd.read_csv('data/urls.csv')

# Drop rows where 'url' or 'label' are missing
df = df.dropna(subset=['url', 'label'])

urls = df['url'].astype(str)
labels = df['label'].astype(int)

# Convert URL text into numerical features using TF-IDF
vec = TfidfVectorizer(max_features=20000, ngram_range=(1, 2))
X = vec.fit_transform(urls)

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(X, labels, test_size=0.2, random_state=42)

# Train the Naive Bayes classifier
clf = MultinomialNB()
clf.fit(X_train, y_train)

# Evaluate the model
pred = clf.predict(X_test)
print(classification_report(y_test, pred))

# Save the trained model and vectorizer
os.makedirs('models', exist_ok=True)
joblib.dump({'model': clf, 'vectorizer': vec}, 'models/url_model.joblib')

print('Saved models/url_model.joblib')
