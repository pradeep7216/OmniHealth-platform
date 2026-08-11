# Smart Health BLE Wearable SDK & Integration Guide

This directory houses a production-ready Android Bluetooth Low Energy (BLE) smartwatch integration module for the Smart Health Prediction ecosystem. It includes local database caching, Hilt injection, Material 3 Compose layouts, and automatic background synchronization via WorkManager.

---

## Technical Architecture

The module utilizes MVVM (Model-View-ViewModel) architecture aligned with Android Jetpack guidelines:

* **BleManager:** Interacts directly with Android's BLE framework (`BluetoothLeScanner` and `BluetoothGattCallback`), discovering standard profiles (Heart Rate service `0x180D`, Battery service `0x180F`) and parsing custom registers.
* **Room DB Caching:** Unsynced biometrics are saved locally (`HealthDataEntity` / `HealthDataDao`) to prevent data loss in offline states.
* **WorkManager Sync Engine:** A persistent background job running on a 15-minute sync interval. It checks network constraints and utilizes an exponential backoff retry mechanism.
* **Retrofit REST API:** Synchronizes health logs to `/api/wearable/sync` in the Node.js backend.

---

## File Directory Map

```
android-wearable-sdk/
├── settings.gradle.kts           # Gradle project definition
├── build.gradle.kts              # Global plugins configuration
├── gradle.properties             # Build config and AndroidX mappings
└── app/
    ├── build.gradle.kts          # Dependencies mapping (Compose, Hilt, Room, Retrofit)
    └── src/main/
        ├── AndroidManifest.xml   # BLE hardware triggers, services and sync permissions
        └── java/com/smarthealth/ble/
            ├── WearableApplication.kt # Startup app class configuring Hilt WorkManager
            ├── di/               # NetworkModule, DatabaseModule, BluetoothModule
            ├── data/
            │   ├── local/        # Room database schemas, tables, and access objects
            │   ├── remote/       # Retrofit HTTP payload schemas and endpoints
            │   └── repository/   # Repository abstraction syncing BLE and DB logs
            ├── ble/
            │   ├── BleManager.kt # Core scan and GATT connection state machine
            │   └── BleUUIDs.kt   # Standard GATT and vendor register UUID mappings
            ├── worker/
            │   └── SyncWorker.kt # Background worker batch-syncing logs to Express backend
            ├── utils/
            │   ├── BleParser.kt  # Custom byte-array translators mapping HR and battery
            │   └── PermissionManager.kt # Dynamic launcher handling Android 12+ BLE permission rules
            └── ui/
                ├── MainActivity.kt # Permission callbacks, navigation structure
                ├── screens/
                │   ├── ScannerScreen.kt # Compose view listing available wearables
                │   └── DashboardScreen.kt # Live M3 cards, battery, and Canvas graphs
                └── viewmodel/
                    ├── BluetoothViewModel.kt # Manage device pairing states
                    └── DashboardViewModel.kt # Handle live telemetry and auto-log schedulers
```

---

## BLE Bluetooth Permissions (Android 12+)

The app manages legacy and new permission rules dynamically via `PermissionManager.kt`:

* **Android 11 & Below:** Demands `ACCESS_FINE_LOCATION` and standard legacy `BLUETOOTH`/`BLUETOOTH_ADMIN` values.
* **Android 12+ (API 31):** Uses `BLUETOOTH_SCAN` (with `neverForLocation` flag) and `BLUETOOTH_CONNECT` to bypass background location lookups.

---

## Backend Sync Configuration

The local Node.js backend listens for synchronization logs on:
* **Route:** `POST http://localhost:5000/api/wearable/sync` (Mapped to `10.0.2.2` in emulator builds).
* **Payload Format:**
  ```json
  {
    "userId": "user-123",
    "deviceId": "AA:BB:CC:DD:EE:FF",
    "timestamp": "2026-08-05T10:30:00Z",
    "heartRate": 72,
    "spo2": 98,
    "bloodPressure": {
      "systolic": 120,
      "diastolic": 80
    },
    "steps": 4850,
    "calories": 194,
    "battery": 88
  }
  ```
