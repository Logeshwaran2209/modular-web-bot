// Import Firebase Realtime Database
import { realtimeDB } from "../firebase/firebase-config.js";
import { ref, push, onValue, query, limitToLast, get } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-database.js";

// Initialize chatbot widget
export function initChatbot() {
  let container = document.getElementById("chatbot-widget");
  
  // Dynamically inject the container if the host website doesn't have it
  if (!container) {
    container = document.createElement("div");
    container.id = "chatbot-widget";
    document.body.appendChild(container);
  }

  // quick connectivity check for realtimeDB
  try {
    console.log("realtimeDB object:", realtimeDB);
    const connectedRef = ref(realtimeDB, '.info/connected');
    get(connectedRef)
      .then((snapshot) => {
        if (snapshot.val() === true) {
          console.log("✅ Realtime DB connected");
        } else {
          console.log("❌ Realtime DB not connected");
        }
      })
      .catch((err) => {
        console.error("❌ Realtime DB connection error", err);
      });
  } catch (err) {
    console.error("❌ Error while testing realtimeDB", err);
  }

  // Create chatbot UI
  container.innerHTML = `
    <div class="chatbot-container">
      <div class="chatbot-header">
        <h3>Chat Assistant</h3>
        <button class="chatbot-close-btn">×</button>
      </div>
      <div class="chatbot-messages" id="chatbot-messages"></div>
      <div class="chatbot-input-area">
        <input 
          type="text" 
          id="chatbot-input" 
          placeholder="Type your message..."
          autocomplete="off"
        />
        <button id="chatbot-send-btn">Send</button>
      </div>
    </div>
  `;

  const messagesDiv = document.getElementById("chatbot-messages");
  const inputField = document.getElementById("chatbot-input");
  const sendBtn = document.getElementById("chatbot-send-btn");
  const closeBtn = document.querySelector(".chatbot-close-btn");

  // Generate or retrieve session ID
  let sessionId = sessionStorage.getItem("chatbot-session-id");
  if (!sessionId) {
    sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem("chatbot-session-id", sessionId);
  }

  // Reference to chat messages in database
  const messagesRef = ref(realtimeDB, `chats/${sessionId}/messages`);

  // Listen to messages in real-time
  const messagesQuery = query(messagesRef, limitToLast(50));
  onValue(messagesQuery, (snapshot) => {
    messagesDiv.innerHTML = ""; // Clear existing messages
    const messages = [];
    
    snapshot.forEach((childSnapshot) => {
      messages.push(childSnapshot.val());
    });

    // Sort by timestamp to maintain order
    messages.sort((a, b) => a.timestamp - b.timestamp);

    messages.forEach((msg) => {
      displayMessage(msg.text, msg.sender, msg.timestamp, messagesDiv);
    });

    // Auto-scroll to bottom
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  });

  // Send message function
  function sendMessage() {
    const messageText = inputField.value.trim();
    if (!messageText) return;

    const timestamp = Date.now();
    const messageData = {
      text: messageText,
      sender: "user",
      timestamp: timestamp
    };

    // Push to database
    push(messagesRef, messageData).catch((error) => {
      console.error("Error sending message:", error);
    });

    inputField.value = "";
    inputField.focus();
  }

  // Display message in UI
  function displayMessage(text, sender, timestamp, container) {
    const messageEl = document.createElement("div");
    messageEl.className = `chatbot-message chatbot-message-${sender}`;
    messageEl.innerHTML = `
      <div class="message-content">${escapeHtml(text)}</div>
      <span class="message-time">${new Date(timestamp).toLocaleTimeString()}</span>
    `;
    container.appendChild(messageEl);
  }

  // Utility to escape HTML
  function escapeHtml(text) {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }

  // Event listeners
  sendBtn.addEventListener("click", sendMessage);
  inputField.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });

  closeBtn.addEventListener("click", () => {
    container.style.display = "none";
  });

  console.log("Chatbot initialized with session:", sessionId);
}

// Auto-initialize if DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initChatbot);
} else {
  initChatbot();
}
