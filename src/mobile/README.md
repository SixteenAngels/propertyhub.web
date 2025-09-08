# PropertyHub Mobile App

React Native mobile application for PropertyHub real estate marketplace built with **Expo SDK 53** and **React Native 0.73.6**.

## 🎯 **Latest Updates - Expo SDK 53**
- **Enhanced Performance** - Faster Metro bundler and improved app startup times
- **Better Developer Experience** - Improved error handling and debugging capabilities  
- **Updated Dependencies** - All packages updated to latest stable versions
- **Enhanced Permissions** - Better camera, location, and media library integration
- **Improved Notifications** - Better push notification handling and custom sounds

> 📖 **See [EXPO_SDK_53_UPDATE.md](./EXPO_SDK_53_UPDATE.md) for detailed information about the SDK 53 upgrade.**

## Features

### 🏠 Property Marketplace
- Browse and search properties with advanced filtering
- View detailed property information with high-quality images
- Save favorite properties and create wishlists
- Interactive property cards with ratings and pricing

### 💬 Real-time Communication
- Chat with property owners and agents
- Voice messaging support
- File and image sharing
- Push notifications for new messages

### 💳 Secure Payments
- Paystack payment integration
- Multiple payment methods (cards, mobile money, bank transfers)
- Secure transaction processing
- Payment history and receipts

### 📱 Mobile-First Features
- Native iOS and Android interface
- Offline support for browsing saved properties
- Push notifications for property updates
- Camera integration for property photos
- Location services for nearby properties

## Tech Stack

- **Framework**: React Native 0.73.6 with Expo SDK 53
- **Navigation**: React Navigation v6
- **State Management**: React Context + AsyncStorage
- **UI Components**: Custom components with React Native Paper
- **Icons**: Expo Vector Icons (Ionicons, Material Icons, Feather)
- **Notifications**: Expo Notifications
- **Storage**: AsyncStorage for local data persistence
- **Maps**: React Native Maps
- **Payments**: React Native Paystack WebView

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for iOS development)
- Android Studio/Emulator (for Android development)
- Expo Go app (for testing on physical devices)

### Installation

1. **Install dependencies**:
   ```bash
   cd mobile
   npm install
   ```

2. **Install Expo CLI globally** (if not already installed):
   ```bash
   npm install -g @expo/cli
   ```

3. **Copy environment variables**:
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables** in `.env`:
   ```env
   EXPO_PUBLIC_API_URL=http://your-backend-url
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY=your_paystack_key
   ```

### Running the App

#### Development Mode

1. **Start Expo development server**:
   ```bash
   npx expo start
   ```

2. **Run on specific platforms**:
   ```bash
   # iOS Simulator
   npx expo start --ios
   
   # Android Emulator
   npx expo start --android
   
   # Web browser
   npx expo start --web
   ```

3. **Test on physical device**:
   - Install Expo Go from App Store/Google Play
   - Scan the QR code displayed in terminal
   - Or use the Expo Go app to open the project

#### Using Device/Simulator

- **iOS**: Requires Xcode and iOS Simulator
- **Android**: Requires Android Studio and AVD
- **Physical Device**: Use Expo Go app to scan QR code

### Building for Production

#### Using EAS Build (Recommended)

1. **Install EAS CLI**:
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo**:
   ```bash
   eas login
   ```

3. **Configure build**:
   ```bash
   eas build:configure
   ```

4. **Build for specific platform**:
   ```bash
   # Build for both platforms
   eas build --platform all
   
   # Build for iOS only
   eas build --platform ios
   
   # Build for Android only
   eas build --platform android
   ```

#### Local Build (Alternative)

```bash
# Create production build
npx expo export

# Build native apps
npx expo run:ios --configuration Release
npx expo run:android --variant release
```

### App Store Deployment

1. **Build production version**:
   ```bash
   eas build --platform ios --profile production
   eas build --platform android --profile production
   ```

2. **Submit to stores**:
   ```bash
   # Submit to App Store
   eas submit --platform ios
   
   # Submit to Google Play
   eas submit --platform android
   ```

## Project Structure

```
mobile/
├── App.tsx                 # Main app component
├── app.json               # Expo configuration
├── package.json           # Dependencies and scripts
├── babel.config.js        # Babel configuration
├── metro.config.js        # Metro bundler configuration
├── tsconfig.json          # TypeScript configuration
├── eas.json              # EAS Build configuration
├── assets/               # App icons, splash screen, images
├── components/           # Reusable React Native components
├── screens/             # Screen components
├── services/            # API and WebSocket services
├── utils/               # Utility functions
├── types/               # TypeScript type definitions
└── hooks/               # Custom React hooks
```

