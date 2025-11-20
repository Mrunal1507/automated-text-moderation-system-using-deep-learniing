import os
import pandas as pd
from collections import Counter

# ✅ Define your processed data folder (same one used in training)
PROCESSED_DIR = "processed_data"

# ✅ Load your training CSV
train_path = os.path.join(PROCESSED_DIR, "train.csv")
train_df = pd.read_csv(train_path)

# ✅ Print class balance
print("\nClass distribution:")
print(train_df['class'].value_counts())

# ✅ Print normalized percentages
print("\nClass distribution (percent):")
print(train_df['class'].value_counts(normalize=True) * 100)

# ✅ Optional: compute auto class weights (to use later)
label_counts = Counter(train_df['class'])
total = sum(label_counts.values())
num_classes = len(label_counts)
class_weights = [total / (num_classes * label_counts[i]) for i in range(num_classes)]

print("\nRecommended CLASS_WEIGHTS =", class_weights)
