package com.smarthealth.ble.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query

@Dao
interface HealthDataDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertLog(log: HealthDataEntity)

    @Query("SELECT * FROM health_data_logs WHERE isSynced = 0 ORDER BY timestamp ASC")
    suspend fun getUnsyncedLogs(): List<HealthDataEntity>

    @Query("UPDATE health_data_logs SET isSynced = 1 WHERE id = :id")
    suspend fun markAsSynced(id: String)

    @Query("DELETE FROM health_data_logs WHERE isSynced = 1 AND timestamp < :thresholdTime")
    suspend fun clearOldSyncedLogs(thresholdTime: String)

    @Query("SELECT * FROM health_data_logs ORDER BY timestamp DESC LIMIT 50")
    fun getRecentLogsFlow(): kotlinx.coroutines.flow.Flow<List<HealthDataEntity>>
}
