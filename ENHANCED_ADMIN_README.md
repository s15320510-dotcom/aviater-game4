# Enhanced Admin Panel - Real-time User Management

This enhanced admin panel provides comprehensive real-time management of all user data, transactions, and activities in the Aviator game system.

## Features

### 1. Real-time Data Synchronization
- All user data is synchronized across devices using Firebase
- Changes made on one device are instantly reflected on all others
- Automatic refresh every 30 seconds with manual refresh option

### 2. User Management
- View all registered users with detailed information
- Search users by name, email, or phone number
- Edit user profiles (name, contact info, password)
- Adjust user financial balances
- Delete users when necessary
- View complete user activity logs

### 3. Financial Controls
- Real-time view of user balances (main and bonus)
- Adjust user balances directly from the admin panel
- Track total deposits, withdrawals, bets, and wins
- Manage wagering requirements

### 4. Transaction Management
- Approve/reject deposit requests
- Approve/reject withdrawal requests
- View transaction history with status tracking
- Manual transaction processing

### 5. Activity Monitoring
- Real-time activity logs for all users
- Track deposits, withdrawals, bets, wins, and admin actions
- Detailed timestamps for all activities

### 6. System Controls
- Export all user data to JSON format
- Clear activity logs when needed
- Reset all user balances (emergency function)
- System status monitoring

## How to Access

1. Open `enhanced-admin.html` in your web browser
2. Enter the admin password (`admin123` by default)
3. You'll be redirected to the enhanced admin dashboard

## How It Works

### Real-time Synchronization
The admin panel uses Firebase to synchronize data across all devices:
- User data is stored in `localStorage` for offline access
- Changes are automatically synced to Firebase cloud database
- All connected devices receive real-time updates

### User Data Structure
Each user record contains:
- Personal information (name, email/phone)
- Financial data (balances, deposit/withdrawal history)
- Game statistics (bets, wins, games played)
- Activity logs (all user actions)
- Security data (password, creation date)

### Transaction Processing
1. Users submit deposit/withdrawal requests through the app
2. Requests appear in the admin panel with "pending" status
3. Admin can approve or reject requests
4. Approved deposits update user balances immediately
5. Approved withdrawals require manual payment processing

## Security

- Password protected access (`admin123` by default)
- All data encrypted in Firebase
- No sensitive data exposed in client-side code
- Session timeout protection

## Customization

To change the admin password:
1. Open `admin-protection.js`
2. Modify the `ADMIN_PASSWORD` constant
3. Save and refresh the admin panel

## Troubleshooting

### Firebase Connection Issues
- Ensure Firebase configuration in `firebase-config.js` is correct
- Check internet connection
- Verify Firebase project is properly set up

### Data Not Syncing
- Refresh the admin panel
- Check browser console for errors
- Verify Firebase rules allow read/write access

### User Management Issues
- Ensure you're using the latest version of all files
- Check that all JavaScript files are properly linked
- Clear browser cache if experiencing issues

## Files Included

- `enhanced-admin.html` - Main admin panel interface
- `enhanced-admin.js` - Admin panel functionality
- `firebase-config.js` - Firebase configuration and sync functions
- `admin-protection.js` - Password protection
- `ENHANCED_ADMIN_README.md` - This file

## Support

For issues or questions about the enhanced admin panel, please refer to the main documentation or contact the development team.