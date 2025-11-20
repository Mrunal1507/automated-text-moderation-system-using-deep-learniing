import torch
from transformers import RobertaForSequenceClassification

print("PyTorch version:", torch.__version__)
print("CUDA available:", torch.cuda.is_available())

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using device: {device}")

# Load model
model = RobertaForSequenceClassification.from_pretrained("roberta-base", num_labels=3)
model.to(device)

print("✅ Model loaded successfully on", device)
