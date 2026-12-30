// 複製去 firebase-config.js，再填入 Firebase Console 俾你嘅 web app config。
// firebaseConfig 本身唔係密碼；真正保護數據嘅係 Firebase Auth 白名單同 firestore.rules。
window.FIREBASE_CONFIG = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.firebasestorage.app',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID'
};
