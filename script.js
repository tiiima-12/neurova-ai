
// PERFORMANCE DATA

const weeklyData = [85, 89, 87, 93, 91, 96, 97.4];

const monthlyData = [
    81, 83, 82, 85, 84, 86, 87, 85, 88, 89,
    87, 90, 89, 91, 90, 92, 91, 93, 92, 94,
    93, 91, 94, 95, 94, 96, 95, 97, 96, 97.4
];


// INTERACTIVE PERFORMANCE CHART

function drawChart() {

    const canvas = document.getElementById("performanceChart");
    const ctx = canvas.getContext("2d");

    const width = canvas.clientWidth;
    const height = 300;
    const ratio = window.devicePixelRatio || 1;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    ctx.scale(ratio, ratio);

    const period = document.getElementById("chartPeriod").value;

    const data = period === "30" ? monthlyData : weeklyData;

    const labels = period === "30"
        ? data.map((value, index) => index + 1)
        : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    const colors = getComputedStyle(document.body);

    const border = colors.getPropertyValue("--border").trim();
    const muted = colors.getPropertyValue("--muted").trim();

    const left = 45;
    const right = 20;
    const top = 20;
    const bottom = 40;

    const chartWidth = width - left - right;
    const chartHeight = height - top - bottom;

    ctx.clearRect(0, 0, width, height);

    // Grid lines

    ctx.font = "12px Segoe UI";
    ctx.textAlign = "right";

    for (let value = 80; value <= 100; value += 5) {

        const y = top + ((100 - value) / 20) * chartHeight;

        ctx.strokeStyle = border;
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(width - right, y);
        ctx.stroke();

        ctx.fillStyle = muted;
        ctx.fillText(value + "%", left - 8, y + 4);

    }

    const points = data.map((value, index) => ({

        x: left + index * chartWidth / (data.length - 1),

        y: top + ((100 - value) / 20) * chartHeight

    }));

    // Gradient below the line

    const gradient = ctx.createLinearGradient(0, top, 0, height);

    gradient.addColorStop(0, "rgba(139,92,246,0.40)");
    gradient.addColorStop(1, "rgba(139,92,246,0.01)");

    ctx.beginPath();

    points.forEach((point, index) => {

        if (index === 0) {
            ctx.moveTo(point.x, point.y);
        } else {
            ctx.lineTo(point.x, point.y);
        }

    });

    ctx.lineTo(points[points.length - 1].x, height - bottom);
    ctx.lineTo(points[0].x, height - bottom);
    ctx.closePath();

    ctx.fillStyle = gradient;
    ctx.fill();

    // Performance line

    ctx.beginPath();

    points.forEach((point, index) => {

        if (index === 0) {
            ctx.moveTo(point.x, point.y);
        } else {
            ctx.lineTo(point.x, point.y);
        }

    });

    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Data points

    points.forEach(point => {

        ctx.beginPath();
        ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#22d3ee";
        ctx.fill();

    });

    // Date labels

    ctx.textAlign = "center";
    ctx.fillStyle = muted;

    labels.forEach((label, index) => {

        if (period === "7" || index % 5 === 0 || index === 29) {

            ctx.fillText(label, points[index].x, height - 15);

        }

    });

}

document.getElementById("chartPeriod")
    .addEventListener("change", drawChart);

window.addEventListener("resize", drawChart);


// DARK AND LIGHT MODE

const themeButton = document.getElementById("themeButton");

themeButton.addEventListener("click", function() {

    document.body.classList.toggle("light-mode");

    const isLight = document.body.classList.contains("light-mode");

    themeButton.textContent = isLight ? "Dark Mode" : "Light Mode";

    drawChart();

});


// SEARCH AI MODELS

document.getElementById("searchInput")
    .addEventListener("input", function() {

        const search = this.value.toLowerCase().trim();

        const rows = document.querySelectorAll("#modelTable tbody tr");

        rows.forEach(row => {

            const match = row.textContent
                .toLowerCase().includes(search);

            row.style.display = match ? "" : "none";

        });

    });


// NAVIGATION

const navigationLinks = document.querySelectorAll(".navigation a");

navigationLinks.forEach(link => {

    link.addEventListener("click", function() {

        navigationLinks.forEach(item => {

            item.classList.remove("active");

        });

        this.classList.add("active");

    });

});


// AI RESPONSE EVALUATION

let selectedResponse = "";

const evaluateButtons = document.querySelectorAll(".evaluate-button");

evaluateButtons.forEach(button => {

    button.addEventListener("click", function() {

        selectedResponse = this.dataset.response;

        evaluateButtons.forEach(item => {

            item.classList.remove("selected");

            item.closest(".response-card")
                .classList.remove("selected");

            item.setAttribute("aria-pressed", "false");

        });

        this.classList.add("selected");

        this.closest(".response-card")
            .classList.add("selected");

        this.setAttribute("aria-pressed", "true");

        document.getElementById("evaluationMessage").textContent =
            "Response " + selectedResponse + " selected.";

    });

});

