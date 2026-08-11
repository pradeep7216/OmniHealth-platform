package com.smarthealth.ble.data.repository

import android.bluetooth.BluetoothDevice
import com.smarthealth.ble.ble.BleManager
import com.smarthealth.ble.data.local.HealthDataDao
import com.smarthealth.ble.data.local.HealthDataEntity
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class BluetoothRepositoryImpl @Inject constructor(
    private val bleManager: BleManager,
    private val healthDataDao: HealthDataDao
) : BluetoothRepository {

    override val scanResults: StateFlow<List<BluetoothDevice>> = bleManager.scanResults
    override val connectionState: StateFlow<BleManager.BleConnectionState> = bleManager.connectionState
    override val connectedDeviceName: StateFlow<String?> = bleManager.connectedDeviceName
    override val connectedDeviceId: StateFlow<String?> = bleManager.connectedDeviceId
    override val batteryLevel: StateFlow<Int?> = bleManager.batteryLevel
    override val liveHeartRate: SharedFlow<Int> = bleManager.liveHeartRate
    override val liveSpO2: StateFlow<Int?> = bleManager.liveSpO2
    override val liveSteps: StateFlow<Int?> = bleManager.liveSteps
    override val liveBloodPressure: StateFlow<Pair<Int, Int>?> = bleManager.liveBloodPressure
    override val firmwareVersion: StateFlow<String?> = bleManager.firmwareVersion

    override fun startScanning() {
        bleManager.startScan()
    }

    override fun stopScanning() {
        bleManager.stopScan()
    }

    override fun connectToDevice(address: String) {
        bleManager.connect(address)
    }

    override fun disconnectDevice() {
        bleManager.disconnect()
    }

    override suspend fun saveHealthLog(log: HealthDataEntity) {
        healthDataDao.insertLog(log)
    }

    override suspend fun getUnsyncedLogs(): List<HealthDataEntity> {
        return healthDataDao.getUnsyncedLogs()
    }

    override suspend fun markLogSynced(id: String) {
        healthDataDao.markAsSynced(id)
    }

    override fun getRecentLogs(): Flow<List<HealthDataEntity>> {
        return healthDataDao.getRecentLogsFlow()
    }
}
