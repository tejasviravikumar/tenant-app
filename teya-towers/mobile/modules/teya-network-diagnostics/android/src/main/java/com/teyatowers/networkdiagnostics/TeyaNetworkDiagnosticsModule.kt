package com.teyatowers.networkdiagnostics

import android.util.Log
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONObject

class TeyaNetworkDiagnosticsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TeyaNetworkDiagnostics")

    Function("logRequestFailure") { url: String, errorName: String, errorMessage: String, status: Int? ->
      val record = JSONObject()
        .put("url", url.take(2048))
        .put("errorName", errorName.take(128))
        .put("errorMessage", errorMessage.take(1500))
        .put("status", status)
      Log.w("TEYA_NETWORK", record.toString())
    }
  }
}
