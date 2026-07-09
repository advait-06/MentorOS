// ======================================
// Firebase Configuration
// ======================================

const firebaseConfig = {
    apiKey: "AIzaSyCekHS0v5pVhYPGRavUo8xsC0xp_hTdbPg",
    authDomain: "mentoros-e7bb7.firebaseapp.com",
    projectId: "mentoros-e7bb7",
    storageBucket: "mentoros-e7bb7.firebasestorage.app",
    messagingSenderId: "213843657982",
    appId: "1:213843657982:web:3d400f7f9351d0bbf551af",
    measurementId: "G-CBDE9PY3CR"
};

// ======================================
// Initialize Firebase
// ======================================

firebase.initializeApp(firebaseConfig);

// ======================================
// Firestore
// ======================================

const db = firebase.firestore();

// Make Firestore globally available
window.db = db;

console.log("✅ Firebase Connected");

window.uploadDatabase = async function () {
    try {
        const data = Database.get();

        await db.collection("mentoros")
            .doc("database")
            .set(data);

        console.log("✅ Database uploaded successfully.");
    } catch (error) {
        console.error("Upload failed:", error);
    }
};

window.downloadDatabase = async function () {
    try {
        const doc = await db.collection("mentoros")
            .doc("database")
            .get();

        if (!doc.exists) {
            console.error("❌ Database document not found.");
            return;
        }

        console.log("☁️ Cloud Database");
        console.log(doc.data());

        return doc.data();

    } catch (error) {
        console.error("Download failed:", error);
    }
};