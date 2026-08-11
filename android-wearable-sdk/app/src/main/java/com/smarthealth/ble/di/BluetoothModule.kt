package com.smarthealth.ble.di

import com.smarthealth.ble.data.repository.BluetoothRepository
import com.smarthealth.ble.data.repository.BluetoothRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
abstract class BluetoothModule {

    @Binds
    @Singleton
    abstract fun bindBluetoothRepository(
        repositoryImpl: BluetoothRepositoryImpl
    ): BluetoothRepository
}
