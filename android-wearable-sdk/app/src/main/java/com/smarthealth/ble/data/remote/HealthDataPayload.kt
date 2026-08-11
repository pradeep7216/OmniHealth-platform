package com.smarthealth.ble.data.remote

data class HealthDataPayload(
    val userId: String,
    val deviceId: String,
    val timestamp: String,
    val heartRate: Int?,
    val spo2: Int?,
    val bloodPressure: BloodPressureInfo?,
    val steps: Int,
    val calories: Int,
    val battery: Int?
)

data class BloodPressureInfo(
    val systolic: Int,
    val diastolic: Int
)

data class SyncResponse(
    val success: Boolean,
    val message: String,
    val logId: String?
)
