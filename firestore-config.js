// Firebase Firestore Configuration
// This will sync data across all devices to a central database

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyB-XLE9apQpCyigkwSLwtTosrahDhT_AIc",
    authDomain: "aviater-game-2e632.firebaseapp.com",
    projectId: "aviater-game-2e632",
    storageBucket: "aviater-game-2e632.firebasestorage.app",
    messagingSenderId: "626067704055",
    appId: "1:626067704055:web:8481bac76abd52156a6bf2"
};

// Initialize Firebase (will be loaded from CDN)
let db;
let isFirestoreEnabled = false;

// Initialize Firebase when available
function initFirestore() {
    try {
        if (typeof firebase !== 'undefined') {
            firebase.initializeApp(firebaseConfig);
            db = firebase.firestore();
            isFirestoreEnabled = true;
            console.log('✅ Firestore connected - Central database active!');
            
            // Start real-time sync
            setupFirestoreSync();
        }
    } catch (error) {
        console.log('⚠️ Firestore not available, using localStorage fallback');
        isFirestoreEnabled = false;
    }
}

// Setup real-time synchronization with Firestore
function setupFirestoreSync() {
    if (!isFirestoreEnabled) return;
    
    // Listen for user changes
    db.collection('users').onSnapshot((snapshot) => {
        const users = [];
        snapshot.forEach((doc) => {
            users.push({ id: doc.id, ...doc.data() });
        });
        localStorage.setItem('aviator_users', JSON.stringify(users));
        console.log('📥 Users synced from Firestore:', users.length);
        
        // Dispatch event to notify UI of user data changes
        window.dispatchEvent(new CustomEvent('firestoreUsersUpdated', { detail: users }));
    });
    
    // Listen for support chats
    db.collection('support_chats').onSnapshot((snapshot) => {
        const chats = [];
        snapshot.forEach((doc) => {
            chats.push({ id: doc.id, ...doc.data() });
        });
        localStorage.setItem('support_chats', JSON.stringify(chats));
        console.log('📥 Chats synced from Firestore:', chats.length);
        
        // Dispatch event to notify UI of chat data changes
        window.dispatchEvent(new CustomEvent('firestoreChatsUpdated', { detail: chats }));
    });
    
    // Listen for game history
    db.collection('game_history').onSnapshot((snapshot) => {
        const history = [];
        snapshot.forEach((doc) => {
            history.push({ id: doc.id, ...doc.data() });
        });
        localStorage.setItem('aviator_global_history', JSON.stringify(history));
        console.log('📥 History synced from Firestore:', history.length);
        
        // Dispatch event to notify UI of history data changes
        window.dispatchEvent(new CustomEvent('firestoreHistoryUpdated', { detail: history }));
    });
    
    // Listen for transactions
    db.collection('transactions').onSnapshot((snapshot) => {
        const transactions = [];
        snapshot.forEach((doc) => {
            transactions.push({ id: doc.id, ...doc.data() });
        });
        localStorage.setItem('aviator_transactions', JSON.stringify(transactions));
        console.log('📥 Transactions synced from Firestore:', transactions.length);
        
        // Dispatch event to notify UI of transaction data changes
        window.dispatchEvent(new CustomEvent('firestoreTransactionsUpdated', { detail: transactions }));
    });
}

// Save user to Firestore
function saveUserToFirestore(user) {
    if (!isFirestoreEnabled) {
        console.log('Using localStorage only');
        return Promise.resolve();
    }
    
    return db.collection('users').doc(user.id.toString()).set(user)
        .then(() => {
            console.log('✅ User saved to Firestore:', user.email || user.phone);
        })
        .catch((error) => {
            console.error('❌ Error saving user:', error);
        });
}

// Save all users to Firestore
function saveUsersToFirestore(users) {
    if (!isFirestoreEnabled) {
        console.log('Using localStorage only');
        return Promise.resolve();
    }
    
    const batch = db.batch();
    users.forEach(user => {
        const userRef = db.collection('users').doc(user.id.toString());
        batch.set(userRef, user);
    });
    
    return batch.commit()
        .then(() => {
            console.log('✅ All users saved to Firestore');
        })
        .catch((error) => {
            console.error('❌ Error saving users:', error);
        });
}

// Save support chat to Firestore
function saveChatToFirestore(chat) {
    if (!isFirestoreEnabled) return Promise.resolve();
    
    return db.collection('support_chats').doc(chat.id.toString()).set(chat)
        .then(() => {
            console.log('✅ Chat saved to Firestore');
        })
        .catch((error) => {
            console.error('❌ Error saving chat:', error);
        });
}

// Save all chats to Firestore
function saveChatsToFirestore(chats) {
    if (!isFirestoreEnabled) return Promise.resolve();
    
    const batch = db.batch();
    chats.forEach(chat => {
        const chatRef = db.collection('support_chats').doc(chat.id.toString());
        batch.set(chatRef, chat);
    });
    
    return batch.commit()
        .then(() => {
            console.log('✅ All chats saved to Firestore');
        })
        .catch((error) => {
            console.error('❌ Error saving chats:', error);
        });
}

// Save game history to Firestore
function saveHistoryToFirestore(history) {
    if (!isFirestoreEnabled) return Promise.resolve();
    
    const batch = db.batch();
    Object.keys(history).forEach(key => {
        const historyRef = db.collection('game_history').doc(key);
        batch.set(historyRef, history[key]);
    });
    
    return batch.commit()
        .then(() => {
            console.log('✅ History saved to Firestore');
        })
        .catch((error) => {
            console.error('❌ Error saving history:', error);
        });
}

// Save all transactions to Firestore
function saveTransactionsToFirestore(transactions) {
    if (!isFirestoreEnabled) return Promise.resolve();
    
    const batch = db.batch();
    transactions.forEach(transaction => {
        const transactionRef = db.collection('transactions').doc(transaction.id.toString());
        batch.set(transactionRef, transaction);
    });
    
    return batch.commit()
        .then(() => {
            console.log('✅ All transactions saved to Firestore');
        })
        .catch((error) => {
            console.error('❌ Error saving transactions:', error);
        });
}

// Delete user from Firestore
function deleteUserFromFirestore(userId) {
    if (!isFirestoreEnabled) return Promise.resolve();
    
    return db.collection('users').doc(userId.toString()).delete()
        .then(() => {
            console.log('✅ User deleted from Firestore:', userId);
        })
        .catch((error) => {
            console.error('❌ Error deleting user:', error);
        });
}

// Get all users from Firestore
function getUsersFromFirestore() {
    if (!isFirestoreEnabled) return Promise.resolve([]);
    
    return db.collection('users').get()
        .then((querySnapshot) => {
            const users = [];
            querySnapshot.forEach((doc) => {
                users.push({ id: doc.id, ...doc.data() });
            });
            return users;
        })
        .catch((error) => {
            console.error('❌ Error getting users:', error);
            return [];
        });
}

// Initialize on page load
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        // Wait for Firebase SDK to load
        setTimeout(initFirestore, 1000);
    });
}