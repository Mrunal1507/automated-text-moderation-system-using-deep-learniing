# step1_preprocessing.py
import os
import re
import unicodedata

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.utils.class_weight import compute_class_weight

# ------ CONFIG ------
INPUT_CSV = "English Dataset.csv"   # update if your filename differs
RANDOM_STATE = 42
TEST_SIZE = 0.10      # 10% test
VAL_SIZE = 0.10       # 10% validation (of original) -> we split train further
OUT_DIR = "processed_data"
# --------------------

def basic_clean(text):
    """Conservative cleaning:
       - unicode normalize
       - replace URLs -> <URL>
       - replace mentions -> <USER>
       - collapse repeated whitespace
       - remove zero-width/control chars
    """
    if not isinstance(text, str):
        return ""
    # 1. normalize unicode
    text = unicodedata.normalize("NFC", text)

    # 2. remove zero-width characters (common in messy text)
    text = re.sub(r'[\u200B-\u200F\uFEFF]', '', text)

    # 3. replace URLs (http, https, www) with token
    text = re.sub(r'(https?://\S+|www\.\S+)', ' <URL> ', text)

    # 4. replace mentions (@username) with token
    text = re.sub(r'@\w+', ' <USER> ', text)

    # 5. optional: replace emails/phone numbers (simple heuristics)
    text = re.sub(r'\S+@\S+\.\S+', ' <EMAIL> ', text)
    text = re.sub(r'\b\d{6,}\b', ' <NUM> ', text)  # long number sequences

    # 6. collapse repeated whitespace and strip
    text = re.sub(r'\s+', ' ', text).strip()

    return text

def load_and_clean(path):
    print("Loading:", path)
    df = pd.read_csv(path)
    print("Initial shape:", df.shape)

    # Clean tweets
    df['tweet_clean'] = df['tweet'].apply(basic_clean)

    # Optional: drop rows with empty cleaned tweet (if any)
    empty_count = (df['tweet_clean'].str.strip() == '').sum()
    print("Empty after cleaning:", empty_count)
    if empty_count > 0:
        print("Dropping empty cleaned tweets...")
        df = df[df['tweet_clean'].str.strip() != ''].reset_index(drop=True)

    return df

def stratified_splits(df):
    # first split off test set (stratified)
    train_val, test = train_test_split(
        df, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=df['class']
    )
    # now split train_val into train and val (stratified on class)
    # val size as fraction of original -> compute relative fraction
    val_fraction_of_trainval = VAL_SIZE / (1 - TEST_SIZE)
    train, val = train_test_split(
        train_val,
        test_size=val_fraction_of_trainval,
        random_state=RANDOM_STATE,
        stratify=train_val['class']
    )
    # reset indices
    train, val, test = train.reset_index(drop=True), val.reset_index(drop=True), test.reset_index(drop=True)
    return train, val, test

def compute_weights(y):
    """Return dict mapping class -> weight. Ensures numpy array input for sklearn."""
    # ensure y is numeric (int) series
    y_int = y.astype(int)
    classes = np.array(sorted(y_int.unique()), dtype=int)   # numpy array required by compute_class_weight
    weights = compute_class_weight(class_weight='balanced', classes=classes, y=y_int)
    weight_map = {int(cls): float(w) for cls, w in zip(classes, weights)}
    return weight_map

def save_splits(train, val, test, out_dir=OUT_DIR):
    os.makedirs(out_dir, exist_ok=True)
    # Save with both original and cleaned tweet so you can inspect originals later
    train[['tweet', 'tweet_clean','class']].to_csv(os.path.join(out_dir, "train.csv"), index=False)
    val[['tweet', 'tweet_clean','class']].to_csv(os.path.join(out_dir, "val.csv"), index=False)
    test[['tweet', 'tweet_clean','class']].to_csv(os.path.join(out_dir, "test.csv"), index=False)
    print("Saved train/val/test to", os.path.abspath(out_dir))

def main():
    df = load_and_clean(INPUT_CSV)

    print("\nClass distribution (original):")
    print(df['class'].value_counts(normalize=False))
    print(df['class'].value_counts(normalize=True))

    print("\nCreating stratified splits...")
    train, val, test = stratified_splits(df)
    print("Train:", train.shape, "Val:", val.shape, "Test:", test.shape)

    print("\nClass distribution in train (counts):")
    print(train['class'].value_counts())
    print("\nClass distribution in val (counts):")
    print(val['class'].value_counts())
    print("\nClass distribution in test (counts):")
    print(test['class'].value_counts())

    # compute class weights from the training set only
    cw = compute_weights(train['class'])
    print("\nClass weights (for training loss):")
    print(cw)
    # Example: PyTorch expects weight tensor in order of class indices [0,1,2]
    ordered_weights = [cw.get(i, 1.0) for i in sorted(cw.keys())]
    print("Ordered weights:", ordered_weights)

    # Save CSVs
    save_splits(train, val, test, out_dir=OUT_DIR)

if __name__ == "__main__":
    main()
