import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report

# Load email CSV - expects columns like 'subject' (optional), 'body', 'label' (1=phish,0=legit)
df = pd.read_csv('data/emails.csv')
df = df.dropna(subset=['body','label'])
texts = (df.get('subject','').fillna('') + ' ' + df['body']).astype(str)
labels = df['label'].astype(int)

vec = TfidfVectorizer(max_features=20000, ngram_range=(1,2))
X = vec.fit_transform(texts)

X_train, X_test, y_train, y_test = train_test_split(X, labels, test_size=0.2, random_state=42)

clf = MultinomialNB()
clf.fit(X_train, y_train)

pred = clf.predict(X_test)
print(classification_report(y_test, pred))

joblib.dump({'model': clf, 'vectorizer': vec}, 'models/email_model.joblib')
print('Saved models/email_model.joblib')
