package com.smarthealth.ble.di

import android.content.Context
import androidx.room.Room
import com.smarthealth.ble.data.local.HealthDataDao
import com.smarthealth.ble.data.local.HealthDatabase
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {

    @Provides
    @Singleton
    fun provideDatabase(@ApplicationContext context: Context): HealthDatabase {
        return Room.databaseBuilder(
            context,
            HealthDatabase::class.java,
            "smart_health_wearable.db"
        ).build()
    }

    @Provides
    fun provideHealthDataDao(db: HealthDatabase): HealthDataDao {
        return db.healthDataDao()
    }
}
