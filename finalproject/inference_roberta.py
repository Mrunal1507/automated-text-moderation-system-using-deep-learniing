# inference_roberta.py
import torch
from transformers import RobertaTokenizer, RobertaForSequenceClassification

# === 1️⃣ Load the fine-tuned model and tokenizer ===
MODEL_PATH = "D:/finalproject_checkpoints/roberta_finetuned"  # saved model path
tokenizer = RobertaTokenizer.from_pretrained(MODEL_PATH)
model = RobertaForSequenceClassification.from_pretrained(MODEL_PATH)

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model.to(device)
model.eval()

print(f"✅ Model loaded on {device}")

# === 2️⃣ Define class labels ===
CLASS_LABELS = {
    0: "Hate Speech",
    1: "Toxic Comment",
    2: "Safe"
}

# === 3️⃣ Function to predict text ===
def predict(text):
    inputs = tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        padding=True,
        max_length=128
    ).to(device)

    with torch.no_grad():
        outputs = model(**inputs)
        probs = torch.nn.functional.softmax(outputs.logits, dim=-1)
        pred_class = torch.argmax(probs, dim=1).item()

    return pred_class, probs.cpu().numpy()

# === 4️⃣ Test the model ===
sample_texts = [
    "I love this product, it’s amazing!",
    "You Are Most fuck  in in our School.",
    "You are such an idiot, go away!",
]

for text in sample_texts:
    pred_class, probs = predict(text)
    label = CLASS_LABELS[pred_class]
    print(f"\n📝 Text: {text}")
    print(f"→ Predicted Class ID: {pred_class} ({label})")
    print(f"→ Probabilities: {probs}")
