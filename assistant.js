
document.addEventListener("DOMContentLoaded", () => {

    const input = document.getElementById("userInput");

    const chat = document.getElementById("chatBox")
        || document.getElementById("chatMessages");

    const send = document.getElementById("sendBtn")
        || document.getElementById("sendButton");

    const newChat = document.getElementById("newChat")
        || document.getElementById("newChatButton");

    const history = document.getElementById("chatHistory");

    const exportChat = document.getElementById("exportChat");

    let conversations = [];
    let activeId = null;
    let busy = false;

    if (!input || !chat || !send || !history) {
        console.error("Chat elements not found.");
        return;
    }

    // LOAD CHAT HISTORY
    try {

        conversations = JSON.parse(
            localStorage.getItem("neurovaConversations") || "[]"
        );

        if (!Array.isArray(conversations)) {
            conversations = [];
        }

    } catch {
        conversations = [];
    }

    function currentChat() {

        return conversations.find(
            c => c.id === activeId
        );
    }

    // SAVE CONVERSATIONS
    function saveChats() {

        try {

            localStorage.setItem(
                "neurovaConversations",
                JSON.stringify(conversations)
            );

        } catch {
            console.error("Unable to save conversations.");
        }

        renderHistory();
    }

    // DISPLAY MESSAGES
    function addMessage(text, role) {

        const div = document.createElement("div");

        div.className = role === "user"
            ? "message user user-message"
            : "message ai ai-message";

        div.textContent = text;

        div.style.whiteSpace = "pre-wrap";

        // COPY RESPONSE BUTTON
        if (role === "assistant") {

            const copy = document.createElement("button");

            copy.className = "copy-response";

            copy.textContent = "Copy";

            copy.onclick = async () => {

                try {

                    await navigator.clipboard.writeText(text);

                    copy.textContent = "Copied!";

                    setTimeout(() => {

                        copy.textContent = "Copy";

                    }, 1500);

                } catch {

                    copy.textContent = "Copy failed";
                }
            };

            div.appendChild(copy);
        }

        chat.appendChild(div);

        chat.scrollTop = chat.scrollHeight;
    }

    // OPEN CONVERSATION
    function renderChat() {

        chat.replaceChildren();

        const conversation = currentChat();

        if (!conversation) {

            addMessage(
                "Welcome to Neurova AI. How can I help you today?",
                "assistant"
            );

            return;
        }

        conversation.messages.forEach(item => {

            addMessage(item.content, item.role);
        });
    }

    // CHAT HISTORY SIDEBAR
    function renderHistory() {

        history.replaceChildren();

        conversations.forEach(conversation => {

            const row = document.createElement("div");

            row.className = "history-row";

            const button = document.createElement("button");

            button.className = "history-button";

            button.textContent = conversation.title;

            button.onclick = () => {

                if (busy) return;

                activeId = conversation.id;

                renderChat();
            };

            // DELETE CHAT
            const remove = document.createElement("button");

            remove.className = "delete-chat";

            remove.textContent = "×";

            remove.title = "Delete conversation";

            remove.onclick = () => {

                if (busy) return;

                if (!confirm("Delete this chat?")) return;

                conversations = conversations.filter(
                    c => c.id !== conversation.id
                );

                if (activeId === conversation.id) {

                    activeId = null;

                    renderChat();
                }

                saveChats();
            };

            row.append(button, remove);

            history.appendChild(row);
        });
    }

    // SEND MESSAGE TO LLAMA AI
    async function sendMessage() {

        const message = input.value.trim();

        if (!message || busy) return;

        let conversation = currentChat();

        if (!conversation) {

            conversation = {

                id: crypto.randomUUID(),

                title: message.slice(0, 30),

                messages: []
            };

            conversations.unshift(conversation);

            activeId = conversation.id;

            chat.replaceChildren();
        }

        conversation.messages.push({

            role: "user",

            content: message
        });

        addMessage(message, "user");

        saveChats();

        input.value = "";

        busy = true;

        send.disabled = true;

        send.textContent = "Thinking...";

        try {

            const response = await fetch("/api/chat", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    message: message,

                    messages: conversation.messages.slice(-24)
                })
            });

            const data = await response.json();

            if (!response.ok || !data.reply) {

                throw new Error("AI connection failed.");
            }

            conversation.messages.push({

                role: "assistant",

                content: data.reply
            });

            addMessage(data.reply, "assistant");

            saveChats();

        } catch (error) {

            addMessage(
                "Unable to connect to Neurova AI.",
                "assistant"
            );

            console.error(error);

        } finally {

            busy = false;

            send.disabled = false;

            send.textContent = "Send";

            input.focus();
        }
    }

    // EXPORT CHAT
    if (exportChat) {

        exportChat.onclick = () => {

            const conversation = currentChat();

            if (!conversation || !conversation.messages.length) {

                alert("No conversation to export.");

                return;
            }

            const content = conversation.messages.map(item => {

                const name = item.role === "user"
                    ? "You"
                    : "NEUROVA AI";

                return name + ": " + item.content;

            }).join("\n\n");

            const file = new Blob(

                ["NEUROVA AI\n\n" + content],

                { type: "text/plain" }
            );

            const url = URL.createObjectURL(file);

            const link = document.createElement("a");

            link.href = url;

            link.download = "neurova-conversation.txt";

            document.body.appendChild(link);

            link.click();

            link.remove();

            setTimeout(() => {

                URL.revokeObjectURL(url);

            }, 1000);
        };
    }

    // SEND BUTTON
    send.addEventListener("click", event => {

        event.preventDefault();

        sendMessage();
    });

    // ENTER KEY
    input.addEventListener("keydown", event => {

        if (event.key === "Enter" && !event.shiftKey) {

            event.preventDefault();

            sendMessage();
        }
    });

    // NEW CHAT BUTTON
    if (newChat) {

        newChat.onclick = async () => {

            if (busy) return;

            busy = true;

            send.disabled = true;

            activeId = null;

            input.value = "";

            renderChat();

            try {

                await fetch("/api/reset", {

                    method: "POST"
                });

            } catch (error) {

                console.error(error);

            } finally {

                busy = false;

                send.disabled = false;

                send.textContent = "Send";

                input.focus();
            }
        };
    }

    // START APPLICATION
    renderHistory();

    renderChat();

});
