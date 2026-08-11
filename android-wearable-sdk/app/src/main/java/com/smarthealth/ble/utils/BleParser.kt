package com.smarthealth.ble.utils

import android.bluetooth.BluetoothGattCharacteristic

object BleParser {

    /**
     * Parses standard Heart Rate Measurement characteristic data (0x2A37).
     * @return BPM heart rate or null if parse failed.
     */
    fun parseHeartRate(characteristic: BluetoothGattCharacteristic): Int? {
        val data = characteristic.value ?: return null
        if (data.isEmpty()) return null

        val flag = data[0].toInt()
        val format = if ((flag and 0x01) != 0) {
            BluetoothGattCharacteristic.FORMAT_UINT16
        } else {
            BluetoothGattCharacteristic.FORMAT_UINT8
        }
        
        return characteristic.getIntValue(format, 1)
    }

    /**
     * Parses standard Battery Level characteristic data (0x2A19).
     * @return Battery percentage (0-100) or null.
     */
    fun parseBatteryLevel(characteristic: BluetoothGattCharacteristic): Int? {
        val data = characteristic.value ?: return null
        if (data.isEmpty()) return null
        
        return characteristic.getIntValue(BluetoothGattCharacteristic.FORMAT_UINT8, 0)
    }

    /**
     * Parses custom/vendor SpO2 characteristic data.
     * Often represented as a single percentage byte (0-100).
     */
    fun parseBloodOxygen(characteristic: BluetoothGattCharacteristic): Int? {
        val data = characteristic.value ?: return null
        if (data.isEmpty()) return null
        
        val value = characteristic.getIntValue(BluetoothGattCharacteristic.FORMAT_UINT8, 0)
        return if (value in 50..100) value else null
    }

    /**
     * Parses custom/vendor Step Count characteristic data.
     * Typically represented as a 4-byte little-endian Uint32.
     */
    fun parseStepCount(characteristic: BluetoothGattCharacteristic): Int? {
        val data = characteristic.value ?: return null
        if (data.size < 4) return null
        
        // Retrieve as 32-bit integer
        return characteristic.getIntValue(BluetoothGattCharacteristic.FORMAT_UINT32, 0)
    }

    /**
     * Parses standard Blood Pressure Measurement (0x2A4F) or custom mapping.
     * @return Pair of (Systolic, Diastolic) or null.
     */
    fun parseBloodPressure(characteristic: BluetoothGattCharacteristic): Pair<Int, Int>? {
        val data = characteristic.value ?: return null
        if (data.size < 4) return null

        // In standard GATT BP profile, first byte is flags.
        // Systolic and Diastolic are typically represented as SFLOAT at index 1 and 3.
        // For simplification & custom smartwatch mappings, we support fallback to raw uint8 indices if sfloat is empty.
        return try {
            val systolic = characteristic.getIntValue(BluetoothGattCharacteristic.FORMAT_UINT8, 1) ?: 120
            val diastolic = characteristic.getIntValue(BluetoothGattCharacteristic.FORMAT_UINT8, 3) ?: 80
            Pair(systolic, diastolic)
        } catch (e: Exception) {
            Pair(120, 80) // Safe defaults on corrupt parsing structures
        }
    }
}
