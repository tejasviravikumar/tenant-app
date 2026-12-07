import React, { useRef } from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import * as SecureStore from 'expo-secure-store';
import TeyaNetworkDiagnostics from './modules/teya-network-diagnostics';
import attachedUiHtml from './src/generated/attachedUiHtml';

const pageColor = '#e8ebf8';
const sessionKey = 'teya.auth.session.v1';

function Loading() {
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: pageColor }}><ActivityIndicator color="#5667bd" size="large" /></View>;
}

export default function App() {
  const webView = useRef(null);

  const respondToWeb = (id, value, error) => {
    const detail = JSON.stringify({ id, value: value ?? null, error: error ?? null });
    const script = `window.dispatchEvent(new CustomEvent('teya-native-message',{detail:${JSON.stringify(detail)}})); true;`;
    webView.current?.injectJavaScript(script);
  };

  const handleWebMessage = async (event) => {
    if (typeof event.nativeEvent.data !== 'string' || event.nativeEvent.data.length > 8192) return;
    let message;
    try {
      message = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }
    if (message?.type === 'teya-network-diagnostic') {
      const { url, errorName, errorMessage, status } = message;
      if (typeof url !== 'string' || url.length > 2048
        || typeof errorName !== 'string' || errorName.length > 128
        || typeof errorMessage !== 'string' || errorMessage.length > 1500
        || (status !== null && (!Number.isInteger(status) || status < 100 || status > 599))) return;
      try {
        TeyaNetworkDiagnostics.logRequestFailure(url, errorName, errorMessage, status);
      } catch {
        // Diagnostics must never disrupt the app flow.
      }
      return;
    }
    if (message?.type !== 'teya-auth-store' || typeof message.id !== 'string') return;
    try {
      if (message.operation === 'get') {
        respondToWeb(message.id, await SecureStore.getItemAsync(sessionKey));
      } else if (message.operation === 'set' && typeof message.value === 'string' && message.value.length <= 4096) {
        await SecureStore.setItemAsync(sessionKey, message.value);
        respondToWeb(message.id, null);
      } else if (message.operation === 'delete') {
        await SecureStore.deleteItemAsync(sessionKey);
        respondToWeb(message.id, null);
      } else {
        respondToWeb(message.id, null, 'Unsupported secure storage request.');
      }
    } catch {
      respondToWeb(message.id, null, 'The device could not access secure storage.');
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: pageColor }}>
        <StatusBar barStyle="dark-content" backgroundColor={pageColor} />
        <WebView
          ref={webView}
          source={{ html: attachedUiHtml, baseUrl: 'https://teya-towers.local/' }}
          originWhitelist={['https://teya-towers.local', 'about:blank']}
          javaScriptEnabled
          domStorageEnabled
          mixedContentMode="always"
          startInLoadingState
          renderLoading={Loading}
          style={{ flex: 1, backgroundColor: pageColor }}
          contentMode="mobile"
          setSupportMultipleWindows={false}
          onMessage={handleWebMessage}
          onShouldStartLoadWithRequest={(request) => request.url.startsWith('https://teya-towers.local') || request.url.startsWith('about:blank') || request.url.startsWith('blob:')}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
