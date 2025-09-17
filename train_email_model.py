import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline
import joblib
import os
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

# Load dataset - expects: subject, body, label (1=phishing, 0=legit)
df = pd.read_csv("data/emails.csv")

# Combine subject + body
X = df["subject"].fillna("") + " " + df["body"].fillna("")
y = df["label"]

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Build pipeline (vectorizer + classifier)
pipeline = make_pipeline(
    TfidfVectorizer(stop_words="english"),
    MultinomialNB()
)

# Train
pipeline.fit(X_train, y_train)

# Evaluate
pred = pipeline.predict(X_test)
print(classification_report(y_test, pred))

# Save pipeline
os.makedirs("models", exist_ok=True)
joblib.dump(pipeline, "models/email_model.joblib")

print("✅ Email model pipeline saved successfully!")
