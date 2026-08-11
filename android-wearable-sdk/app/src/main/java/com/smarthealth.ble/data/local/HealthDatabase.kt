package com.smarthealth.ble.data.local

import androidx.room.Database
import androidx.room.RoomDatabase

@Database(entities = [HealthDataEntity::class], version = 1, exportSchema = false)
abstract class HealthDatabase : RoomDatabase() {
    abstract fun healthDataDao(): HealthDataDao
}
