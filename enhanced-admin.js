// Database keys
const DB_KEY = 'aviator_users';
const TRANSACTIONS_KEY = 'aviator_transactions';
const CHATS_KEY = 'support_chats';

let currentViewUserId = null;
let currentEditUserId = null;
let allUsersCache = [];
let allTransactionsCache = [];

// Get all data
function getAllUsers() {
    return JSON.parse(localStorage.getItem(DB_KEY) || '[]');
}

function saveUsers(users) {
    localStorage.setItem(DB_KEY, JSON.stringify(users));
    
    // Also save to Firestore if enabled
    if (typeof saveUsersToFirestore === 'function') {
        saveUsersToFirestore(users);
    }
}

function getTransactions() {
    return JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]');
}

function saveTransactions(transactions) {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    
    // Also save to Firestore if enabled
    if (typeof saveTransactionsToFirestore === 'function') {
        saveTransactionsToFirestore(transactions);
    }
}

function getChats() {
    return JSON.parse(localStorage.getItem(CHATS_KEY) || '[]');
}

// Format date
function formatDate(dateStr) {
    if (!dateStr) return 'Never';
    const date = new Date(dateStr);
    return date.toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Format date and time
function formatDateTime(dateStr) {
    if (!dateStr) return 'Never';
    const date = new Date(dateStr);
    return date.toLocaleString('en-IN');
}

// Show tab
function showTab(tabName) {
    // Update buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tabName).classList.add('active');
}

// Load all data
function loadAllData() {
    const users = getAllUsers();
    const transactions = getTransactions();
    
    // Cache data for filtering
    allUsersCache = users;
    allTransactionsCache = transactions;
    
    // Update stats
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('pendingDeposits').textContent = transactions.filter(t => t.type === 'deposit' && t.status === 'pending').length;
    document.getElementById('pendingWithdrawals').textContent = transactions.filter(t => t.type === 'withdraw' && t.status === 'pending').length;
    
    const totalDeposits = users.reduce((sum, u) => sum + (u.totalDeposits || 0), 0);
    const totalWithdrawals = users.reduce((sum, u) => sum + (u.totalWithdrawals || 0), 0);
    document.getElementById('totalDepositsAmount').textContent = '₹' + totalDeposits.toLocaleString();
    document.getElementById('totalWithdrawalsAmount').textContent = '₹' + totalWithdrawals.toLocaleString();
    
    // Load each section
    loadUsersTable();
    loadDepositsTab();
    loadWithdrawalsTab();
    loadActivityLogs();
    loadSettings();
    
    console.log('🔄 Data refreshed at:', new Date().toLocaleTimeString());
}

// Filter users based on search input
function filterUsers() {
    const searchTerm = document.getElementById('userSearch').value.toLowerCase();
    const users = allUsersCache;
    
    if (!searchTerm) {
        loadUsersTable();
        return;
    }
    
    const filteredUsers = users.filter(user => 
        (user.name && user.name.toLowerCase().includes(searchTerm)) ||
        (user.email && user.email.toLowerCase().includes(searchTerm)) ||
        (user.phone && user.phone.includes(searchTerm))
    );
    
    renderUsersTable(filteredUsers);
}

// Load users table
function loadUsersTable() {
    const users = getAllUsers();
    renderUsersTable(users);
}

// Render users table
function renderUsersTable(users) {
    const tbody = document.getElementById('usersTable');
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">No users found</td></tr>';
        return;
    }
    
    tbody.innerHTML = users.map((user, index) => `
        <tr>
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email || user.phone || 'N/A'}</td>
            <td>₹${(user.balance || 0).toLocaleString()}</td>
            <td>₹${(user.bonusBalance || 0).toLocaleString()}</td>
            <td>₹${(user.totalBets || 0).toLocaleString()}</td>
            <td>${formatDate(user.lastLogin)}</td>
            <td>
                <button class="btn btn-view" onclick="viewUserDetails(${user.id})">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn btn-edit" onclick="editUser(${user.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
            </td>
        </tr>
    `).join('');
}

