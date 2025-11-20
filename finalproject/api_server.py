# api_server.py
import os
import traceback
from datetime import datetime
from dotenv import load_dotenv

from flask import Flask, request, jsonify
from flask_cors import CORS

import torch
from transformers import RobertaTokenizer, RobertaForSequenceClassification
from pymongo import MongoClient
from bson import ObjectId

# ---- Load .env ----
load_dotenv()  # expects .env in same folder or parent
MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/twitter-clone")
PORT = int(os.getenv("PORT", 5000))

# ---- Flask app ----
app = Flask(__name__)
CORS(app)

# ---- MongoDB connection ----
client = MongoClient(MONGO_URI)
db = client.get_database()  # will use DB name from URI or default
# Use explicit DB name if you prefer:
# db = client["twitter-clone"]
moderation_collection = db["moderation_logs"]
posts_collection = db["posts"]          # optional: if your app stores posts here
users_collection = db["users"]          # optional: for violation tracking

# ---- Load model once at startup ----
MODEL_PATH = os.getenv("MODEL_PATH", "D:/finalproject_checkpoints/roberta_finetuned")

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print("Using device:", device)

tokenizer = RobertaTokenizer.from_pretrained(MODEL_PATH)
model = RobertaForSequenceClassification.from_pretrained(MODEL_PATH)
model.to(device)
model.eval()

# ---- Labels (change if your model uses different mapping) ----
CLASS_LABELS = {0: "Hate Speech", 1: "Toxic Comment", 2: "Safe"}

# ---- Toxic words fallback list ----
TOXIC_WORD_LIST = [
    "bitch", "fuck", "shit", "damn", "idiot", "stupid", "hate", "kill", "die"
]

# ---- Helper functions ----
def predict(text):
    """
    Run tokenizer + model and return (pred_class (int), probs (numpy array))
    """
    inputs = tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        padding=True,
        max_length=128
    )
    # move to device
    for k, v in inputs.items():
        inputs[k] = v.to(device)
    with torch.no_grad():
        outputs = model(**inputs)
        probs = torch.nn.functional.softmax(outputs.logits, dim=-1)
        pred_class = int(torch.argmax(probs, dim=1).item())
    return pred_class, probs.cpu().numpy()[0]

def find_toxic_words(text):
    text_lower = (text or "").lower()
    found = []
    for w in TOXIC_WORD_LIST:
        if w in text_lower:
            found.append(w)
    return found

def safe_objectid(s):
    """Convert string id to ObjectId if valid, otherwise return None"""
    try:
        return ObjectId(s)
    except Exception:
        return None

# ---- Routes ----
@app.errorhandler(Exception)
def handle_all_errors(e):
    traceback.print_exc()
    return jsonify({"error": str(e), "type": type(e).__name__}), 500

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"ok": True, "time": datetime.utcnow().isoformat() + "Z"})

@app.route("/debug_load", methods=["GET"])
def debug_load():
    try:
        sample = "this is a test"
        pred_class, probs = predict(sample)
        return jsonify({
            "ok": True,
            "model_device": str(device),
            "pred_class": int(pred_class),
            "probs": [float(p) for p in probs]
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({"ok": False, "error": str(e)}), 500

@app.route("/moderate", methods=["POST"])
def moderate():
    """
    Expected JSON:
    {
        "text": "some post text",
        "userId": "<optional user id>",
        "postId": "<optional post id string>"
    }
    """
    data = request.get_json(force=True) or {}
    text = data.get("text", "") or ""
    user_id = data.get("userId")
    post_id = data.get("postId")

    # Guard: empty text
    if text.strip() == "":
        return jsonify({"error": "Empty text"}), 400

    # 1) Model prediction
    pred_class, probs = predict(text)
    label = CLASS_LABELS.get(pred_class, "Unknown")
    confidence = float(probs[pred_class])

    # 2) Toxic-word fallback detection (explicit words)
    toxic_words = find_toxic_words(text)

    # 3) Build moderation record
    record = {
        "text": text,
        "userId": user_id,
        "postId": post_id,
        "category": label,
        "pred_class": int(pred_class),
        "confidence": confidence,
        "probabilities": {
            "hate_speech": float(probs[0]) if len(probs) > 0 else None,
            "toxic_comment": float(probs[1]) if len(probs) > 1 else None,
            "safe": float(probs[2]) if len(probs) > 2 else None
        },
        "toxic_words": toxic_words,
        "status": "approved" if pred_class == 2 else "rejected",
        "moderated_at": datetime.utcnow()
    }

    # 4) Insert moderation record to DB
    insert_result = moderation_collection.insert_one(record)
    record["_id"] = str(insert_result.inserted_id)

    # 5) Optionally update the posts collection status (if postId provided)
    if post_id:
        oid = safe_objectid(post_id)
        try:
            update_payload = {
                "moderation_status": record["status"],
                "moderation_reason": label,
                "toxic_words": toxic_words,
                "moderation_confidence": confidence,
                "moderated_at": record["moderated_at"]
            }
            if oid:
                posts_collection.update_one({"_id": oid}, {"$set": update_payload})
            else:
                # If post id is not an ObjectId, try matching by string id
                posts_collection.update_one({"postId": post_id}, {"$set": update_payload})
        except Exception:
            # don't fail the request if updating posts fails; just log
            traceback.print_exc()

    # 6) Return structured response to frontend
    return jsonify({
        "status": record["status"],
        "category": label,
        "confidence": confidence,
        "toxic_words": toxic_words,
        "probabilities": record["probabilities"],
        "moderation_id": record["_id"]
    })

# ---- Run ----
if __name__ == "__main__":
    print("🚀 AI Moderation API starting...")
    print("Mongo URI:", MONGO_URI)
    app.run(host="localhost", port=PORT, debug=True)
