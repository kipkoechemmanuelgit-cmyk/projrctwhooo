// Admin page Firebase integration (email/password + reply)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";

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

// Elements
const loginForm = document.getElementById('loginForm');
const loginStatus = document.getElementById('loginStatus');
const dashboard = document.getElementById('dashboard');
const loginSection = document.getElementById('loginSection');
const logoutBtn = document.getElementById('logoutBtn');
const requestsList = document.getElementById('requestsList');
const adminChatList = document.getElementById('adminChatList');
const softwareForm = document.getElementById('softwareForm');
const softwareStatus = document.getElementById('softwareStatus');

// Admin login
loginForm.addEventListener('submit', async e=>{
  e.preventDefault();
  const email = document.getElementById('adminEmail').value.trim();
  const pass = document.getElementById('adminPassword').value.trim();
  try{
    await signInWithEmailAndPassword(auth,email,pass);
  }catch(err){
    loginStatus.textContent="Login failed"; console.error(err);
  }
});

// Logout
logoutBtn.addEventListener('click', ()=>signOut(auth));

// Auth state listener
onAuthStateChanged(auth,user=>{
  if(user){
    loginSection.style.display='none';
    dashboard.style.display='block';
    setupRealtimeListeners();
  }else{
    loginSection.style.display='block';
    dashboard.style.display='none';
  }
});

// Real-time listeners for requests, chat, and reply
function setupRealtimeListeners(){
  // Requests
  const qReq = query(collection(db,"requests"),orderBy("createdAt","desc"));
  onSnapshot(qReq, snap => {
    requestsList.innerHTML = "";
    snap.forEach(doc => {
      const d = doc.data();
      const created = d.createdAt && d.createdAt.toDate ? new Date(d.createdAt.toDate()).toLocaleString() : "";
      const el = document.createElement('div');
      el.className = 'message';
      el.innerHTML = `<strong>${d.name||"anonymous"}</strong>: '${d.message||""} (${created})'`;
      requestsList.appendChild(el);
    });
  });

  // Chat with reply
  const qChat = query(collection(db,"messages"),orderBy("createdAt"));
  onSnapshot(qChat, snap=>{
    adminChatList.innerHTML="";
    snap.forEach(doc=>{
      const d = doc.data();
      const el = document.createElement('div');
      el.className='message';
      el.innerHTML = `<strong>${d.from||"client"}</strong>: ${d.text||""} 
        <button class="replyBtn">Reply</button>
        <div class="replyInput" style="display:none">
          <input placeholder="Type reply"/>
          <button class="sendReply">Send</button>
        </div>`;
      adminChatList.appendChild(el);

      const replyBtn = el.querySelector('.replyBtn');
      const replyDiv = el.querySelector('.replyInput');
      const sendBtn = el.querySelector('.sendReply');
      const inputField = replyDiv.querySelector('input');

      replyBtn.addEventListener('click', ()=>{ replyDiv.style.display = replyDiv.style.display === 'none' ? 'block' : 'none'; });
      sendBtn.addEventListener('click', async ()=>{
        const replyText = inputField.value.trim();
        if(!replyText) return;
        try{
          await addDoc(collection(db,"messages"),{
            text: replyText,
            from: "admin",
            replyTo: doc.id,
            createdAt: serverTimestamp()
          });
          inputField.value="";
          replyDiv.style.display="none";
        }catch(err){console.error(err);}
      });
    });
  });

  // Add software
  softwareForm.addEventListener('submit', async e=>{
    e.preventDefault();
    const name = document.getElementById('swName').value.trim();
    const desc = document.getElementById('swDesc').value.trim();
    const link = document.getElementById('swLink').value.trim();
    if(!name||!desc||!link) return;
    try{
      await addDoc(collection(db,"software"),{name,desc,link,createdAt:serverTimestamp()});
      softwareStatus.textContent="Software added";
      softwareForm.reset();
    }catch(err){softwareStatus.textContent="Failed to add software"; console.error(err);}
  });
}