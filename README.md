# Interswitch Pay - Demo App

A comprehensive fintech mobile application built with React Native and Expo, showcasing core payment and banking features relevant to Interswitch.

## 🚀 Features

### Core Functionality

1. **User Authentication**
   - Secure login system with session persistence
   - AsyncStorage for local authentication state
   - Protected routes with authentication guard

2. **Dashboard/Home Screen**
   - Real-time wallet balance display
   - Quick action buttons (Send Money, Scan QR, Receive, History)
   - Recent transactions preview
   - User profile access

3. **Send Money/Transfer**
   - Account number validation with real-time recipient name lookup
   - Amount input with quick selection buttons
   - Balance validation
   - Transaction description
   - Form validation and error handling
   - Haptic feedback for better UX

4. **QR Code Payment**
   - Camera-based QR code scanning
   - Real-time QR code detection
   - Amount input after scanning
   - Payment processing with validation

5. **Transaction History**
   - Complete transaction list with filtering
   - Filter by transaction type (All, Sent, Received, Payments, Deposits)
   - Filter by status (All, Completed, Pending, Failed)
   - Transaction details with dates, recipients, and references
   - Status badges and color-coded amounts

6. **Profile & Settings**
   - User profile information
   - Wallet and account details
   - Settings menu (Account, Security, Notifications, Help, About)
   - Sign out functionality

### Technical Features

- **State Management**: React Context API for global state (Auth, Wallet, Transactions)
- **Navigation**: Expo Router with file-based routing
- **Form Validation**: Real-time validation with user feedback
- **API Layer**: Mock API service layer demonstrating API integration patterns
- **Haptic Feedback**: Enhanced UX with haptic feedback on interactions
- **Dark Mode Support**: Automatic theme switching based on system preferences
- **TypeScript**: Full type safety throughout the application

## 📦 Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   # or
   npm run ios
   # or
   npm run android
   ```

3. Build for iOS Simulator (without Expo Go):
   ```bash
   npm run ios-build
   ```

## 🏗️ Project Structure

```
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx          # Dashboard/Home screen
│   │   ├── transactions.tsx   # Transaction history
│   │   └── _layout.tsx        # Tab navigation
│   ├── login.tsx              # Authentication screen
│   ├── send.tsx               # Send money screen
│   ├── qr-scan.tsx            # QR code scanner
│   ├── profile.tsx            # Profile & settings
│   └── _layout.tsx             # Root layout with providers
├── contexts/
│   ├── AuthContext.tsx        # Authentication state
│   ├── WalletContext.tsx      # Wallet balance state
│   └── TransactionContext.tsx # Transaction state
├── services/
│   └── api.ts                 # Mock API service layer
└── components/
    └── AuthGuard.tsx          # Route protection component
```

## 🔑 Demo Credentials

For the demo, you can use any email and password to log in. The authentication is mocked for demonstration purposes.

## 🎯 Key Implementation Highlights

### State Management
- Centralized state management using React Context
- Persistent authentication state with AsyncStorage
- Real-time wallet balance updates
- Transaction history management

### API Integration Pattern
- Service layer abstraction (`services/api.ts`)
- Async/await error handling
- Mock API responses for demonstration
- Ready for real API integration

### User Experience
- Haptic feedback on key interactions
- Loading states and activity indicators
- Form validation with real-time feedback
- Smooth navigation transitions
- Error handling with user-friendly messages

### Security Considerations
- Protected routes with authentication guard
- Secure storage for user data
- Input validation and sanitization
- Transaction amount validation

## 🛠️ Technologies Used

- **React Native** - Mobile framework
- **Expo** - Development platform
- **Expo Router** - File-based routing
- **TypeScript** - Type safety
- **Expo Camera** - QR code scanning
- **AsyncStorage** - Local data persistence
- **React Context API** - State management
- **Expo Haptics** - Haptic feedback

## 📱 Platform Support

- ✅ iOS (Simulator & Device)
- ✅ Android (Emulator & Device)
- ✅ Web (with limitations for camera features)

## 🎨 Design Features

- Modern, clean UI design
- Consistent color scheme and theming
- Responsive layouts
- Intuitive navigation
- Accessible components

## 🔮 Future Enhancements

- Real API integration
- Biometric authentication
- Push notifications
- Bill payments
- Airtime/data purchase
- Bank account linking
- Transaction search
- Export transaction history
- Multi-currency support

## 📝 Notes

This is a demo application built for interview preparation. All API calls are mocked, and the application demonstrates:
- Clean code architecture
- Best practices in React Native development
- State management patterns
- Form handling and validation
- Navigation patterns
- User experience considerations
- Security best practices

---

Built with ❤️ for Interswitch Interview Preparation
