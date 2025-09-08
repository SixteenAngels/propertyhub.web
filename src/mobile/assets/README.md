# PropertyHub Mobile Assets

This directory contains the required assets for the PropertyHub mobile application.

## Required Assets

You need to add the following files to this directory:

### App Icons
- `icon.png` - App icon (1024x1024 px)
- `adaptive-icon.png` - Android adaptive icon foreground (1024x1024 px)
- `favicon.png` - Web favicon (32x32 px)

### Splash Screen
- `splash.png` - Splash screen image (1242x2436 px recommended)

### Notifications
- `notification-icon.png` - Notification icon (96x96 px)

## How to Create Icons

### App Icon (icon.png)
- Size: 1024x1024 pixels
- Format: PNG with transparency
- Content: PropertyHub logo with "PH" text on colored background
- Recommended background: Primary color (#030213)

### Adaptive Icon (adaptive-icon.png)
- Size: 1024x1024 pixels
- Format: PNG with transparency
- Content: Same as app icon but optimized for Android's adaptive icon system
- Keep important content within safe area (center 768x768 px)

### Splash Screen (splash.png)
- Size: 1242x2436 pixels (iPhone X resolution)
- Format: PNG
- Content: PropertyHub logo centered on white background
- Background color should match app.json splash backgroundColor

### Notification Icon (notification-icon.png)
- Size: 96x96 pixels
- Format: PNG with transparency
- Content: Simple PropertyHub logo or "PH" monogram
- Should be monochrome/silhouette style for better visibility

## Quick Setup

If you don't have custom assets ready, you can:

1. **Use placeholder assets**: 
   - Download from Expo's asset library
   - Use online icon generators

2. **Create simple assets**:
   ```bash
   # Create a simple icon with ImageMagick
   convert -size 1024x1024 xc:"#030213" -gravity center -pointsize 400 -fill white -annotate +0+0 "PH" icon.png
   ```

3. **Use Expo's asset generation**:
   ```bash
   npx expo install expo-asset
   ```

## Asset Optimization

For production apps:
- Optimize PNG files with tools like TinyPNG
- Ensure all assets meet platform requirements
- Test icons on different devices and themes
- Verify splash screen displays correctly

## Platform Requirements

### iOS
- App Store icon: 1024x1024 px (automatically generated from icon.png)
- Various sizes generated automatically by Expo

### Android
- Adaptive icon support with foreground and background layers
- Various densities generated automatically
- Notification icons should follow Material Design guidelines

### Web
- Favicon for browser tab
- PWA icons generated from main icon

## Testing Assets

Test your assets by:
1. Running `npx expo start` and checking the app
2. Building a preview version with `eas build --profile preview`
3. Installing on physical devices to verify appearance
4. Checking different themes (light/dark mode)

## Asset Guidelines

- Use consistent branding across all assets
- Ensure readability at small sizes
- Follow platform-specific design guidelines
- Test on various screen densities
- Consider accessibility (contrast, clarity)

Note: Replace this README with actual asset files when ready for production.