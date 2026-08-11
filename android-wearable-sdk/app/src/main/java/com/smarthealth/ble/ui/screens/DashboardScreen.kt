package com.smarthealth.ble.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import com.smarthealth.ble.ble.BleManager
import com.smarthealth.ble.ui.viewmodel.DashboardViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen(
    viewModel: DashboardViewModel,
    onDisconnect: () -> Unit,
    modifier: Modifier = Modifier
) {
    val connectionState by viewModel.connectionState.collectAsState()
    val deviceName by viewModel.deviceName.collectAsState()
    val batteryLevel by viewModel.batteryLevel.collectAsState()
    val heartRate by viewModel.heartRate.collectAsState()
    val spo2 by viewModel.spo2.collectAsState()
    val steps by viewModel.steps.collectAsState()
    val bp by viewModel.bloodPressure.collectAsState()
    val firmware by viewModel.firmwareVersion.collectAsState()
    val recentLogs by viewModel.recentLogs.collectAsState()

    if (connectionState == BleManager.BleConnectionState.DISCONNECTED) {
        onDisconnect()
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(deviceName ?: "Live Health Dashboard") },
                actions = {
                    Button(
                        onClick = onDisconnect,
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)
                    ) {
                        Text("Disconnect", color = Color.White)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer,
                    titleContentColor = MaterialTheme.colorScheme.onPrimaryContainer
                )
            )
        },
        modifier = modifier
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(16.dp)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Battery and Connection Status
            Card(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("Connection: Connected", style = MaterialTheme.typography.titleMedium)
                        Text("Firmware: ${firmware ?: "Not Supported"}", style = MaterialTheme.typography.bodySmall)
                    }
                    Text(
                        text = "Battery: ${batteryLevel?.let { "$it%" } ?: "Not Supported"}",
                        style = MaterialTheme.typography.titleMedium,
                        color = if ((batteryLevel ?: 100) < 20) Color.Red else Color.Unspecified
                    )
                }
            }

            // Vitals Grid (2x2)
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                VitalCard(
                    title = "Heart Rate",
                    value = heartRate?.let { "$it BPM" } ?: "Not Supported",
                    color = Color.Red,
                    modifier = Modifier.weight(1f)
                )
                VitalCard(
                    title = "SpO₂ Status",
                    value = spo2?.let { "$it%" } ?: "Not Supported",
                    color = Color(0xFF0D9488),
                    modifier = Modifier.weight(1f)
                )
            }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                VitalCard(
                    title = "Steps Count",
                    value = steps?.let { "$it" } ?: "Not Supported",
                    color = Color(0xFFD97706),
                    modifier = Modifier.weight(1f)
                )
                VitalCard(
                    title = "Blood Pressure",
                    value = bp?.let { "${it.first}/${it.second}" } ?: "Not Supported",
                    color = Color.Blue,
                    modifier = Modifier.weight(1f)
                )
            }

            // Canvas Heart Rate Line Graph Chart
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Heart Rate Trend (BPM)", style = MaterialTheme.typography.titleMedium)
                    Spacer(modifier = Modifier.height(16.dp))
                    HeartRateChart(
                        hrHistory = recentLogs.mapNotNull { it.heartRate },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(150.dp)
                    )
                }
            }
        }
    }
}

@Composable
fun VitalCard(
    title: String,
    value: String,
    color: Color,
    modifier: Modifier = Modifier
) {
    Card(modifier = modifier) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(title, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.outline)
            Text(value, style = MaterialTheme.typography.headlineMedium, color = color)
        }
    }
}

@Composable
fun HeartRateChart(
    hrHistory: List<Int>,
    modifier: Modifier = Modifier
) {
    Canvas(modifier = modifier) {
        if (hrHistory.size < 2) return@Canvas
        
        val width = size.width
        val height = size.height
        val maxHr = (hrHistory.maxOrNull() ?: 100).toFloat().coerceAtLeast(100f)
        val minHr = (hrHistory.minOrNull() ?: 60).toFloat().coerceAtMost(60f)
        val range = maxHr - minHr
        
        val points = hrHistory.mapIndexed { idx, hr ->
            val x = (idx.toFloat() / (hrHistory.size - 1)) * width
            val y = height - (((hr - minHr) / range) * height)
            Offset(x, y)
        }
        
        for (i in 0 until points.size - 1) {
            drawLine(
                color = Color.Red,
                start = points[i],
                end = points[i + 1],
                strokeWidth = Stroke.DefaultMiter
            )
        }
    }
}
