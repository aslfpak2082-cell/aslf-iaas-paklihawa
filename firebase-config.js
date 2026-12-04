const firebaseConfig = {
  apiKey: "AIzaSyAmDSj5bE2S4ssdGWRUftpI0DZImtxNgBc",
  authDomain: "aslfpaklihawa.firebaseapp.com",
  projectId: "aslfpaklihawa",
  storageBucket: "aslfpaklihawa.firebasestorage.app",
  messagingSenderId: "457657864695",
  appId: "1:457657864695:web:3c2ab07aa453f1ec4d9ef2"
};
// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Initialize Firestore
const db = firebase.firestore();