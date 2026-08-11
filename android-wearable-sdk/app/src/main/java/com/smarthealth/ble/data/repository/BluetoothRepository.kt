package com.smarthealth.ble.data.repository

import android.bluetooth.BluetoothDevice
import com.smarthealth.ble.ble.BleManager
import com.smarthealth.ble.data.local.HealthDataEntity
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow

interface BluetoothRepository {
    val scanResults: StateFlow<List<BluetoothDevice>>
    val connectionState: StateFlow<BleManager.BleConnectionState>
    val connectedDeviceName: StateFlow<String?>
    val connectedDeviceId: StateFlow<String?>
    val batteryLevel: StateFlow<Int?>
    val liveHeartRate: SharedFlow<Int>
    val liveSpO2: StateFlow<Int?>
    val liveSteps: StateFlow<Int?>
    val liveBloodPressure: StateFlow<Pair<Int, Int>?>
    val firmwareVersion: StateFlow<String?>

    fun startScanning()
    fun stopScanning()
    fun connectToDevice(address: String)
    fun disconnectDevice()

    suspend fun saveHealthLog(log: HealthDataEntity)
    suspend fun getUnsyncedLogs(): List<HealthDataEntity>
    suspend fun markLogSynced(id: String)
    fun getRecentLogs(): Flow<List<HealthDataEntity>>
}