// View user details
function viewUserDetails(userId) {
    const users = getAllUsers();
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    currentViewUserId = userId;
    document.getElementById('modalUserName').textContent = user.name + ' - Complete Profile';
    
    const content = `
        <div class="user-detail-grid">
            <div class="detail-card">
                <div class="detail-label">User ID</div>
                <div class="detail-value">${user.id}</div>
            </div>
            <div class="detail-card">
                <div class="detail-label">Name</div>
                <div class="detail-value">${user.name}</div>
            </div>
            <div class="detail-card">
                <div class="detail-label">Email</div>
                <div class="detail-value">${user.email || 'N/A'}</div>
            </div>
            <div class="detail-card">
                <div class="detail-label">Phone</div>
                <div class="detail-value">${user.phone || 'N/A'}</div>
            </div>
            <div class="detail-card">
                <div class="detail-label">Created At</div>
                <div class="detail-value">${formatDateTime(user.createdAt)}</div>
            </div>
            <div class="detail-card">
                <div class="detail-label">Last Login</div>
                <div class="detail-value">${formatDateTime(user.lastLogin)}</div>
            </div>
        </div>
        
        <div class="balance-section">
            <div class="balance-card">
                <div class="balance-amount">₹${(user.balance || 0).toLocaleString()}</div>
                <div class="balance-label">Main Balance</div>
            </div>
            <div class="balance-card bonus">
                <div class="balance-amount">₹${(user.bonusBalance || 0).toLocaleString()}</div>
                <div class="balance-label">Bonus Balance</div>
            </div>
            <div class="balance-card total">
                <div class="balance-amount">₹${((user.balance || 0) + (user.bonusBalance || 0)).toLocaleString()}</div>
                <div class="balance-label">Total Balance</div>
            </div>
        </div>
        
        <div class="user-detail-grid">
            <div class="detail-card">
                <div class="detail-label">Total Deposits</div>
                <div class="detail-value">₹${(user.totalDeposits || 0).toLocaleString()}</div>
            </div>
            <div class="detail-card">
                <div class="detail-label">Total Withdrawals</div>
                <div class="detail-value">₹${(user.totalWithdrawals || 0).toLocaleString()}</div>
            </div>
            <div class="detail-card">
                <div class="detail-label">Total Bets</div>
                <div class="detail-value">₹${(user.totalBets || 0).toLocaleString()}</div>
            </div>
            <div class="detail-card">
                <div class="detail-label">Total Wins</div>
                <div class="detail-value">₹${(user.totalWins || 0).toLocaleString()}</div>
            </div>
            <div class="detail-card">
                <div class="detail-label">Games Played</div>
                <div class="detail-value">${user.gamesPlayed || 0}</div>
            </div>
            <div class="detail-card">
                <div class="detail-label">UPI ID</div>
                <div class="detail-value">${user.upiId || 'Not set'}</div>
            </div>
        </div>
        
        <div class="wager-edit-form">
            <h3>Financial Controls</h3>
            <div class="form-row">
                <div>
                    <label>Main Balance:</label>
                    <input type="number" id="editBalance" value="${user.balance || 0}" placeholder="Main Balance">
                </div>
                <div>
                    <label>Bonus Balance:</label>
                    <input type="number" id="editBonusBalance" value="${user.bonusBalance || 0}" placeholder="Bonus Balance">
                </div>
            </div>
            
            <div class="form-row">
                <div>
                    <label>Total Deposits:</label>
                    <input type="number" id="editTotalDeposits" value="${user.totalDeposits || 0}" placeholder="Total Deposits">
                </div>
                <div>
                    <label>Total Withdrawals:</label>
                    <input type="number" id="editTotalWithdrawals" value="${user.totalWithdrawals || 0}" placeholder="Total Withdrawals">
                </div>
            </div>
            
            <div class="form-row">
                <div>
                    <label>Total Bets:</label>
                    <input type="number" id="editTotalBets" value="${user.totalBets || 0}" placeholder="Total Bets">
                </div>
                <div>
                    <label>Total Wins:</label>
                    <input type="number" id="editTotalWins" value="${user.totalWins || 0}" placeholder="Total Wins">
                </div>
            </div>
            
            <button class="btn btn-edit" onclick="saveUserFinancials()">
                <i class="fas fa-save"></i> Save Financial Changes
            </button>
        </div>
        
        <h3>Recent Activity (Last 20)</h3>
        <div class="activity-log">
            ${user.activityLog && user.activityLog.length > 0 ? 
                user.activityLog.slice(0, 20).map(activity => `
                    <div class="activity-item">
                        <strong>${activity.type.toUpperCase()}</strong> - 
                        ₹${activity.amount || 0} 
                        ${activity.multiplier ? `at ${activity.multiplier}x` : ''}
                        ${activity.bonus ? `Bonus: ₹${activity.bonus}` : ''}
                        <br>
                        <small>${formatDateTime(activity.timestamp)}</small>
                    </div>
                `).join('') : 
                '<p>No activity recorded</p>'
            }
        </div>
    `;
    
    document.getElementById('userDetailsContent').innerHTML = content;
    document.getElementById('userModal').classList.add('active');
}

