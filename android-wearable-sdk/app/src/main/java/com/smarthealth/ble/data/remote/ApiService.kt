package com.smarthealth.ble.data.remote

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.POST

interface ApiService {

    @POST("api/wearable/sync")
    suspend fun syncWearableData(
        @Body payload: HealthDataPayload
    ): Response<SyncResponse>
}
