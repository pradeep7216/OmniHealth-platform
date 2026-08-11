package com.smarthealth.ble.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.smarthealth.ble.ble.BleManager
import com.smarthealth.ble.data.local.HealthDataEntity
import com.smarthealth.ble.data.repository.BluetoothRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*
import javax.inject.Inject

@HiltViewModel
class DashboardViewModel @Inject constructor(
    private val repository: BluetoothRepository
) : ViewModel() {

    // Active connection states
    val connectionState: StateFlow<BleManager.BleConnectionState> = repository.connectionState
    val deviceName: StateFlow<String?> = repository.connectedDeviceName
    val deviceId: StateFlow<String?> = repository.connectedDeviceId
    val batteryLevel: StateFlow<Int?> = repository.batteryLevel
    val firmwareVersion: StateFlow<String?> = repository.firmwareVersion

    // Live streamed telemetry
    val heartRate: StateFlow<Int?> = repository.liveHeartRate
        .map { hr -> hr as Int? }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)
        
    val spo2: StateFlow<Int?> = repository.liveSpO2
    val steps: StateFlow<Int?> = repository.liveSteps
    val bloodPressure: StateFlow<Pair<Int, Int>?> = repository.liveBloodPressure

    // Database cached metrics logs for UI graphs
    val recentLogs: StateFlow<List<HealthDataEntity>> = repository.getRecentLogs()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private var databaseLogJob: Job? = null

    init {
        startLocalCachingScheduler()
    }

    /**
     * Start a periodic job that caches the latest live smartwatch reading into Room DB
     * every 60 seconds (for background sync triggers).
     */
    private fun startLocalCachingScheduler() {
        databaseLogJob?.cancel()
        databaseLogJob = viewModelScope.launch {
            while (true) {
                delay(60000) // Execute check every 60 seconds
                if (connectionState.value == BleManager.BleConnectionState.CONNECTED && deviceId.value != null) {
                    saveCurrentVitalsToLocalDatabase()
                }
            }
        }
    }

    private suspend fun saveCurrentVitalsToLocalDatabase() {
        val currentUserId = "user-123" // In production, retrieved from active user session manager
        val sdf = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US).apply {
            timeZone = TimeZone.getTimeZone("UTC")
        }
        val timestamp = sdf.format(Date())

        val log = HealthDataEntity(
            id = UUID.randomUUID().toString(),
            userId = currentUserId,
            deviceId = deviceId.value ?: "unknown",
            timestamp = timestamp,
            heartRate = heartRate.value,
            spo2 = spo2.value,
            systolicBp = bloodPressure.value?.first,
            diastolicBp = bloodPressure.value?.second,
            steps = steps.value ?: 0,
            calories = calculateCalories(steps.value ?: 0),
            battery = batteryLevel.value,
            isSynced = false
        )
        repository.saveHealthLog(log)
    }

    private fun calculateCalories(stepsCount: Int): Int {
        // Average burn approximation: 0.04 calories per step
        return (stepsCount * 0.04).toInt()
    }

    override fun onCleared() {
        super.onCleared()
        databaseLogJob?.cancel()
    }
}
