// Main site Firebase client integration (anonymous)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";

// Firebase config for project-uss
const firebaseConfig = {
  apiKey: "AIzaSyA1Tk8fV_YLEEKT0vrlIGwz6CHfcoXibNw",
  authDomain: "project-uss.firebaseapp.com",
  projectId: "project-uss",
  storageBucket: "project-uss.firebasestorage.app",
  messagingSenderId: "913151045448",
  appId: "1:913151045448:web:c3c88d1159cfd2c0894d7d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Sign in anonymously for client chat & requests
signInAnonymously(auth).catch(console.error);

// Watch auth state
onAuthStateChanged(auth, user => { if(user) setupRealtimeListeners(); });

// Handle client requests
document.getElementById('requestForm').addEventListener('submit', async e => {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();
  if(!name || !message) return;
  try{
    await addDoc(collection(db,"requests"),{
      name,
      email,
      message,
      createdAt: serverTimestamp(),
      status: "new"
    });
    document.getElementById('requestStatus').textContent="Request sent.";
    e.target.reset();
  }catch(err){
    console.error(err);
    document.getElementById('requestStatus').textContent="Error sending request";
  }
});

// Handle client chat
document.getElementById('chatForm').addEventListener('submit', async e=>{
  e.preventDefault();
  const text = document.getElementById('chatInput').value.trim();
  if(!text) return;
  try{
    await addDoc(collection(db,"messages"),{
      text,
      from:"client",
      createdAt: serverTimestamp()
    });
    document.getElementById('chatInput').value="";
  }catch(err){
    console.error(err);
    document.getElementById('chatStatus').textContent="Error sending";
  }
});

// Real-time listeners for client chat
function setupRealtimeListeners(){
  const chatBox = document.getElementById('chatBox');
  const q = query(collection(db,"messages"), orderBy("createdAt"));
  onSnapshot(q, snap => {
    chatBox.innerHTML = "";
    snap.forEach(doc => {
      const d = doc.data();
      const div = document.createElement('div');
      div.className = "message " + (d.from==="admin"?"":"me");
      div.textContent = d.text || "";
      chatBox.appendChild(div);
    });
    chatBox.scrollTop = chatBox.scrollHeight;
  });
}