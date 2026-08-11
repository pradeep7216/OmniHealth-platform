package com.smarthealth.ble.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "health_data_logs")
data class HealthDataEntity(
    @PrimaryKey
    val id: String,
    val userId: String,
    val deviceId: String,
    val timestamp: String,
    val heartRate: Int?,
    val spo2: Int?,
    val systolicBp: Int?,
    val diastolicBp: Int?,
    val steps: Int,
    val calories: Int,
    val battery: Int?,
    val isSynced: Boolean = false
)