// Close user modal
function closeUserModal() {
    document.getElementById('userModal').classList.remove('active');
    currentViewUserId = null;
}

// Edit user
function editUser(userId) {
    const users = getAllUsers();
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    currentEditUserId = userId;
    
    const content = `
        <div class="edit-form">
            <div class="form-row">
                <div>
                    <label>Name:</label>
                    <input type="text" id="editUserName" value="${user.name}" placeholder="Name">
                </div>
                <div>
                    <label>Email:</label>
                    <input type="email" id="editUserEmail" value="${user.email || ''}" placeholder="Email">
                </div>
            </div>
            
            <div class="form-row">
                <div>
                    <label>Phone:</label>
                    <input type="text" id="editUserPhone" value="${user.phone || ''}" placeholder="Phone">
                </div>
                <div>
                    <label>Password:</label>
                    <input type="password" id="editUserPassword" placeholder="New Password (leave blank to keep current)">
                </div>
            </div>
            
            <div class="form-row">
                <div>
                    <label>UPI ID:</label>
                    <input type="text" id="editUserUpiId" value="${user.upiId || ''}" placeholder="UPI ID">
                </div>
                <div>
                    <label>Games Played:</label>
                    <input type="number" id="editUserGamesPlayed" value="${user.gamesPlayed || 0}" placeholder="Games Played">
                </div>
            </div>
            
            <button class="btn btn-edit" onclick="saveUserEdit()">
                <i class="fas fa-save"></i> Save Changes
            </button>
            <button class="btn btn-delete" onclick="deleteUser(${userId})">
                <i class="fas fa-trash"></i> Delete User
            </button>
        </div>
    `;
    
    document.getElementById('editUserContent').innerHTML = content;
    document.getElementById('editUserModal').classList.add('active');
}

// Close edit user modal
function closeEditUserModal() {
    document.getElementById('editUserModal').classList.remove('active');
    currentEditUserId = null;
}

// Save user financials
function saveUserFinancials() {
    if (!currentViewUserId) return;
    
    const users = getAllUsers();
    const userIndex = users.findIndex(u => u.id === currentViewUserId);
    if (userIndex === -1) return;
    
    const user = users[userIndex];
    
    // Update financial values
    user.balance = parseFloat(document.getElementById('editBalance').value) || 0;
    user.bonusBalance = parseFloat(document.getElementById('editBonusBalance').value) || 0;
    user.totalDeposits = parseFloat(document.getElementById('editTotalDeposits').value) || 0;
    user.totalWithdrawals = parseFloat(document.getElementById('editTotalWithdrawals').value) || 0;
    user.totalBets = parseFloat(document.getElementById('editTotalBets').value) || 0;
    user.totalWins = parseFloat(document.getElementById('editTotalWins').value) || 0;
    
    // Add to activity log
    if (!user.activityLog) user.activityLog = [];
    user.activityLog.unshift({
        type: 'admin_balance_update',
        amount: 0,
        timestamp: new Date().toISOString(),
        admin: 'Enhanced Admin'
    });
    
    saveUsers(users);
    
    // Show success message
    showMessage('✅ User financials updated successfully!', 'success');
    
    // Refresh data
    loadAllData();
    closeUserModal();
}

