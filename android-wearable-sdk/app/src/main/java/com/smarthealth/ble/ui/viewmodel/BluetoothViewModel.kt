package com.smarthealth.ble.ui.viewmodel

import android.bluetooth.BluetoothDevice
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.smarthealth.ble.ble.BleManager
import com.smarthealth.ble.data.repository.BluetoothRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import javax.inject.Inject

@HiltViewModel
class BluetoothViewModel @Inject constructor(
    private val repository: BluetoothRepository
) : ViewModel() {

    val scanResults: StateFlow<List<BluetoothDevice>> = repository.scanResults
    val connectionState: StateFlow<BleManager.BleConnectionState> = repository.connectionState
    val connectedDeviceName: StateFlow<String?> = repository.connectedDeviceName
    val connectedDeviceId: StateFlow<String?> = repository.connectedDeviceId

    fun startScanning() {
        repository.startScanning()
    }

    fun stopScanning() {
        repository.stopScanning()
    }

    fun connectDevice(address: String) {
        repository.connectToDevice(address)
    }

    fun disconnectDevice() {
        repository.disconnectDevice()
    }
}
