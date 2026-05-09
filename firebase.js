/* ============================================================
 AMALY — firebase.js
 يتحمل كـ script عادي — يضيف module tag بنفسه في الـ head
 ============================================================ */
(function () {
  const cfg = {
    apiKey:            "AIzaSyBsH5oWK7eDCPg5bHyyEZRaCVWfWlpK9A0",
    authDomain:        "amaly-48b98.firebaseapp.com",
    databaseURL:       "https://amaly-48b98-default-rtdb.firebaseio.com",
    projectId:         "amaly-48b98",
    storageBucket:     "amaly-48b98.firebasestorage.app",
    messagingSenderId: "1010580509169",
    appId:             "1:1010580509169:web:4430f4f64cecabf817b450"
  };

  const mod = document.createElement('script');
  mod.type = 'module';
  mod.textContent = `
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut }
  from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, serverTimestamp }
  from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';

const app  = initializeApp(${JSON.stringify(cfg)});
const auth = getAuth(app);
const db   = getFirestore(app);
const gp   = new GoogleAuthProvider();

async function saveUser(uid, data) {
  try { await setDoc(doc(db,'users',uid), {...data, updatedAt: serverTimestamp()}, {merge:true}); }
  catch(e) { console.warn('amaly:saveUser', e); }
}
async function getUser(uid) {
  try { const s = await getDoc(doc(db,'users',uid)); return s.exists() ? s.data() : null; }
  catch(e) { return null; }
}
async function saveFeedbackToFirestore(uid, data) {
  try { await addDoc(collection(db,'feedback'), {uid: uid||'anon', ...data, createdAt: serverTimestamp()}); }
  catch(e) { console.warn('amaly:saveFeedback', e); }
}
async function saveQuizResult(uid, data) {
  try { await addDoc(collection(db,'quiz_results'), {uid, ...data, createdAt: serverTimestamp()}); }
  catch(e) { console.warn('amaly:saveQuiz', e); }
}
async function firebaseGoogleLogin() {
  const r = await signInWithPopup(auth, gp);
  return r.user;
}
async function firebaseLogout() { await signOut(auth); }

window.FB = { auth, db, currentUser: null,
  saveUser, getUser, saveFeedbackToFirestore, saveQuizResult,
  firebaseGoogleLogin, firebaseLogout };

onAuthStateChanged(auth, async (user) => {
  window.FB.currentUser = user || null;
  if (user) {
    console.log('amaly: user =>', user.uid);
    try {
      const stored = JSON.parse(localStorage.getItem('amaly_user') || '{}');
      if (!stored.name) {
        const db_user = await getUser(user.uid);
        if (db_user) localStorage.setItem('amaly_user', JSON.stringify(db_user));
      }
    } catch(e) {}
  }
  window._fbReady = true;
  window.dispatchEvent(new Event('firebase-ready'));
});

console.log('amaly: firebase.js ✓');
  `;
  document.head.appendChild(mod);
})();
