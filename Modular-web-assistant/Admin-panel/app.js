// 🔥 Import Firebase Config
import { auth, realtimeDB } from "../firebase/firebase-config.js";

// 🔐 Import Auth Functions
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-auth.js";

// 📦 Import Realtime Database Functions
import {
  ref,
  push,
  set,
  get,
  child
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-database.js";


// ==========================
// 🔍 DATABASE CONNECTION CHECK
// ==========================
async function checkConnection() {
  try {
    const connectedRef = ref(realtimeDB, ".info/connected");
    const snap = await get(connectedRef);

    if (snap.val() === true) {
      console.log("✅ Realtime DB connection OK");
    } else {
      console.log("❌ Realtime DB not connected");
    }
  } catch (e) {
    console.error("❌ Realtime DB connection error", e);
  }
}

checkConnection();


// ==========================
// 🔐 LOGIN FUNCTION
// ==========================
window.login = async function () {

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
    alert("Login Successful ✅");
  } catch (error) {
    alert(error.message);
  }
};


// ==========================
// 🚪 LOGOUT FUNCTION
// ==========================
window.logout = async function () {
  await signOut(auth);
};


// ==========================
// 🔒 PROTECT DASHBOARD
// ==========================
onAuthStateChanged(auth, (user) => {

  if (user) {
    document.getElementById("loginForm").style.display = "none";
    document.getElementById("dashboard").style.display = "block";
    loadData();
  }

  else {
    document.getElementById("loginForm").style.display = "block";
    document.getElementById("dashboard").style.display = "none";
  }

});


// ==========================
// ➕ ADD FAQ
// ==========================
window.addFAQ = async function () {

  const question = document.getElementById("question").value;
  const answer = document.getElementById("answer").value;

  if (!question || !answer) {
    alert("Please fill all fields");
    return;
  }

  try {

    const faqRef = push(ref(realtimeDB, "knowledge"));

    await set(faqRef, {
      question: question,
      answer: answer,
      type: "faq",
      createdAt: Date.now()
    });

    alert("FAQ Added Successfully ✅");

    document.getElementById("question").value = "";
    document.getElementById("answer").value = "";

    loadData();

  } catch (error) {

    alert("Error adding FAQ: " + error.message);
    console.error(error);

  }

};


// ==========================
// ✂️ TEXT CHUNKING FUNCTION
// ==========================
function splitTextIntoChunks(text, size = 700) {

  let chunks = [];

  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.substring(i, i + size));
  }

  return chunks;

}


// ==========================
// 📚 UPLOAD TEXT
// ==========================
window.uploadText = async function () {

  const text = document.getElementById("textContent").value;

  if (!text) {
    alert("Please enter text");
    return;
  }

  try {

    const chunks = splitTextIntoChunks(text);

    for (let chunk of chunks) {

      const textRef = push(ref(realtimeDB, "knowledge"));

      await set(textRef, {
        content_chunk: chunk,
        type: "text",
        createdAt: Date.now()
      });

    }

    alert("Text Uploaded Successfully ✅");

    document.getElementById("textContent").value = "";

    loadData();

  }

  catch (error) {

    alert("Error uploading text: " + error.message);
    console.error(error);

  }

};


// ==========================
// 📖 LOAD STORED DATA
// ==========================
async function loadData() {

  const container = document.getElementById("storedData");

  if (!container) return;

  container.innerHTML = "<h3>Stored Data:</h3>";

  const snapshot = await get(ref(realtimeDB, "knowledge"));

  if (!snapshot.exists()) return;

  snapshot.forEach((childSnapshot) => {

    const data = childSnapshot.val();

    let item = document.createElement("div");

    item.style.border = "1px solid gray";
    item.style.margin = "10px";
    item.style.padding = "10px";

    if (data.type === "faq") {

      item.innerHTML = `
      <strong>FAQ</strong><br>
      Q: ${data.question}<br>
      A: ${data.answer}
      `;

    }

    else {

      item.innerHTML = `
      <strong>Text Chunk</strong><br>
      ${data.content_chunk.substring(0, 100)}...
      `;

    }

    container.appendChild(item);

  });

}