const chatbotToggler = document.querySelector(".chatbot-toggler");
const closeBtn = document.querySelector(".close-btn");
const chatbox = document.querySelector(".chatbox");
const chatInput = document.querySelector(".chat-input textarea");
const sendChatBtn = document.querySelector(".chat-input span");

let userMessage = null; 
const inputInitHeight = chatInput ? chatInput.scrollHeight : 0;


const createChatLi = (message, className) => {
    const chatLi = document.createElement("li");
    chatLi.classList.add("chat", className);
    
    const chefIconUrl = "https://cdn-icons-png.flaticon.com/512/1830/1830839.png"; 

    let chatContent = className === "outgoing" 
        ? `<p></p>` 
        : `<span class="bot-avatar"><img src="${chefIconUrl}" alt="Chef"></span><p></p>`;
        
    chatLi.innerHTML = chatContent;
    chatLi.querySelector("p").textContent = message;
    return chatLi;
}

const generateResponse = (chatElement) => {
    const messageElement = chatElement.querySelector("p");
    
    fetch('./api/chatbot.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
    })
    .then(res => res.json())
    .then(data => {
        let cleanReply = data.reply.replace(/```html/g, "").replace(/```/g, ""); 
        messageElement.innerHTML = cleanReply;
        chatbox.scrollTo(0, chatbox.scrollHeight);
    })
    .catch(error => {
        messageElement.innerHTML = "🔴 Xin lỗi, bếp trưởng đang bận xíu, bạn thử lại sau nhé!";
        chatbox.scrollTo(0, chatbox.scrollHeight);
    });
}


const handleChat = () => {
    userMessage = chatInput.value.trim();
    if(!userMessage) return;

    chatInput.value = "";
    chatInput.style.height = `${inputInitHeight}px`;

    chatbox.appendChild(createChatLi(userMessage, "outgoing"));
    chatbox.scrollTo(0, chatbox.scrollHeight);

    setTimeout(() => {
        const incomingChatLi = createChatLi("Đang suy nghĩ câu trả lời...", "incoming");
        chatbox.appendChild(incomingChatLi);
        chatbox.scrollTo(0, chatbox.scrollHeight);
        generateResponse(incomingChatLi);
    }, 600);
}

if(chatbotToggler) {
    chatbotToggler.addEventListener("click", () => document.body.classList.toggle("show-chatbot"));
}

if(closeBtn) {
    closeBtn.addEventListener("click", () => document.body.classList.remove("show-chatbot"));
}

if(sendChatBtn) {
    sendChatBtn.addEventListener("click", handleChat);
}

if(chatInput) {
    chatInput.addEventListener("input", () => {
        chatInput.style.height = `${inputInitHeight}px`;
        chatInput.style.height = `${chatInput.scrollHeight}px`;
    });
    
    chatInput.addEventListener("keydown", (e) => {
        if(e.key === "Enter" && !e.shiftKey && window.innerWidth > 800) {
            e.preventDefault();
            handleChat();
        }
    });
}