## Key Components

### App.tsx
Main application component with:
- Authentication flow
- Navigation setup
- Property browsing
- Chat integration
- State management

### Core Features

1. **Authentication**
   - Email/password login and registration
   - Persistent user sessions with AsyncStorage
   - Social login integration ready

2. **Property Management**
   - Property listing with search and filters
   - Detailed property views with image galleries
   - Favorite properties with local storage
   - Contact property owners

3. **Real-time Chat**
   - WebSocket integration for real-time messaging
   - Property inquiry management
   - Push notifications for new messages

4. **Payment Integration**
   - Paystack payment processing
   - Multiple payment methods support
   - Transaction history and receipts

## Configuration

### Environment Variables

Required environment variables for production:

```env
# Backend Configuration
EXPO_PUBLIC_API_URL=https://your-api-domain.com
EXPO_PUBLIC_WEBSOCKET_URL=wss://your-websocket-domain.com

# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Payment Configuration
EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_your_live_key

# Maps Configuration
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key

# Push Notifications
EXPO_PUBLIC_PUSH_NOTIFICATIONS_ENABLED=true

# Production Settings
EXPO_PUBLIC_DEBUG_MODE=false
EXPO_PUBLIC_MOCK_PAYMENTS=false
```

### App Configuration (app.json)

Key configurations in `app.json`:
- App name, slug, and version
- Platform-specific settings (iOS/Android)
- Permissions for camera, location, notifications
- Splash screen and icon configuration
- Deep linking setup

## Testing

### Development Testing

1. **Test on Expo Go**:
   - Install Expo Go on your device
   - Scan QR code from development server
   - Test all features in real-time

2. **Test on Simulators**:
   ```bash
   # iOS Simulator
   npx expo start --ios
   
   # Android Emulator
   npx expo start --android
   ```

### Production Testing

1. **Create preview build**:
   ```bash
   eas build --profile preview --platform all
   ```

2. **Test with TestFlight (iOS)**:
   ```bash
   eas submit --platform ios --profile preview
   ```

3. **Test with Internal Testing (Android)**:
   ```bash
   eas submit --platform android --profile preview
   ```

## Features by Screen

### Home Screen
- Property search with real-time filtering
- Property cards with images, pricing, and details
- Pull-to-refresh functionality
- Infinite scroll for large property lists
- Empty states for no results

### Property Details
- Full-screen image galleries
- Comprehensive property information
- Owner details and verification badges
- Amenities and features listing
- Contact and booking actions

### Chat Screen
- Real-time messaging with property owners
- Property inquiry context
- Message timestamps and read receipts
- Empty states for new users

### Dashboard
- User profile information
- Property viewing statistics
- Quick actions for account management
- Settings and preferences access

## Performance Optimizations

- **Lazy Loading**: Images loaded on-demand
- **Caching**: AsyncStorage for offline data
- **Optimization**: FlatList for large property lists
- **Memory Management**: Proper cleanup of listeners
- **Bundle Size**: Code splitting and tree shaking

## Security Features

- **Input Validation**: All user inputs sanitized
- **Secure Storage**: Sensitive data encrypted
- **Authentication**: JWT token management
- **API Security**: Request/response validation
- **Payment Security**: PCI-compliant payment processing

## Troubleshooting

### Common Issues

1. **Metro bundler issues**:
   ```bash
   npx expo start --clear
   ```

2. **Package conflicts**:
   ```bash
   rm -rf node_modules
   npm install
   ```

3. **iOS build issues**:
   ```bash
   cd ios && pod install
   ```

4. **Android build issues**:
   ```bash
   npx expo run:android --clean
   ```

### Debug Mode

Enable debug mode in environment variables:
```env
EXPO_PUBLIC_DEBUG_MODE=true
```

This enables:
- Console logging for API calls
- Mock data for testing
- Development-specific features

## Contributing

1. Follow React Native and Expo best practices
2. Use TypeScript for type safety
3. Follow the existing code structure
4. Test on both iOS and Android
5. Update documentation for new features

## Support

For technical support:
- Check Expo documentation: https://docs.expo.dev/
- React Native documentation: https://reactnative.dev/
- PropertyHub specific issues: Contact development team

## License

PropertyHub Mobile App - Proprietary Software
© 2024 PropertyHub Team. All rights reserved.