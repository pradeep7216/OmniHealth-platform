package com.smarthealth.ble.ble

import android.annotation.SuppressLint
import android.bluetooth.*
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanFilter
import android.bluetooth.le.ScanResult
import android.bluetooth.le.ScanSettings
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.util.Log
import com.smarthealth.ble.utils.BleParser
import com.smarthealth.ble.utils.PermissionManager
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import java.util.*
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
@SuppressLint("MissingPermission")
class BleManager @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private val TAG = "BleManager"
    
    private val bluetoothManager: BluetoothManager? = 
        context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager
    private val bluetoothAdapter: BluetoothAdapter? = bluetoothManager?.adapter
    private val bleScanner = bluetoothAdapter?.bluetoothLeScanner

    // UI Flows
    private val _scanResults = MutableStateFlow<List<BluetoothDevice>>(emptyList())
    val scanResults: StateFlow<List<BluetoothDevice>> = _scanResults

    private val _connectionState = MutableStateFlow(BleConnectionState.DISCONNECTED)
    val connectionState: StateFlow<BleConnectionState> = _connectionState

    private val _connectedDeviceName = MutableStateFlow<String?>(null)
    val connectedDeviceName: StateFlow<String?> = _connectedDeviceName

    private val _connectedDeviceId = MutableStateFlow<String?>(null)
    val connectedDeviceId: StateFlow<String?> = _connectedDeviceId

    private val _batteryLevel = MutableStateFlow<Int?>(null)
    val batteryLevel: StateFlow<Int?> = _batteryLevel

    private val _liveHeartRate = MutableSharedFlow<Int>(replay = 1)
    val liveHeartRate: SharedFlow<Int> = _liveHeartRate

    private val _liveSpO2 = MutableStateFlow<Int?>(null)
    val liveSpO2: StateFlow<Int?> = _liveSpO2

    private val _liveSteps = MutableStateFlow<Int?>(null)
    val liveSteps: StateFlow<Int?> = _liveSteps

    private val _liveBloodPressure = MutableStateFlow<Pair<Int, Int>?>(null)
    val liveBloodPressure: StateFlow<Pair<Int, Int>?> = _liveBloodPressure

    private val _firmwareVersion = MutableStateFlow<String?>(null)
    val firmwareVersion: StateFlow<String?> = _firmwareVersion

    private var bluetoothGatt: BluetoothGatt? = null
    private var isScanning = false
    private val scanHandler = Handler(Looper.getMainLooper())
    private val scope = CoroutineScope(Dispatchers.IO)

    // Reconnection State
    private var lastPairedDeviceAddress: String? = null
    private var autoReconnectEnabled = false

    enum class BleConnectionState {
        DISCONNECTED, CONNECTING, CONNECTED, DISCONNECTING
    }

    // ─── BLE Scan Engine ───

    fun startScan(timeoutMs: Long = 10000) {
        if (isScanning || bleScanner == null) return
        if (!PermissionManager.hasRequiredPermissions(context)) {
            Log.e(TAG, "Cannot start scan: Missing BLE permissions.")
            return
        }

        _scanResults.value = emptyList()
        isScanning = true

        val settings = ScanSettings.Builder()
            .setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY)
            .build()

        // Filter for wearables only (e.g. device names, service UUIDs)
        val filters = listOf(
            ScanFilter.Builder().build() // Catch-all for proximity discovery
        )

        try {
            bleScanner.startScan(filters, settings, scanCallback)
            Log.d(TAG, "BLE scan started successfully.")
            
            // Stop scanning after timeout
            scanHandler.postDelayed({
                stopScan()
            }, timeoutMs)
        } catch (e: Exception) {
            Log.e(TAG, "Error starting scan: ${e.message}")
            isScanning = false
        }
    }

    fun stopScan() {
        if (!isScanning || bleScanner == null) return
        try {
            bleScanner.stopScan(scanCallback)
            Log.d(TAG, "BLE scan stopped.")
        } catch (e: Exception) {
            Log.e(TAG, "Error stopping scan: ${e.message}")
        } finally {
            isScanning = false
        }
    }

    private val scanCallback = object : ScanCallback() {
        override fun onScanResult(callbackType: Int, result: ScanResult) {
            val device = result.device
            if (device.name != null && !_scanResults.value.contains(device)) {
                _scanResults.value = _scanResults.value + device
            }
        }

        override fun onScanFailed(errorCode: Int) {
            Log.e(TAG, "BLE Scan failed with error code: $errorCode")
            isScanning = false
        }
    }

    // ─── Connection Lifecycle ───

    fun connect(address: String) {
        if (bluetoothAdapter == null) return
        val device = bluetoothAdapter.getRemoteDevice(address) ?: return

        scope.launch {
            _connectionState.value = BleConnectionState.CONNECTING
            _connectedDeviceId.value = address
            _connectedDeviceName.value = device.name ?: "Unknown Wearable"
            
            // Initiate connection
            bluetoothGatt = device.connectGatt(context, false, gattCallback, BluetoothDevice.TRANSPORT_LE)
            lastPairedDeviceAddress = address
            autoReconnectEnabled = true
        }
    }

    fun disconnect() {
        autoReconnectEnabled = false
        bluetoothGatt?.let { gatt ->
            _connectionState.value = BleConnectionState.DISCONNECTING
            gatt.disconnect()
            Log.d(TAG, "Disconnect initiated.")
        }
    }

    // ─── GATT Service Callbacks ───

    private val gattCallback = object : BluetoothGattCallback() {
        override fun onConnectionStateChange(gatt: BluetoothGatt, status: Int, newState: Int) {
            val deviceAddress = gatt.device.address
            
            if (status == BluetoothGatt.GATT_SUCCESS) {
                when (newState) {
                    BluetoothProfile.STATE_CONNECTED -> {
                        Log.i(TAG, "Connected to GATT server on ${gatt.device.name}")
                        _connectionState.value = BleConnectionState.CONNECTED
                        
                        // Negotiate MTU and discover services
                        gatt.discoverServices()
                    }
                    BluetoothProfile.STATE_DISCONNECTED -> {
                        Log.i(TAG, "Disconnected from GATT server.")
                        handleDisconnectCleanups()
                        
                        // Handle auto-reconnect
                        if (autoReconnectEnabled && lastPairedDeviceAddress != null) {
                            Log.i(TAG, "Attempting auto-reconnect to $lastPairedDeviceAddress")
                            connect(lastPairedDeviceAddress!!)
                        }
                    }
                }
            } else {
                Log.e(TAG, "GATT error encountered: Status $status. Closing connection.")
                gatt.close()
                _connectionState.value = BleConnectionState.DISCONNECTED
                
                if (autoReconnectEnabled && lastPairedDeviceAddress != null) {
                    connect(lastPairedDeviceAddress!!)
                }
            }
        }

        override fun onServicesDiscovered(gatt: BluetoothGatt, status: Int) {
            if (status == BluetoothGatt.GATT_SUCCESS) {
                Log.d(TAG, "GATT Services Discovered.")
                subscribeToVitalsNotifications(gatt)
            } else {
                Log.w(TAG, "onServicesDiscovered received: $status")
            }
        }

        override fun onCharacteristicRead(gatt: BluetoothGatt, characteristic: BluetoothGattCharacteristic, status: Int) {
            if (status == BluetoothGatt.GATT_SUCCESS) {
                parseAndEmitCharacteristic(characteristic)
            }
        }

        override fun onCharacteristicChanged(gatt: BluetoothGatt, characteristic: BluetoothGattCharacteristic) {
            parseAndEmitCharacteristic(characteristic)
        }
    }

    private fun handleDisconnectCleanups() {
        bluetoothGatt?.close()
        bluetoothGatt = null
        _connectionState.value = BleConnectionState.DISCONNECTED
        _batteryLevel.value = null
        _liveSpO2.value = null
        _liveSteps.value = null
        _liveBloodPressure.value = null
        _firmwareVersion.value = null
    }

    // ─── Telemetry Subscriptions ───

    private fun subscribeToVitalsNotifications(gatt: BluetoothGatt) {
        // Read Battery Level initially
        gatt.getService(BleUUIDs.BATTERY_SERVICE)
            ?.getCharacteristic(BleUUIDs.BATTERY_LEVEL)
            ?.let { char ->
                gatt.readCharacteristic(char)
            }

        // Read Firmware Version initially
        gatt.getService(BleUUIDs.DEVICE_INFORMATION_SERVICE)
            ?.getCharacteristic(BleUUIDs.FIRMWARE_REVISION_STRING)
            ?.let { char ->
                gatt.readCharacteristic(char)
            }

        // Subscribe to Heart Rate Notifications
        gatt.getService(BleUUIDs.HEART_RATE_SERVICE)
            ?.getCharacteristic(BleUUIDs.HEART_RATE_MEASUREMENT)
            ?.let { char ->
                enableCharacteristicNotification(gatt, char)
            }

        // Subscribe to SpO2 (if service is exposed by device)
        gatt.getService(BleUUIDs.CUSTOM_BLOOD_OXYGEN_SERVICE)
            ?.getCharacteristic(BleUUIDs.CUSTOM_BLOOD_OXYGEN_MEASUREMENT)
            ?.let { char ->
                enableCharacteristicNotification(gatt, char)
            }

        // Subscribe to Steps (if service is exposed by device)
        gatt.getService(BleUUIDs.CUSTOM_STEP_COUNT_SERVICE)
            ?.getCharacteristic(BleUUIDs.CUSTOM_STEP_COUNT_MEASUREMENT)
            ?.let { char ->
                enableCharacteristicNotification(gatt, char)
            }

        // Subscribe to Blood Pressure (if service is exposed by device)
        gatt.getService(BleUUIDs.CUSTOM_BLOOD_PRESSURE_SERVICE)
            ?.getCharacteristic(BleUUIDs.CUSTOM_BLOOD_PRESSURE_MEASUREMENT)
            ?.let { char ->
                enableCharacteristicNotification(gatt, char)
            }
    }

    private fun enableCharacteristicNotification(gatt: BluetoothGatt, characteristic: BluetoothGattCharacteristic) {
        gatt.setCharacteristicNotification(characteristic, true)
        val descriptor = characteristic.getDescriptor(BleUUIDs.CCCD_DESCRIPTOR)
        if (descriptor != null) {
            descriptor.value = BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE
            gatt.writeDescriptor(descriptor)
            Log.d(TAG, "Notification registered on ${characteristic.uuid}")
        }
    }

    private fun parseAndEmitCharacteristic(characteristic: BluetoothGattCharacteristic) {
        when (characteristic.uuid) {
            BleUUIDs.HEART_RATE_MEASUREMENT -> {
                BleParser.parseHeartRate(characteristic)?.let { hr ->
                    scope.launch { _liveHeartRate.emit(hr) }
                }
            }
            BleUUIDs.BATTERY_LEVEL -> {
                _batteryLevel.value = BleParser.parseBatteryLevel(characteristic)
            }
            BleUUIDs.FIRMWARE_REVISION_STRING -> {
                _firmwareVersion.value = characteristic.getStringValue(0)
            }
            BleUUIDs.CUSTOM_BLOOD_OXYGEN_MEASUREMENT -> {
                _liveSpO2.value = BleParser.parseBloodOxygen(characteristic)
            }
            BleUUIDs.CUSTOM_STEP_COUNT_MEASUREMENT -> {
                _liveSteps.value = BleParser.parseStepCount(characteristic)
            }
            BleUUIDs.CUSTOM_BLOOD_PRESSURE_MEASUREMENT -> {
                _liveBloodPressure.value = BleParser.parseBloodPressure(characteristic)
            }
        }
    }
}
