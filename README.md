# Floating Clipboard - Android App

An Android-only React Native application that provides quick clipboard access through a floating overlay button.

## Features

- ✅ **Floating Overlay Button**: A draggable bubble that stays on top of other apps
- ✅ **Quick Data Access**: Store up to 50+ data items (name, phone, vehicle number, etc.)
- ✅ **One-Tap Copy**: Tap the floating button from any app to copy data to clipboard
- ✅ **Bottom Sheet UI**: Clean, intuitive interface for selecting data
- ✅ **Persistent Storage**: Data is saved locally using AsyncStorage
- ✅ **Easy Management**: Add, edit, and delete data items from the main app

## How It Works

1. **Setup**: Add your frequently used data (name, phone number, vehicle number, etc.) in the app
2. **Activate**: Start the floating button service (requires overlay permission)
3. **Use Anywhere**: The floating button appears on top of all apps
4. **Quick Copy**: Tap the floating button → Select data → It's copied to clipboard → Paste anywhere

## Prerequisites

- Node.js >= 20
- Android SDK
- React Native development environment set up
- An Android device or emulator

## Installation

1. **Navigate to the project folder**:
   ```bash
   cd /Users/amanrawat/Personal/reactnative/FloatingClipboard
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start Metro bundler**:
   ```bash
   npm start
   ```

4. **Run on Android** (in a new terminal):
   ```bash
   npm run android
   ```

## First-Time Setup

1. **Grant Overlay Permission**:
   - When you first tap "Start Floating Button", the app will request overlay permission
   - Tap "Grant Permission" and enable "Display over other apps"
   - Return to the app and tap "Start Floating Button" again

2. **Add Your Data**:
   - Tap "+ Add New" to create data items
   - Enter a label (e.g., "Phone Number", "Email", "Vehicle Plate")
   - Enter the value (the actual data to copy)
   - Tap "Save"

3. **Start Using**:
   - Tap "▶️ Start Floating Button"
   - Minimize the app
   - You'll see a blue circular button on your screen
   - Drag it anywhere you like

## Usage

### From Other Apps:

1. Open any app (WhatsApp, Gmail, Browser, etc.)
2. Tap on a text input field
3. Tap the floating blue button
4. Select the data you want to copy
5. The data is copied to clipboard
6. Paste it into the input field

### Managing Data:

- **Add**: Tap "+ Add New" button
- **Edit**: Tap "Edit" on any data item
- **Delete**: Tap "Delete" on any data item
- **Stop Service**: Tap "🛑 Stop Floating Button" to remove the overlay

## Project Structure

```
FloatingClipboard/
├── android/
│   └── app/
│       └── src/
│           └── main/
│               ├── java/com/floatingclipboard/
│               │   ├── FloatingBubbleService.kt      # Foreground service for overlay
│               │   ├── FloatingBubbleModule.kt       # React Native bridge
│               │   ├── FloatingBubblePackage.kt      # Native module package
│               │   ├── MainActivity.kt               # Main activity
│               │   └── MainApplication.kt            # Application class
│               └── res/
│                   ├── layout/
│                   │   └── floating_bubble.xml       # Bubble layout
│                   └── drawable/
│                       ├── bubble_background.xml     # Bubble background
│                       └── bubble_icon.xml           # Bubble icon
├── src/
│   ├── App.tsx                                       # Main React component
│   ├── components/
│   │   └── DataBottomSheet.tsx                       # Bottom sheet component
│   ├── modules/
│   │   └── FloatingBubbleModule.ts                   # Native module TypeScript interface
│   └── services/
│       └── DataService.ts                            # Data storage service
├── App.tsx                                           # Root component
├── package.json
└── README.md
```

## Key Technologies

- **React Native 0.83.1**: Core framework
- **Kotlin**: Native Android code
- **@gorhom/bottom-sheet**: Bottom sheet UI component
- **@react-native-async-storage/async-storage**: Local data storage
- **@react-native-clipboard/clipboard**: Clipboard operations
- **react-native-reanimated**: Smooth animations
- **react-native-gesture-handler**: Touch gestures

## Permissions

- **SYSTEM_ALERT_WINDOW**: Required for displaying overlay window
- **FOREGROUND_SERVICE**: Required for running persistent service
- **FOREGROUND_SERVICE_SPECIAL_USE**: Android 14+ requirement

## Important Notes

- ⚠️ **Android Only**: This app is designed specifically for Android
- ⚠️ **Overlay Permission**: Users must manually grant overlay permission
- ⚠️ **Battery**: The floating service runs as a foreground service to minimize battery impact
- ⚠️ **Data Limit**: While there's no hard limit, keeping it to ~50 items is recommended for performance

## Troubleshooting

### Floating button not appearing:
1. Check if overlay permission is granted in Settings > Apps > FloatingClipboard > Display over other apps
2. Make sure the service is started (green button shows "Stop Floating Button")
3. Try stopping and starting the service again

### App crashes on start:
1. Clean and rebuild: `cd android && ./gradlew clean && cd ..`
2. Run: `npm run android`

### Bottom sheet not opening:
1. Make sure you have data items added
2. Check that the app is still running in the background
3. Try reopening the app

## Building APK

To build a release APK:

```bash
cd android
./gradlew assembleRelease
```

The APK will be located at:
`android/app/build/outputs/apk/release/app-release.apk`

## Future Enhancements

- [ ] Categories/folders for organizing data
- [ ] Import/export data functionality
- [ ] Search functionality in bottom sheet
- [ ] Custom bubble colors and icons
- [ ] Quick edit from bottom sheet
- [ ] Usage statistics

## License

This project is open source and available for personal and commercial use.

## Support

For issues or questions, please create an issue in the project repository.
