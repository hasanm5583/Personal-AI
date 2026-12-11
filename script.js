
const API_KEY = "YOUR_API_KEY";
const MODEL = "gpt-4.1-mini";

const chat = document.getElementById("chat");
const input = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");

const instructions = `
You are Hasan AI, the personal AI assistant of Mr. Mahmud.

Always address the user as Mr. Mahmud or sir.
Be respectful, intelligent, professional and helpful.
Never call the user by their first name.
`;

let conversation = [];

function addMessage(text, sender) {
    const message = document.createElement("div");
    message.className = `message ${sender}`;
    message.textContent = text;
    chat.appendChild(message);
    chat.scrollTop = chat.scrollHeight;
}

async function sendMessage() {
    const text = input.value.trim();

    if (!text || sendButton.disabled) return;

    input.value = "";

    addMessage(text, "user");

    conversation.push({
        role: "user",
        content: text
    });

    sendButton.disabled = true;
    sendButton.textContent = "...";

    const loading = document.createElement("div");
    loading.className = "message assistant";
    loading.textContent = "Thinking, sir...";
    chat.appendChild(loading);

    try {
        const response = await fetch(
            "https://api.openai.com/v1/responses",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${API_KEY}`
                },
                body: JSON.stringify({
                    model: MODEL,
                    instructions: instructions,
                    input: conversation
                })
            }
        );

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        const answer = data.output
            .flatMap(item => item.content || [])
            .filter(item => item.type === "output_text")
            .map(item => item.text)
            .join("\n");

        if (!answer) {
            throw new Error("No response received");
        }

        loading.remove();
        addMessage(answer, "assistant");

        conversation.push({
            role: "assistant",
            content: answer
        });

    } catch (error) {
        loading.textContent =
            "I apologize, Mr. Mahmud. I encountered a connection error.";
        console.error(error);
    }

    sendButton.disabled = false;
    sendButton.textContent = "Send";
    input.focus();
}

sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", event => {
    if (event.key === "Enter") sendMessage();
});
