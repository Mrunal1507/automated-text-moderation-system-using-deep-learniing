import torch
from transformers import RobertaTokenizer, RobertaForSequenceClassification
import pandas as pd
import os

# -------------------------------
# CONFIGURATION
# -------------------------------
MODEL_DIR = "D:/finalproject_checkpoints/roberta_finetuned"
INPUT_FILE = "English Dataset.csv"
OUTPUT_FILE = "predicted_tweets.csv"
TEXT_COLUMN = "tweet"   # ✅ Updated column name

# -------------------------------
# LOAD MODEL AND TOKENIZER
# -------------------------------
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"✅ Model will run on: {device}")

tokenizer = RobertaTokenizer.from_pretrained(MODEL_DIR)
model = RobertaForSequenceClassification.from_pretrained(MODEL_DIR)
model.to(device)
model.eval()
print("✅ Model loaded successfully!\n")

# -------------------------------
# LOAD DATA
# -------------------------------
if not os.path.exists(INPUT_FILE):
    raise FileNotFoundError(f"❌ Input file not found: {INPUT_FILE}")

df = pd.read_csv(INPUT_FILE)

if TEXT_COLUMN not in df.columns:
    raise ValueError(f"❌ Column '{TEXT_COLUMN}' not found in {INPUT_FILE}. Available columns: {df.columns.tolist()}")

texts = df[TEXT_COLUMN].astype(str).tolist()
print(f"📄 Loaded {len(texts)} texts for prediction...\n")

# -------------------------------
# PREDICT FUNCTION
# -------------------------------
def predict_batch(text_list, batch_size=16):
    all_preds, all_probs = [], []

    for i in range(0, len(text_list), batch_size):
        batch = text_list[i:i + batch_size]
        encodings = tokenizer(batch, truncation=True, padding=True, max_length=128, return_tensors="pt").to(device)

        with torch.no_grad():
            outputs = model(**encodings)
            probs = torch.nn.functional.softmax(outputs.logits, dim=-1)
            preds = torch.argmax(probs, dim=1)

        all_preds.extend(preds.cpu().numpy())
        all_probs.extend(probs.cpu().numpy())

    return all_preds, all_probs

# -------------------------------
# RUN INFERENCE
# -------------------------------
pred_classes, pred_probs = predict_batch(texts)

# Map class IDs to readable labels
id2label = {
    0: "Hate Speech",
    1: "Toxic Comment",
    2: "Safe"
}

df["predicted_class_id"] = pred_classes
df["predicted_label"] = [id2label[i] for i in pred_classes]
df["probabilities"] = pred_probs

# -------------------------------
# SAVE OUTPUT
# -------------------------------
df.to_csv(OUTPUT_FILE, index=False)
print(f"✅ Predictions saved to {OUTPUT_FILE}")
print(df.head())
