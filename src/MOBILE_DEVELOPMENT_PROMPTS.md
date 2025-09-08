# PropertyHub Mobile Development Prompts

## Overview
This file contains comprehensive prompts and guidelines for developing and maintaining the PropertyHub React Native mobile application. Use these prompts when working with AI assistants or as reference for development tasks.

## Table of Contents
1. [App Architecture](#app-architecture)
2. [Core Features](#core-features)
3. [Development Prompts](#development-prompts)
4. [Common Tasks](#common-tasks)
5. [Troubleshooting](#troubleshooting)
6. [Integration Guidelines](#integration-guidelines)
7. [Testing Prompts](#testing-prompts)
8. [Deployment Prompts](#deployment-prompts)

## App Architecture

### Tech Stack
- **Framework**: React Native with Expo SDK 53
- **Navigation**: Expo Router with file-based routing
- **UI**: React Native Paper + Custom Components
- **State Management**: React Context + Hooks
- **Real-time**: WebSocket integration
- **Payments**: Paystack React Native SDK
- **Notifications**: Expo Notifications
- **Offline**: AsyncStorage + Redux Persist
- **Maps**: Expo Location + MapView
- **Authentication**: Secure Token Storage

### Directory Structure
```
mobile/
├── app/                    # Expo Router pages
│   ├── (auth)/            # Authentication screens
│   ├── (tabs)/            # Main tab navigation
│   └── _layout.tsx        # Root layout
├── src/
│   ├── components/        # Reusable components
│   ├── providers/         # Context providers
│   ├── services/          # API and business logic
│   ├── theme/            # Design system
│   ├── types/            # TypeScript definitions
│   └── utils/            # Helper functions
└── assets/               # Static assets
```

## Core Features

### 1. Property Marketplace
- **Browse Properties**: Infinite scroll with lazy loading
- **Advanced Search**: Filters, sorting, map integration
- **Property Details**: Image gallery, amenities, owner info
- **Favorites**: Save and sync across devices
- **Offline Support**: Cache property data

### 2. Real-time Chat System
- **End-to-End Encryption**: Secure messaging
- **Voice Messages**: Record and playback
- **File Sharing**: Images, documents, location
- **Push Notifications**: Real-time message alerts
- **Offline Queue**: Send messages when reconnected

### 3. Payment Integration
- **Paystack Integration**: Mobile-optimized checkout
- **Booking System**: Property reservations
- **Transaction History**: Payment tracking
- **Refund Management**: Automated processing
- **Receipt Generation**: PDF receipts

### 4. User Management
- **Authentication**: JWT token management
- **Profile Management**: User settings, preferences
- **Role-based Access**: User, Host, Manager, Admin
- **Biometric Auth**: Fingerprint/FaceID support
- **Multi-factor Auth**: SMS/Email verification

## Development Prompts

### 1. Adding New Features
```
When adding a new feature to the PropertyHub mobile app:

1. **Component Creation**: Create reusable components in src/components/
2. **Service Integration**: Add API calls to appropriate service files
3. **Type Safety**: Define TypeScript interfaces in src/types/
4. **Error Handling**: Implement comprehensive error boundaries
5. **Offline Support**: Consider offline functionality
6. **Performance**: Optimize for mobile (lazy loading, caching)
7. **Accessibility**: Add accessibility labels and hints
8. **Testing**: Write unit and integration tests

Example prompt:
"Create a new property comparison feature for the PropertyHub mobile app that allows users to compare up to 3 properties side-by-side. Include offline support, proper TypeScript types, and integrate with the existing PropertyService."
```

### 2. UI/UX Development
```
For UI/UX improvements:

1. **Design System**: Use React Native Paper theme consistently
2. **Mobile-First**: Design for thumb navigation
3. **Platform Differences**: Handle iOS/Android differences
4. **Dark Mode**: Support system theme preferences
5. **Animation**: Use React Native Reanimated for smooth animations
6. **Gestures**: Implement intuitive touch interactions
7. **Loading States**: Provide feedback for all async operations

Example prompt:
"Improve the property card component in the PropertyHub mobile app with smooth animations, better touch feedback, and enhanced accessibility. Ensure consistency with the Paper design system and support for dark mode."
```

### 3. Performance Optimization
```
For performance improvements:

1. **Memory Management**: Optimize image loading and caching
2. **Bundle Size**: Analyze and reduce app size
3. **Startup Time**: Minimize initial load time
4. **List Performance**: Use FlatList for large datasets
5. **Network**: Implement proper caching strategies
6. **Battery**: Optimize location and background tasks

Example prompt:
"Optimize the property list performance in PropertyHub mobile app by implementing virtual scrolling, image lazy loading, and proper memory management for large datasets (1000+ properties)."
```

## Common Tasks

### 1. Adding New Screens
```markdown
# Task: Add New Screen

**Prompt**: Create a new screen for [feature] in the PropertyHub mobile app.

**Requirements**:
- File-based routing with Expo Router
- Proper navigation integration
- Consistent UI with design system
- Error handling and loading states
- TypeScript interfaces
- Accessibility support

**Files to create/modify**:
- `app/[screen-name].tsx` - Main screen component
- `src/types/[feature].ts` - Type definitions
- `src/services/[feature]Service.ts` - API integration
- `src/components/[Feature]Components.tsx` - Reusable components
```

### 2. WebSocket Integration
```markdown
# Task: Real-time Feature

**Prompt**: Add real-time functionality to [feature] using WebSocket connection.

**Requirements**:
- Use existing WebSocketProvider
- Handle connection states (connecting, connected, disconnected)
- Implement message queuing for offline scenarios
- Add proper error handling and reconnection logic
- Update UI in real-time
- Maintain WebSocket connection across app states

**Integration points**:
- `src/providers/WebSocketProvider.tsx`
- `src/services/WebSocketService.ts`
- Real-time event handlers
```

### 3. Payment Features
```markdown
# Task: Payment Integration

**Prompt**: Implement [payment feature] using Paystack in PropertyHub mobile app.

**Requirements**:
- Use PaymentService for API calls
- Handle payment states (pending, success, failed)
- Implement proper error handling
- Store transaction history locally
- Send payment confirmations
- Handle payment webhooks
- Generate receipts

**Integration points**:
- `src/services/PaymentService.ts`
- `src/components/PaymentScreen.tsx`
- Paystack React Native SDK
```

## Troubleshooting

### 1. Build Issues
```markdown
# Common Build Problems

**Metro bundler issues**:
- Clear cache: `npx expo start --clear`
- Reset Metro: `npx expo start --reset-cache`
- Check package.json dependencies

**Native module issues**:
- Rebuild app: `npx expo run:ios` or `npx expo run:android`
- Check Expo SDK compatibility
- Verify native dependencies

**TypeScript errors**:
- Check type definitions in src/types/
- Verify import paths
- Update TypeScript configuration
```

### 2. Performance Issues
```markdown
# Performance Debugging

**Slow app startup**:
- Profile bundle size
- Check lazy loading implementation
- Optimize initial renders

**Memory leaks**:
- Check useEffect cleanup
- Verify WebSocket disconnections
- Monitor image caching

**Slow navigation**:
- Profile navigation stack
- Check component re-renders
- Optimize list components
```

### 3. Real-time Issues
```markdown
# WebSocket Debugging

**Connection issues**:
- Check WebSocket URL configuration
- Verify network connectivity
- Check authentication tokens

**Message delivery**:
- Check message queuing
- Verify event handlers
- Test offline scenarios

**Performance**:
- Monitor connection count
- Check message frequency
- Optimize payload size
```

## Integration Guidelines

### 1. Web App Synchronization
```markdown
# Syncing with Web App

**Data consistency**:
- Use same API endpoints
- Maintain consistent data models
- Implement proper caching strategies
- Handle offline synchronization

**Authentication**:
- Share JWT tokens securely
- Implement token refresh
- Handle cross-device sessions

**Real-time features**:
- Use same WebSocket server
- Maintain message compatibility
- Sync chat history
```

### 2. Backend Integration
```markdown
# Backend Services

**API Integration**:
- Base URL: From environment configuration
- Authentication: JWT tokens in headers
- Error handling: Consistent error responses
- Caching: Implement request/response caching

**WebSocket Integration**:
- Server: `ws://localhost:3001` (development)
- Authentication: Token-based connection
- Events: Property updates, chat messages, notifications
- Reconnection: Automatic with exponential backoff
```

## Testing Prompts

### 1. Unit Testing
```markdown
# Unit Test Prompt

Create comprehensive unit tests for [component/service] in PropertyHub mobile app:

**Requirements**:
- Test all public methods/props
- Mock external dependencies
- Test error scenarios
- Verify accessibility
- Test async operations
- Coverage should be >80%

**Tools**: Jest, React Native Testing Library
```

### 2. Integration Testing
```markdown
# Integration Test Prompt

Create integration tests for [feature] flow in PropertyHub mobile app:

**Requirements**:
- Test complete user flows
- Mock API responses
- Test offline scenarios
- Verify navigation
- Test real-time updates
- Performance testing

**Tools**: Detox, Jest, React Native Testing Library
```

### 3. E2E Testing
```markdown
# E2E Test Prompt

Create end-to-end tests for [critical user journey]:

**Requirements**:
- Test on both iOS and Android
- Test different device sizes
- Verify payment flows
- Test push notifications
- Test offline functionality
- Performance benchmarks

**Tools**: Detox, Appium
```

## Deployment Prompts

### 1. Expo Go Development
```markdown
# Development Deployment

**Prompt**: Deploy PropertyHub mobile app updates to Expo Go for testing.

**Steps**:
1. Update app.json version
2. Test on multiple devices
3. Verify all features work
4. Check performance metrics
5. Deploy: `npx expo publish`
6. Share QR code with testers

**Testing checklist**:
- Authentication flow
- Property browsing
- Chat functionality
- Payment integration
- Push notifications
- Offline support
```

### 2. Production Build
```markdown
# Production Deployment

**Prompt**: Prepare PropertyHub mobile app for production release.

**Requirements**:
- Build optimized bundles
- Configure production environment
- Set up app store metadata
- Test on physical devices
- Performance profiling
- Security audit

**Commands**:
- iOS: `npx expo build:ios`
- Android: `npx expo build:android`

**Checklist**:
- App signing configured
- Environment variables set
- API endpoints updated
- Analytics configured
- Crash reporting enabled
```

### 3. App Store Submission
```markdown
# App Store Submission

**Prompt**: Submit PropertyHub mobile app to app stores.

**iOS App Store**:
- Configure App Store Connect
- Upload build via Transporter
- Complete app metadata
- Submit for review

**Google Play Store**:
- Configure Play Console
- Upload AAB file
- Complete store listing
- Submit for review

**Requirements**:
- App screenshots (all device sizes)
- App description and keywords
- Privacy policy link
- Terms of service
- Age rating certification
```

## AI Assistant Usage

### 1. Code Generation
```markdown
# Code Generation Prompt Template

Generate [component/feature] for PropertyHub mobile app with:

**Context**: PropertyHub is an Airbnb-style real estate marketplace
**Platform**: React Native with Expo SDK 53
**UI**: React Native Paper design system
**Architecture**: File-based routing, Context providers, TypeScript
**Features**: Real-time chat, payments, offline support

**Requirements**:
- TypeScript with proper interfaces
- Error handling and loading states  
- Accessibility support
- Responsive design
- Integration with existing services
- Offline functionality (if applicable)
- Performance optimized

**Code style**: 
- Functional components with hooks
- Descriptive variable names
- Comprehensive comments
- Consistent formatting
```

### 2. Debugging Assistance
```markdown
# Debugging Prompt Template

Help debug [issue] in PropertyHub mobile app:

**Environment**: 
- Platform: iOS/Android
- Expo SDK: 53
- React Native version: [version]
- Device: [device info]

**Issue**: [Detailed description]
**Steps to reproduce**: [Steps]
**Expected behavior**: [Expected]
**Actual behavior**: [Actual]
**Error messages**: [Errors]

**Code context**: [Relevant code snippets]
**Recent changes**: [What changed recently]

**Need help with**:
- Root cause analysis
- Solution implementation
- Prevention strategies
- Performance optimization
```

### 3. Feature Planning
```markdown
# Feature Planning Prompt

Plan implementation of [feature] for PropertyHub mobile app:

**Feature requirements**: [Detailed requirements]
**User stories**: [User scenarios]
**Technical constraints**: [Limitations]
**Integration points**: [External systems]

**Please provide**:
- Technical architecture
- Component breakdown
- Data flow diagram
- API requirements
- Testing strategy
- Implementation timeline
- Risk assessment

**Consider**:
- Mobile UX best practices
- Performance implications
- Offline functionality
- Cross-platform compatibility
- Accessibility requirements
```

## Quick Reference

### Environment Setup
```bash
# Install dependencies
cd mobile && npm install

# Start development server
npx expo start

# Run on specific platform
npx expo run:ios
npx expo run:android

# Clear cache
npx expo start --clear
```

### Useful Commands
```bash
# Type checking
npx tsc --noEmit

# Linting
npx eslint . --ext .ts,.tsx

# Testing
npm test

# Build production
npx expo build:ios
npx expo build:android

# Publish to Expo
npx expo publish
```

### Key Files
- `mobile/app.json` - App configuration
- `mobile/app/_layout.tsx` - Root layout
- `mobile/src/providers/` - Context providers
- `mobile/src/services/` - API services
- `mobile/src/types/index.ts` - Type definitions

## Best Practices

1. **Always use TypeScript** - Define proper interfaces
2. **Handle offline scenarios** - Cache data locally
3. **Optimize for mobile** - Consider battery, memory, network
4. **Test on real devices** - Don't rely only on simulators
5. **Follow platform guidelines** - iOS HIG, Material Design
6. **Implement proper error handling** - User-friendly error messages
7. **Use React Native Paper** - Consistent UI components
8. **Profile performance regularly** - Monitor bundle size, memory
9. **Document complex logic** - Help future developers
10. **Keep dependencies updated** - Security and performance

## Support

For additional help:
- Check `mobile/README.md` for setup instructions
- Review `EXPO_SDK_53_UPDATE.md` for migration notes
- Consult React Native and Expo documentation
- Test changes on both iOS and Android platforms

---

**Last Updated**: January 2024
**App Version**: 3.0.0
**Expo SDK**: 53
**React Native**: 0.73.x