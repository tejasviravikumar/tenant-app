import { requireOptionalNativeModule } from 'expo-modules-core';

const nativeModule = requireOptionalNativeModule('TeyaNetworkDiagnostics');

export default {
  logRequestFailure(url, errorName, errorMessage, status) {
    nativeModule?.logRequestFailure(url, errorName, errorMessage, status);
  },
};
