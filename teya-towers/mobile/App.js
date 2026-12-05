import React from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import attachedUiHtml from './src/generated/attachedUiHtml';

const pageColor = '#e8ebf8';

function Loading() {
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: pageColor }}><ActivityIndicator color="#5667bd" size="large" /></View>;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: pageColor }}>
        <StatusBar barStyle="dark-content" backgroundColor={pageColor} />
        <WebView
          source={{ html: attachedUiHtml, baseUrl: 'https://teya-towers.local/' }}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          startInLoadingState
          renderLoading={Loading}
          style={{ flex: 1, backgroundColor: pageColor }}
          contentMode="mobile"
          setSupportMultipleWindows={false}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
