package com.smarthealth.ble.ble

import java.util.UUID

object BleUUIDs {
    // ─── Standard GATT Services ───
    val HEART_RATE_SERVICE: UUID = UUID.fromString("0000180d-0000-1000-8000-00805f9b34fb")
    val BATTERY_SERVICE: UUID = UUID.fromString("0000180f-0000-1000-8000-00805f9b34fb")
    val DEVICE_INFORMATION_SERVICE: UUID = UUID.fromString("0000180a-0000-1000-8000-00805f9b34fb")

    // ─── Standard GATT Characteristics ───
    val HEART_RATE_MEASUREMENT: UUID = UUID.fromString("00002a37-0000-1000-8000-00805f9b34fb")
    val BATTERY_LEVEL: UUID = UUID.fromString("00002a19-0000-1000-8000-00805f9b34fb")
    val FIRMWARE_REVISION_STRING: UUID = UUID.fromString("00002a26-0000-1000-8000-00805f9b34fb")
    val MANUFACTURER_NAME_STRING: UUID = UUID.fromString("00002a29-0000-1000-8000-00805f9b34fb")

    // ─── Vendor Placeholders for Custom Health Services (Wearable Specific) ───
    // Commercial smartwatches use proprietary UUIDs for steps/SpO2/BP unless integrated via specialized SDKs.
    // These placeholder UUIDs represent where vendors mount custom characteristic read/write interfaces.
    val CUSTOM_BLOOD_OXYGEN_SERVICE: UUID = UUID.fromString("0000ffd0-0000-1000-8000-00805f9b34fb")
    val CUSTOM_BLOOD_OXYGEN_MEASUREMENT: UUID = UUID.fromString("0000ffd1-0000-1000-8000-00805f9b34fb")

    val CUSTOM_STEP_COUNT_SERVICE: UUID = UUID.fromString("0000ffe0-0000-1000-8000-00805f9b34fb")
    val CUSTOM_STEP_COUNT_MEASUREMENT: UUID = UUID.fromString("0000ffe1-0000-1000-8000-00805f9b34fb")

    val CUSTOM_BLOOD_PRESSURE_SERVICE: UUID = UUID.fromString("00001810-0000-1000-8000-00805f9b34fb")
    val CUSTOM_BLOOD_PRESSURE_MEASUREMENT: UUID = UUID.fromString("00002a4f-0000-1000-8000-00805f9b34fb")
    
    // Client Characteristic Configuration Descriptor (CCCD) used to enable/disable notifications
    val CCCD_DESCRIPTOR: UUID = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb")
}