document.getElementById("submitEvaluation")
    .addEventListener("click", function() {

        const notes = document.getElementById("evaluationNotes")
            .value.trim();

        const message = document.getElementById("evaluationMessage");

        if (!selectedResponse) {

            message.textContent = "Please select a response first.";

            return;

        }

        if (!notes) {

            message.textContent = "Please enter your evaluation notes.";

            return;

        }

        const evaluation = {

            response: selectedResponse,
            notes: notes,
            date: new Date().toISOString()

        };

        try {

            let savedEvaluations = JSON.parse(
                localStorage.getItem("neurovaEvaluations") || "[]"
            );

            if (!Array.isArray(savedEvaluations)) {
                savedEvaluations = [];
            }

            savedEvaluations.push(evaluation);

            localStorage.setItem(
                "neurovaEvaluations",
                JSON.stringify(savedEvaluations)
            );

            message.textContent =
                "Evaluation successfully saved to your browser.";

            document.getElementById("evaluationNotes").value = "";

        } catch {

            message.textContent =
                "Unable to save. Please check your browser storage.";

        }

    });


// DOWNLOAD CSV REPORT

document.getElementById("downloadReport")
    .addEventListener("click", function() {

        const rows = document.querySelectorAll("#modelTable tr");

        const csv = Array.from(rows).map(row => {

            const cells = row.querySelectorAll("th, td");

            return Array.from(cells).map(cell => {

                return '"' + cell.textContent.trim()
                    .replace(/"/g, '""') + '"';

            }).join(",");

        }).join("\n");

        const blob = new Blob([csv], {

            type: "text/csv;charset=utf-8;"

        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = "neurova-performance-report.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(function() {
            URL.revokeObjectURL(url);
        }, 1000);

    });


// INITIALIZE DASHBOARD

themeButton.textContent = "Light Mode";

drawChart();
// EVALUATION HISTORY

function getEvaluations() {

    try {

        const data = JSON.parse(
            localStorage.getItem("neurovaEvaluations") || "[]"
        );

        return Array.isArray(data) ? data : [];

    } catch {

        return [];

    }

}

function displayHistory() {

    const history = getEvaluations();

    const container = document.getElementById("evaluationHistory");

    container.innerHTML = "";

    document.getElementById("historyCount").textContent =
        history.length + " Evaluations";

    if (history.length === 0) {

        container.textContent = "No evaluations submitted yet.";

        return;

    }

    history.forEach((item, index) => {

        const card = document.createElement("div");

        card.className = "history-card";

        const title = document.createElement("h3");

        title.textContent = "Preferred Response: " + item.response;

        const notes = document.createElement("p");

        notes.textContent = item.notes;

        const date = document.createElement("p");

        date.className = "history-date";

        date.textContent = new Date(item.date).toLocaleString();

        const remove = document.createElement("button");

        remove.className = "delete-evaluation";

        remove.textContent = "Delete Evaluation";

        remove.onclick = function() {

            const currentHistory = getEvaluations();

            currentHistory.splice(index, 1);

            localStorage.setItem(
                "neurovaEvaluations",
                JSON.stringify(currentHistory)
            );

            displayHistory();

        };

        card.append(title, notes, date, remove);

        container.appendChild(card);

    });

}

document.getElementById("submitEvaluation")
    .addEventListener("click", displayHistory);


document.getElementById("exportEvaluations")
    .addEventListener("click", function() {

        const history = getEvaluations();

        const blob = new Blob(
            [JSON.stringify(history, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = "neurova-evaluations.json";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

    });

displayHistory();


document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("userInput");
    const send = document.getElementById("sendButton");
    const chat = document.getElementById("chatMessages");

    if (!input || !send || !chat) return;

    function addMessage(message, type) {
        const div = document.createElement("div");
        div.className = type + "-message";
        div.textContent = message;
        chat.appendChild(div);
        chat.scrollTop = chat.scrollHeight;
    }

    function sendMessage() {
        const message = input.value.trim();

        if (!message) return;

        addMessage(message, "user");
        input.value = "";

        setTimeout(() => {
            let reply = "Neurova is currently in demo mode. How can I assist you?";

            if (message.toLowerCase().includes("hello")) {
                reply = "Hello! Welcome to Neurova AI.";
            } else if (message.toLowerCase().includes("testing")) {
                reply = "Software testing identifies bugs and improves software quality.";
            } else if (message.toLowerCase().includes("python")) {
                reply = "Python is a programming language widely used in AI, automation and software development.";
            }

            addMessage(reply, "ai");
        }, 700);
    }

    send.addEventListener("click", sendMessage);

    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") sendMessage();
    });
});
