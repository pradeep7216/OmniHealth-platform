package com.smarthealth.ble.worker

import android.content.Context
import android.util.Log
import androidx.hilt.work.HiltWorker
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.smarthealth.ble.data.remote.ApiService
import com.smarthealth.ble.data.remote.BloodPressureInfo
import com.smarthealth.ble.data.remote.HealthDataPayload
import com.smarthealth.ble.data.repository.BluetoothRepository
import dagger.assisted.Assisted
import dagger.assisted.AssistedInject

@HiltWorker
class SyncWorker @AssistedInject constructor(
    @Assisted appContext: Context,
    @Assisted workerParams: WorkerParameters,
    private val repository: BluetoothRepository,
    private val apiService: ApiService
) : CoroutineWorker(appContext, workerParams) {

    private val TAG = "SyncWorker"

    override suspend fun doWork(): Result {
        Log.i(TAG, "Background sync task initiated by WorkManager.")
        
        return try {
            val unsyncedLogs = repository.getUnsyncedLogs()
            if (unsyncedLogs.isEmpty()) {
                Log.i(TAG, "No unsynced logs found. Sync complete.")
                return Result.success()
            }

            var successCount = 0
            for (log in unsyncedLogs) {
                val payload = HealthDataPayload(
                    userId = log.userId,
                    deviceId = log.deviceId,
                    timestamp = log.timestamp,
                    heartRate = log.heartRate,
                    spo2 = log.spo2,
                    bloodPressure = if (log.systolicBp != null && log.diastolicBp != null) {
                        BloodPressureInfo(log.systolicBp, log.diastolicBp)
                    } else null,
                    steps = log.steps,
                    calories = log.calories,
                    battery = log.battery
                )

                // Sync call to REST API
                val response = apiService.syncWearableData(payload)
                if (response.isSuccessful && response.body()?.success == true) {
                    repository.markLogSynced(log.id)
                    successCount++
                } else {
                    Log.w(TAG, "Failed to sync log entry ${log.id}: ${response.errorBody()?.string()}")
                }
            }

            Log.i(TAG, "Sync process completed. Successfully synced $successCount out of ${unsyncedLogs.size} logs.")
            
            if (successCount < unsyncedLogs.size) {
                // Retry later if some logs failed to sync (e.g. backend error)
                Result.retry()
            } else {
                Result.success()
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error executing sync worker: ${e.message}", e)
            Result.retry()
        }
    }
}
