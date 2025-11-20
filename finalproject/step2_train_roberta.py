import os
import numpy as np
import torch
from datasets import load_dataset
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification,
    TrainingArguments,
)
from sklearn.metrics import f1_score, precision_score, recall_score, accuracy_score
from transformers import Trainer

# -------- CONFIG --------
MODEL_NAME = "roberta-base"
MAX_LENGTH = 128
BATCH_SIZE = 8                # ✅ safer for 4GB GPU
NUM_EPOCHS = 3
LR = 2e-5
OUTPUT_DIR = "D:/finalproject_checkpoints/roberta_finetuned"
PROCESSED_DIR = "processed_data"
CLASS_WEIGHTS = [5.776515151515151, 0.43051031487513575, 1.9838887221054737]
# ------------------------

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f" Using device: {device}")

#  Load dataset
data_files = {
    "train": os.path.join(PROCESSED_DIR, "train.csv"),
    "validation": os.path.join(PROCESSED_DIR, "val.csv"),
    "test": os.path.join(PROCESSED_DIR, "test.csv"),
}
raw_datasets = load_dataset("csv", data_files=data_files)

#  Tokenizer
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME, use_fast=True)

def preprocess_function(examples):
    texts = examples["tweet_clean"]
    tokenized = tokenizer(texts, padding="max_length", truncation=True, max_length=MAX_LENGTH)
    tokenized["labels"] = examples["class"]
    return tokenized

remove_cols = [c for c in raw_datasets["train"].column_names if c in ("tweet", "tweet_clean", "class")]
tokenized_datasets = raw_datasets.map(preprocess_function, batched=True, remove_columns=remove_cols)

#  Model
num_labels = len(sorted(set(raw_datasets["train"]["class"])))
model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME, num_labels=num_labels)
model.to(device)

#  Metrics
def compute_metrics_from_preds(logits, labels):
    preds = np.argmax(logits, axis=-1)
    macro_f1 = f1_score(labels, preds, average="macro", zero_division=0)
    micro_f1 = f1_score(labels, preds, average="micro", zero_division=0)
    acc = accuracy_score(labels, preds)
    p_macro = precision_score(labels, preds, average="macro", zero_division=0)
    r_macro = recall_score(labels, preds, average="macro", zero_division=0)
    per_class_f1 = f1_score(labels, preds, average=None, zero_division=0)
    metrics = {
        "accuracy": float(acc),
        "macro_f1": float(macro_f1),
        "micro_f1": float(micro_f1),
        "precision_macro": float(p_macro),
        "recall_macro": float(r_macro),
    }
    for i, v in enumerate(per_class_f1):
        metrics[f"f1_class_{i}"] = float(v)
    return metrics

#  Weighted Trainer
class WeightedTrainer(Trainer):
    def __init__(self, *args, class_weights=None, **kwargs):
        super().__init__(*args, **kwargs)
        self._raw_class_weights = class_weights
        self.class_weights = None

    def _get_class_weights_tensor(self):
        if self.class_weights is None and self._raw_class_weights is not None:
            w = torch.tensor(self._raw_class_weights, dtype=torch.float)
            self.class_weights = w.to(device)
        return self.class_weights

    def compute_loss(self, model, inputs, return_outputs=False, **kwargs):
        labels = inputs.get("labels").to(device)
        outputs = model(**{k: v.to(device) for k, v in inputs.items() if k != "labels"})
        logits = outputs.get("logits")

        weights_tensor = self._get_class_weights_tensor()
        loss_fct = torch.nn.CrossEntropyLoss(weight=weights_tensor)

        # ✅ Mixed precision for GPU efficiency
        with torch.cuda.amp.autocast(enabled=torch.cuda.is_available()):
            loss = loss_fct(logits.view(-1, model.config.num_labels), labels.view(-1))

        return (loss, outputs) if return_outputs else loss


#  Training Arguments
training_args = TrainingArguments(
    output_dir="D:/finalproject_checkpoints/results",  # ✅ checkpoints on D drive
    eval_strategy="epoch",        # evaluate each epoch
    save_strategy="epoch",        # save each epoch
    learning_rate=LR,
    per_device_train_batch_size=BATCH_SIZE,
    per_device_eval_batch_size=BATCH_SIZE,
    num_train_epochs=NUM_EPOCHS,
    weight_decay=0.01,
    logging_dir="D:/finalproject_checkpoints/logs",   # ✅ logs on D drive
    logging_steps=100,
    report_to="none",             # disable wandb/hub logs
    fp16=torch.cuda.is_available()  # ✅ mixed precision if GPU
)

#  Trainer setup
trainer = WeightedTrainer(
    model=model,
    args=training_args,
    train_dataset=tokenized_datasets["train"],
    eval_dataset=tokenized_datasets["validation"],
    tokenizer=tokenizer,
    class_weights=CLASS_WEIGHTS,
)

# helper for test evaluation
def evaluate_and_print(ds_split):
    res = trainer.predict(ds_split)
    logits = res.predictions
    labels = res.label_ids
    metrics = compute_metrics_from_preds(logits, labels)
    print(metrics)
    return metrics

#  Train
print("Starting training on GPU...")
trainer.train()

print("Training complete. Running final evaluation...")
test_metrics = evaluate_and_print(tokenized_datasets["test"])
print("Test Metrics:", test_metrics)

#  Save final model
trainer.save_model(OUTPUT_DIR)
tokenizer.save_pretrained(OUTPUT_DIR)
print(f"✅ Model saved to {OUTPUT_DIR}")