// Save user edit
function saveUserEdit() {
    if (!currentEditUserId) return;
    
    const users = getAllUsers();
    const userIndex = users.findIndex(u => u.id === currentEditUserId);
    if (userIndex === -1) return;
    
    const user = users[userIndex];
    
    // Update user details
    user.name = document.getElementById('editUserName').value.trim() || user.name;
    user.email = document.getElementById('editUserEmail').value.trim() || null;
    user.phone = document.getElementById('editUserPhone').value.trim() || null;
    
    // Update password only if provided
    const newPassword = document.getElementById('editUserPassword').value.trim();
    if (newPassword) {
        user.password = newPassword;
    }
    
    user.upiId = document.getElementById('editUserUpiId').value.trim() || null;
    user.gamesPlayed = parseInt(document.getElementById('editUserGamesPlayed').value) || 0;
    
    // Add to activity log
    if (!user.activityLog) user.activityLog = [];
    user.activityLog.unshift({
        type: 'admin_profile_update',
        amount: 0,
        timestamp: new Date().toISOString(),
        admin: 'Enhanced Admin'
    });
    
    saveUsers(users);
    
    // Show success message
    showMessage('✅ User profile updated successfully!', 'success');
    
    // Refresh data
    loadAllData();
    closeEditUserModal();
}

// Delete user
function deleteUser(userId) {
    if (!confirm('⚠️ Are you sure you want to DELETE this user? This action cannot be undone!')) return;
    
    const users = getAllUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) return;
    
    const userName = users[userIndex].name;
    users.splice(userIndex, 1);
    saveUsers(users);
    
    // Show success message
    showMessage('✅ User "' + userName + '" deleted successfully!', 'success');
    
    // Refresh data
    loadAllData();
    closeEditUserModal();
}

