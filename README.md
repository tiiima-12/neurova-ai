
# NEUROVA AI

> Evaluate. Analyze. Improve.

## Project Overview

NEUROVA AI is a local-first, full-stack artificial intelligence
evaluation and analytics platform designed to explore AI response
quality, software testing, performance measurement, and human
evaluation workflows.

The application combines a local large language model, a Python
backend, and an interactive web interface to provide an integrated
workspace for AI experimentation and quality assurance.

## Project Objectives

- Understand how AI applications work across frontend and backend.
- Compare AI-generated responses using structured evaluation criteria.
- Identify factual errors and instruction-following issues.
- Measure AI request performance.
- Develop practical software testing and debugging skills.
- Create an accessible and responsive user experience.

## Core Features

### AI Intelligence Dashboard

- Conversation statistics
- AI assistant response counts
- Evaluation report tracking
- Average measured response time
- Response preference visualization
- Average quality scores
- Recent evaluation activity

### AI Assistant

- Local AI responses powered by Llama 3.2
- Interactive conversation interface
- Browser-based conversation history
- New conversation management
- Reopen and delete saved chats
- Copy AI-generated responses
- Export conversations as text files
- Response loading indicator

### AI Response Evaluation Lab

- Generate two responses from the local AI model
- Side-by-side response comparison
- Manual response entry
- Accuracy scoring
- Instruction-following assessment
- Clarity scoring
- Preferred-response selection
- Human-written evaluation notes
- End-to-end response time measurement

### Evaluation Reporting

- Save structured evaluations in browser storage
- Export evaluation reports in JSON format
- Delete previous reports
- Display evaluation statistics in the dashboard

## Technology Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Application structure |
| CSS3 | UI/UX and responsive design |
| JavaScript | Application interaction and data management |
| Python | Backend development |
| Flask | Local web server and API |
| Requests | Communication with Ollama |
| Ollama | Local AI model execution |
| Llama 3.2 | AI-generated responses |
| LocalStorage | Browser-based data persistence |

## System Architecture

    User Interface
          |
          v
    HTML / CSS / JavaScript
          |
          v
    Python Flask API
          |
          v
    Ollama Local Server
          |
          v
    Llama 3.2 Language Model

The frontend sends user prompts to the Flask API.
Flask communicates with Ollama and returns the generated
response to the application.

Conversation records and evaluation reports are saved
locally in the browser.

## Evaluation Criteria

The platform uses three human-assigned evaluation criteria:

### Accuracy

Measures whether the information provided is correct,
relevant and factually reliable.

### Instruction Following

Measures how successfully the response satisfies the
original prompt and its requirements.

### Clarity

Measures readability, organization and ease of understanding.

Each category uses a five-point rating scale:

1. Very Poor
2. Poor
3. Average
4. Good
5. Excellent

The reviewer selects a preferred response and provides
a written explanation.

## Example Evaluation

Example test prompt:

"Explain the difference between manual testing and automated
testing in three sentences."

Observed response times during one local test:

| Response | Request Time |
|----------|--------------|
| Response A | 7.04 seconds |
| Response B | 4.41 seconds |

This example demonstrates that the application can record
and compare individual request times.

These results are illustrative rather than a controlled
model performance benchmark. Hardware, model loading,
conversation context and prompt length can affect latency.

## Software Quality Assurance

The development process included manual testing and
troubleshooting of application features.

Testing activities include:

- Frontend and backend integration
- API response handling
- User input validation
- Conversation storage
- Navigation functionality
- Response generation
- Evaluation report persistence
- Dashboard data synchronization
- Error handling
- Responsive layout checks

## Installation

### Requirements

- Python
- Flask
- Requests
- Ollama
- Llama 3.2 model
- Modern web browser

### Step 1: Install Python Dependencies

    py -m pip install flask requests

### Step 2: Download the Local AI Model

    ollama pull llama3.2:1b

### Step 3: Start Ollama

Ensure Ollama is running in the background.

### Step 4: Start the Application

Open a terminal inside the project folder:

    py -m flask --app app run --port 5001

### Step 5: Access the Application

Open the following URL in your browser:

    http://127.0.0.1:5001/index.html

## Project Structure

    neurova-ai/
    |
    |-- index.html
    |-- assistant.html
    |-- assistant.js
    |-- lab.html
    |-- script.js
    |-- style.css
    |-- app.py
    |-- README.md

## User Interface Design

NEUROVA features a dark-mode visual identity with purple
accents, structured dashboard cards, accessible navigation,
and responsive layouts.

The design focuses on readability, visual consistency,
information hierarchy and usability.

## Data Storage and Privacy

The application uses browser LocalStorage to save
conversation history and evaluation reports.

AI generation runs through a locally installed Ollama model.
Saved browser data is not encrypted or synchronized.

Users should avoid entering confidential information,
personal credentials or sensitive assessment materials.

## Current Limitations

- A local Ollama installation is required.
- Both generated evaluation responses use the same AI model.
- AI-generated responses may contain factual errors.
- Evaluation ratings are assigned manually.
- Browser data can be lost if site storage is cleared.
- Independent conversation context and mobile compatibility
  require further verification.
- The Flask development server is not intended for
  production deployment.

## Future Development

- Multiple AI model comparison
- Automated evaluation metrics
- Independent evaluation sessions
- Streaming AI responses
- Document analysis
- Database integration
- User authentication
- Advanced analytics and controlled benchmarking

## Development Approach

NEUROVA AI was developed as a personal learning and
portfolio project using AI-assisted programming,
hands-on implementation, debugging, UI/UX design,
and manual functionality testing.

The project demonstrates practical exploration of
artificial intelligence applications, full-stack
development and software quality assurance.

## Developer

Fatima Parvez

Personal Software Development, AI Evaluation
and Quality Assurance Portfolio
