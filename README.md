# 🚧 SpeedBreaker Alert

A real-time mobile application that **automatically detects speed breakers, curves, and road anomalies** using smartphone sensors and alerts nearby drivers. Built with **React Native (Expo)** and **Firebase Firestore** for crowdsourced road safety.

---

## 📱 Features

- **Automatic Detection** — Uses accelerometer and gyroscope data to classify road events in real-time:
  - 🔴 **Speed Breakers** — Detected via sudden vertical acceleration spikes
  - 🟡 **Curves** — Detected via gyroscope rotation thresholds
  - 🟠 **Curves with Bumps** — Combined acceleration + rotation anomalies
- **Live Map View** — Displays detected hazards on an interactive map with custom animated markers
- **Crowdsourced Data** — All detections are synced to Firebase Firestore in real-time, so every user benefits from others' reports
- **Haptic Feedback** — Vibration alerts when a road event is detected
- **Sensor HUD** — Live overlay showing raw accelerometer and gyroscope readings
- **Speed-Gated Detection** — Only triggers alerts when the vehicle is moving above a minimum speed threshold (prevents false positives while stationary)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | React Native (Expo SDK 54) |
| **Navigation** | Expo Router (file-based routing) |
| **Maps** | `react-native-maps` |
| **Sensors** | `expo-sensors` (Accelerometer, Gyroscope) |
| **Location** | `expo-location` (GPS tracking) |
| **Haptics** | `expo-haptics` |
| **Backend** | Firebase Firestore (real-time sync) |
| **Build** | EAS Build |

---

## 📂 Project Structure

```
speedbreaker-alert/
├── app/
│   ├── App.js              # Main app — map view, sensor fusion, event detection
│   ├── CustomMarker.js     # Animated map markers with SVG icons
│   ├── EventAlert.js       # Slide-up alert card with progress bar animation
│   └── SensorHud.js        # Live sensor data overlay (accelerometer + gyroscope)
├── firebase.js             # Firebase configuration and Firestore initialization
├── index.js                # App entry point
├── app.json                # Expo configuration
├── eas.json                # EAS Build profiles
├── assets/                 # Icons, splash screens, and images
└── package.json            # Dependencies and scripts
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npm install -g expo-cli`)
- An Android/iOS device or emulator

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/speedbreaker-alert.git
   cd speedbreaker-alert
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**  
   Update `firebase.js` with your own Firebase project credentials, and place your `google-services.json` (Android) in the project root.

4. **Start the development server**
   ```bash
   npx expo start
   ```

5. **Run on device**
   - Scan the QR code with [Expo Go](https://expo.dev/go), or
   - Press `a` for Android emulator / `i` for iOS simulator

---

## ⚙️ How It Works

1. **Sensor Fusion** — The app samples the accelerometer and gyroscope at 100ms intervals
2. **Classification Logic** — Each sample is evaluated against thresholds:
   - High acceleration + Low rotation → **Speed Breaker**
   - Low acceleration + High rotation → **Curve**
   - High acceleration + High rotation → **Curve with Bump**
3. **Debouncing** — A 4-second cooldown prevents duplicate detections for the same event
4. **Speed Gate** — Detection only activates above 3 m/s (~10.8 km/h) to avoid false positives
5. **Cloud Sync** — Confirmed events are pushed to Firestore and instantly appear on all connected devices

---

## 🔧 Configuration

Key thresholds can be adjusted in `app/App.js`:

| Parameter | Default | Description |
|-----------|---------|-------------|
| `MIN_SPEED_THRESHOLD` | `3` (m/s) | Minimum vehicle speed to enable detection |
| `bumpThresh` | `1.8` | Accelerometer magnitude threshold |
| `curveThresh` | `2.5` | Gyroscope magnitude threshold |
| Cooldown | `4000` ms | Minimum time between detections |

---

## 📋 Permissions

The app requires the following permissions:

- `ACCESS_FINE_LOCATION` — High-accuracy GPS for map and speed tracking
- `ACCESS_COARSE_LOCATION` — Fallback location access
- `FOREGROUND_SERVICE` — Background location tracking while navigating

---

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ for safer roads
</p>
