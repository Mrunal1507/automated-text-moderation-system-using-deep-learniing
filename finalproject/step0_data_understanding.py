import pandas as pd

# Step 0.1 — Load the dataset
file_path = "English Dataset.csv"  # keep in same folder
df = pd.read_csv(file_path)

# Step 0.2 — Basic info
print("\n--- BASIC INFO ---")
print(df.info())
print("\nTotal rows and columns:", df.shape)

# Step 0.3 — Check for missing values
print("\n--- MISSING VALUES ---")
print(df.isna().sum())

# Step 0.4 — Show first few rows
print("\n--- SAMPLE ROWS ---")
print(df.head())

# Step 0.5 — Class distribution
print("\n--- CLASS DISTRIBUTION ---")
print(df['class'].value_counts())

# Step 0.6 — Check for duplicates
duplicates = df.duplicated().sum()
print("\n--- DUPLICATES ---")
print("Number of duplicate rows:", duplicates)

# Step 0.7 — Tweet length info
df['tweet_length'] = df['tweet'].apply(len)
print("\n--- TWEET LENGTH STATS ---")
print(df['tweet_length'].describe())
