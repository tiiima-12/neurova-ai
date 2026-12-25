
from flask import Flask, request, jsonify, send_from_directory, abort, Response
from flask_limiter import Limiter
from pathlib import Path
import requests
import os

BASE_DIR = Path(__file__).resolve().parent

app = Flask(__name__, static_folder=None)

app.config["MAX_CONTENT_LENGTH"] = 100000

MODEL = "gemini-3.5-flash-lite"

limiter = Limiter(
    key_func=lambda: "neurova-public",
    app=app,
    storage_uri="memory://"
)


def serve_page(filename):

    path = BASE_DIR / filename

    if not path.is_file():
        abort(404)

    html = path.read_text(encoding="utf-8")

    html = html.replace(
        "Llama 3.2",
        "Gemini 3.5 Flash-Lite"
    )

    html = html.replace(
        "Local AI",
        "Cloud AI"
    )

    if filename in ["assistant.html", "lab.html"]:

        html = html.replace(
            '<main class="main-content">',
            '<main class="main-content">'
            '<p style="color:#a78bfa;margin-bottom:15px;">'
            'Public AI demo. Do not enter private or sensitive information.'
            '</p>',
            1
        )

    return Response(html, mimetype="text/html")


@app.route("/")
def home():

    return serve_page("index.html")


@app.route("/<filename>")
def files(filename):

    pages = [
        "index.html",
        "assistant.html",
        "lab.html"
    ]

    assets = [
        "style.css",
        "script.js",
        "assistant.js"
    ]

    if filename in pages:
        return serve_page(filename)

    if filename in assets:
        return send_from_directory(BASE_DIR, filename)

    abort(404)


@app.route("/api/chat", methods=["POST"])
@limiter.limit("5 per minute; 30 per day")
def chat():

    api_key = os.environ.get("GEMINI_API_KEY")

    if not api_key:

        return jsonify({
            "error": "AI service is not configured."
        }), 503

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request."}), 400

    messages = data.get("messages")

    if not isinstance(messages, list) or not messages:

        messages = [{
            "role": "user",
            "content": data.get("message", "")
        }]

    contents = []

    for item in messages[-8:]:

        if not isinstance(item, dict):
            return jsonify({"error": "Invalid message."}), 400

        role = item.get("role")
        text = item.get("content")

        if role not in ["user", "assistant"]:
            return jsonify({"error": "Invalid role."}), 400

        if not isinstance(text, str):
            return jsonify({"error": "Invalid message."}), 400

        text = text.strip()[:3000]

        if not text:
            continue

        gemini_role = "user" if role == "user" else "model"

        contents.append({
            "role": gemini_role,
            "parts": [{"text": text}]
        })

    if not contents or contents[-1]["role"] != "user":

        return jsonify({
            "error": "Please enter a message."
        }), 400

    url = (
        "https://generativelanguage.googleapis.com"
        f"/v1beta/models/{MODEL}:generateContent"
    )

    try:

        response = requests.post(

            url,

            headers={
                "x-goog-api-key": api_key,
                "Content-Type": "application/json"
            },

            json={

                "systemInstruction": {
                    "parts": [{
                        "text": (
                            "You are NEUROVA AI, a helpful "
                            "and professional AI assistant. "
                            "Be accurate, clear and concise."
                        )
                    }]
                },

                "contents": contents,

                "generationConfig": {
                    "maxOutputTokens": 1024
                }
            },

            timeout=60
        )

        if response.status_code == 429:

            return jsonify({
                "error": "AI usage limit reached. Try again later."
            }), 429

        response.raise_for_status()

        result = response.json()

        parts = result["candidates"][0]["content"]["parts"]

        reply = "\n".join(
            part.get("text", "")
            for part in parts
            if not part.get("thought")
        ).strip()

        if not reply:

            return jsonify({
                "error": "The model did not return a response."
            }), 502

        return jsonify({
            "reply": reply
        })

    except (requests.RequestException, ValueError, KeyError, IndexError, TypeError):

        return jsonify({
            "error": "AI service unavailable. Please try again later."
        }), 502


@app.route("/api/reset", methods=["POST"])
def reset():

    return jsonify({"success": True})


@app.errorhandler(429)
def rate_limit(error):

    return jsonify({
        "error": "Public demo usage limit reached."
    }), 429