// Load deposits tab
function loadDepositsTab() {
    const transactions = getTransactions();
    const deposits = transactions.filter(t => t.type === 'deposit').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    const container = document.getElementById('depositsList');
    
    if (deposits.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 50px;">No deposit requests</p>';
        return;
    }
    
    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Amount</th>
                    <th>Bonus</th>
                    <th>UTR/Transaction ID</th>
                    <th>Method</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${deposits.map(t => {
                    const user = getAllUsers().find(u => u.id === t.userId);
                    const bonusText = t.acceptedBonus ? `₹${t.bonusAmount} ✅` : 'Declined';
                    return `
                        <tr>
                            <td>${t.id}</td>
                            <td>${user ? user.name : 'Unknown'}</td>
                            <td>₹${t.amount}</td>
                            <td>${bonusText}</td>
                            <td><strong>${t.transactionId}</strong></td>
                            <td>${t.paymentMethod === 'googlepay' ? 'Google Pay' : 'PhonePe'}</td>
                            <td>${formatDate(t.createdAt)}</td>
                            <td><span class="status-badge status-${t.status}">${t.status.toUpperCase()}</span></td>
                            <td>
                                ${t.status === 'pending' ? `
                                    <button class="btn btn-approve" onclick="approveDeposit(${t.id})">Approve</button>
                                    <button class="btn btn-reject" onclick="rejectDeposit(${t.id})">Reject</button>
                                ` : '—'}
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
}

// Load withdrawals tab
function loadWithdrawalsTab() {
    const transactions = getTransactions();
    const withdrawals = transactions.filter(t => t.type === 'withdraw').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    const container = document.getElementById('withdrawalsList');
    
    if (withdrawals.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 50px;">No withdrawal requests</p>';
        return;
    }
    
    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Amount</th>
                    <th>UPI ID</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${withdrawals.map(t => {
                    const user = getAllUsers().find(u => u.id === t.userId);
                    return `
                        <tr>
                            <td>${t.id}</td>
                            <td>${user ? user.name : 'Unknown'}</td>
                            <td>₹${t.amount}</td>
                            <td><strong>${t.upiId}</strong></td>
                            <td>${formatDate(t.createdAt)}</td>
                            <td><span class="status-badge status-${t.status}">${t.status.toUpperCase()}</span></td>
                            <td>
                                ${t.status === 'pending' ? `
                                    <button class="btn btn-approve" onclick="approveWithdrawal(${t.id})">Approve</button>
                                    <button class="btn btn-reject" onclick="rejectWithdrawal(${t.id})">Reject</button>
                                ` : '—'}
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
}

// Load activity logs
function loadActivityLogs() {
    const users = getAllUsers();
    const container = document.getElementById('activityLogsList');
    
    // Collect all activity logs
    let allActivities = [];
    users.forEach(user => {
        if (user.activityLog && user.activityLog.length > 0) {
            user.activityLog.forEach(activity => {
                allActivities.push({
                    ...activity,
                    userId: user.id,
                    userName: user.name,
                    userEmail: user.email,
                    userPhone: user.phone
                });
            });
        }
    });
    
    // Sort by timestamp (newest first)
    allActivities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    if (allActivities.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 50px;">No activity logs found</p>';
        return;
    }
    
    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>User</th>
                    <th>Activity</th>
                    <th>Amount</th>
                    <th>Details</th>
                    <th>Timestamp</th>
                </tr>
            </thead>
            <tbody>
                ${allActivities.slice(0, 100).map(activity => `
                    <tr>
                        <td>
                            <strong>${activity.userName}</strong><br>
                            <small>${activity.userEmail || activity.userPhone || 'N/A'}</small>
                        </td>
                        <td><strong>${activity.type.toUpperCase()}</strong></td>
                        <td>₹${activity.amount || 0}</td>
                        <td>
                            ${activity.multiplier ? `Multiplier: ${activity.multiplier}x<br>` : ''}
                            ${activity.bonus ? `Bonus: ₹${activity.bonus}<br>` : ''}
                            ${activity.transactionId ? `ID: ${activity.transactionId}<br>` : ''}
                        </td>
                        <td>${formatDateTime(activity.timestamp)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Load settings
function loadSettings() {
    const container = document.getElementById('settingsContent');
    container.innerHTML = `
        <div style="background: #f8f9fa; padding: 30px; border-radius: 15px;">
            <h3>System Information</h3>
            <div class="user-detail-grid">
                <div class="detail-card">
                    <div class="detail-label">Firebase Status</div>
                    <div class="detail-value">${typeof isFirebaseEnabled !== 'undefined' && isFirebaseEnabled ? '✅ Connected' : '⚠️ Not Connected'}</div>
                </div>
                <div class="detail-card">
                    <div class="detail-label">Database Type</div>
                    <div class="detail-value">LocalStorage + Firebase</div>
                </div>
                <div class="detail-card">
                    <div class="detail-label">Last Refresh</div>
                    <div class="detail-value">${new Date().toLocaleTimeString()}</div>
                </div>
                <div class="detail-card">
                    <div class="detail-label">Total Users</div>
                    <div class="detail-value">${getAllUsers().length}</div>
                </div>
            </div>
            
            <h3 style="margin-top: 30px;">Admin Controls</h3>
            <div style="display: flex; gap: 15px; flex-wrap: wrap; margin-top: 20px;">
                <button class="btn btn-edit" onclick="exportUserData()">
                    <i class="fas fa-download"></i> Export User Data
                </button>
                <button class="btn btn-edit" onclick="clearAllActivityLogs()">
                    <i class="fas fa-trash"></i> Clear All Activity Logs
                </button>
                <button class="btn btn-edit" onclick="resetAllBalances()">
                    <i class="fas fa-redo"></i> Reset All Balances
                </button>
            </div>
            
            <h3 style="margin-top: 30px;">How It Works</h3>
            <ul style="line-height: 2; font-size: 1.1em; margin-left: 20px;">
                <li><strong>Real-time Sync:</strong> All data is synchronized across devices using Firebase</li>
                <li><strong>User Management:</strong> View, edit, and delete user accounts</li>
                <li><strong>Financial Controls:</strong> Adjust user balances and financial stats</li>
                <li><strong>Transaction Management:</strong> Approve/reject deposits and withdrawals</li>
                <li><strong>Activity Tracking:</strong> Monitor all user activities in real-time</li>
            </ul>
        </div>
    `;
}

// Approve deposit
function approveDeposit(transactionId) {
    if (!confirm('Approve this deposit? Make sure you have received the payment!')) return;
    
    const transactions = getTransactions();
    const users = getAllUsers();
    
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;
    
    const userIndex = users.findIndex(u => u.id === transaction.userId);
    if (userIndex === -1) return;
    
    const user = users[userIndex];
    
    // Update transaction status
    transaction.status = 'approved';
    
    // Credit user balances based on whether they accepted bonus
    user.balance = (user.balance || 0) + transaction.amount; // Main balance always gets deposit
    
    if (transaction.acceptedBonus && transaction.bonusAmount > 0) {
        // User accepted 200% bonus - add to bonus balance
        user.bonusBalance = (user.bonusBalance || 0) + transaction.bonusAmount;
    }
    
    user.totalDeposits = (user.totalDeposits || 0) + transaction.amount;
    
    // Add to activity log
    if (!user.activityLog) user.activityLog = [];
    user.activityLog.unshift({
        type: 'deposit_approved',
        amount: transaction.amount,
        bonus: transaction.bonusAmount || 0,
        acceptedBonus: transaction.acceptedBonus,
        transactionId: transaction.transactionId,
        timestamp: new Date().toISOString()
    });
    
    // Save everything
    saveTransactions(transactions);
    saveUsers(users);
    
    // Show appropriate message
    if (transaction.acceptedBonus && transaction.bonusAmount > 0) {
        showMessage('✅ Deposit Approved!\n\nUser: ' + user.name + '\n\nCredited to Gaming Balance:\n• Deposit: ₹' + transaction.amount + '\n• Bonus (200%): ₹' + transaction.bonusAmount + '\n• Total: ₹' + (transaction.amount + transaction.bonusAmount), 'success');
    } else {
        showMessage('✅ Deposit Approved!\n\nUser: ' + user.name + '\n\nCredited to Gaming Balance:\n• Deposit: ₹' + transaction.amount, 'success');
    }
    
    loadAllData();
}

// Reject deposit
function rejectDeposit(transactionId) {
    if (!confirm('Reject this deposit?')) return;
    
    const transactions = getTransactions();
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;
    
    transaction.status = 'rejected';
    saveTransactions(transactions);
    
    showMessage('❌ Deposit Rejected', 'error');
    loadAllData();
}

// Approve withdrawal
function approveWithdrawal(transactionId) {
    if (!confirm('Approve withdrawal? Send ₹' + 'to user UPI first!')) return;
    
    const transactions = getTransactions();
    const users = getAllUsers();
    
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;
    
    const userIndex = users.findIndex(u => u.id === transaction.userId);
    if (userIndex === -1) return;
    
    const user = users[userIndex];
    
    transaction.status = 'approved';
    user.totalWithdrawals = (user.totalWithdrawals || 0) + transaction.amount;
    
    if (!user.activityLog) user.activityLog = [];
    user.activityLog.unshift({
        type: 'withdrawal_approved',
        amount: transaction.amount,
        timestamp: new Date().toISOString()
    });
    
    saveTransactions(transactions);
    saveUsers(users);
    
    showMessage('✅ Withdrawal Approved!\nSend ₹' + transaction.amount + ' to: ' + transaction.upiId, 'success');
    loadAllData();
}

// Reject withdrawal
function rejectWithdrawal(transactionId) {
    if (!confirm('Reject and refund this withdrawal?')) return;
    
    const transactions = getTransactions();
    const users = getAllUsers();
    
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;
    
    const userIndex = users.findIndex(u => u.id === transaction.userId);
    if (userIndex === -1) return;
    
    const user = users[userIndex];
    
    transaction.status = 'rejected';
    user.balance = (user.balance || 0) + transaction.amount; // Refund to gaming balance
    
    // Add to activity log
    if (!user.activityLog) user.activityLog = [];
    user.activityLog.unshift({
        type: 'withdrawal_rejected',
        amount: transaction.amount,
        timestamp: new Date().toISOString()
    });
    
    saveTransactions(transactions);
    saveUsers(users);
    
    showMessage('❌ Withdrawal Rejected!\n\nAmount ₹' + transaction.amount + ' has been refunded to user\'s gaming balance.', 'error');
    loadAllData();
}

// Export user data
function exportUserData() {
    const users = getAllUsers();
    const dataStr = JSON.stringify(users, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'aviator-users-' + new Date().toISOString().slice(0, 10) + '.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showMessage('✅ User data exported successfully!', 'success');
}

// Clear all activity logs
function clearAllActivityLogs() {
    if (!confirm('⚠️ Are you sure you want to clear ALL activity logs? This cannot be undone!')) return;
    
    const users = getAllUsers();
    users.forEach(user => {
        user.activityLog = [];
    });
    
    saveUsers(users);
    showMessage('✅ All activity logs cleared!', 'success');
    loadAllData();
}

// Reset all balances
function resetAllBalances() {
    if (!confirm('⚠️ Are you sure you want to reset ALL user balances to zero? This cannot be undone!')) return;
    
    const users = getAllUsers();
    users.forEach(user => {
        user.balance = 0;
        user.bonusBalance = 0;
        user.totalDeposits = 0;
        user.totalWithdrawals = 0;
        user.totalBets = 0;
        user.totalWins = 0;
        
        // Add to activity log
        if (!user.activityLog) user.activityLog = [];
        user.activityLog.unshift({
            type: 'admin_balance_reset',
            amount: 0,
            timestamp: new Date().toISOString(),
            admin: 'Enhanced Admin'
        });
    });
    
    saveUsers(users);
    showMessage('✅ All user balances reset to zero!', 'success');
    loadAllData();
}

// Show message
function showMessage(message, type) {
    // Remove any existing messages
    const existingMessages = document.querySelectorAll('.notification');
    existingMessages.forEach(msg => msg.remove());
    
    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `notification ${type}`;
    messageDiv.textContent = message;
    
    // Insert at the top of the container
    const container = document.querySelector('.admin-container');
    container.insertBefore(messageDiv, container.firstChild.nextSibling);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadAllData();
    
    // Auto refresh every 30 seconds
    setInterval(loadAllData, 30000);
});

// Add Firestore save function
function saveUsersToFirebase(users) {
    if (typeof isFirestoreEnabled !== 'undefined' && isFirestoreEnabled && typeof db !== 'undefined') {
        // Save all users to Firestore
        const batch = db.batch();
        users.forEach(user => {
            const userRef = db.collection('users').doc(user.id.toString());
            batch.set(userRef, user);
        });
        
        batch.commit()
            .then(() => {
                console.log('✅ All users saved to Firestore');
            })
            .catch((error) => {
                console.error('❌ Error saving users to Firestore:', error);
            });
    }
}

// Add Firestore save function for transactions
function saveTransactionsToFirebase(transactions) {
    if (typeof isFirestoreEnabled !== 'undefined' && isFirestoreEnabled && typeof db !== 'undefined') {
        // Save all transactions to Firestore
        const batch = db.batch();
        transactions.forEach(transaction => {
            const transactionRef = db.collection('transactions').doc(transaction.id.toString());
            batch.set(transactionRef, transaction);
        });
        
        batch.commit()
            .then(() => {
                console.log('✅ All transactions saved to Firestore');
            })
            .catch((error) => {
                console.error('❌ Error saving transactions to Firestore:', error);
            });
    }
}