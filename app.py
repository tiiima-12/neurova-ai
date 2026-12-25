
from flask import Flask, request, jsonify, send_from_directory, abort
from pathlib import Path
import requests

BASE_DIR = Path(__file__).resolve().parent

app = Flask(__name__, static_folder=None)

conversation = [
    {
        "role": "system",
        "content": "You are Neurova AI, a helpful and professional AI assistant powered by Llama."
    }
]

@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")

@app.route("/<filename>")
def files(filename):
    allowed = [
        "index.html",
        "assistant.html",
        "lab.html",
        "style.css",
        "script.js",
        "assistant.js"
    ]

    if filename not in allowed:
        abort(404)

    return send_from_directory(BASE_DIR, filename)

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"reply": "Please enter a message."}), 400

    messages = conversation + [
        {"role": "user", "content": message}
    ]

    try:
        response = requests.post(
            "http://127.0.0.1:11434/api/chat",
            json={
                "model": "llama3.2:1b",
                "messages": messages,
                "stream": False
            },
            timeout=120
        )

        response.raise_for_status()

        reply = response.json()["message"]["content"]

        conversation.append({
            "role": "user",
            "content": message
        })

        conversation.append({
            "role": "assistant",
            "content": reply
        })

        return jsonify({"reply": reply})

    except Exception as error:
        print(error)
        return jsonify({
            "reply": "Unable to connect to Neurova AI."
        }), 502

@app.route("/api/reset", methods=["POST"])
def reset():
    del conversation[1:]
    return jsonify({"success": True})

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
