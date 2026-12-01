import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import colors from '../../theme/colors';

export function LoadingState({ label = 'Getting things ready…' }) {
  return <View accessibilityRole="progressbar" style={{ alignItems: 'center', padding: 28 }}><ActivityIndicator color={colors.leaf} /><Text style={{ color: colors.muted, fontSize: 12, marginTop: 10 }}>{label}</Text></View>;
}

export function EmptyState({ title, body, actionLabel, onAction }) {
  return <View style={{ alignItems: 'center', paddingHorizontal: 24, paddingVertical: 30, backgroundColor: colors.surface, borderRadius: 20 }}><Text style={{ fontSize: 27, color: colors.leaf }}>✿</Text><Text style={{ color: colors.ink, fontSize: 15, fontWeight: '800', marginTop: 9 }}>{title}</Text><Text style={{ color: colors.muted, fontSize: 11, lineHeight: 17, textAlign: 'center', marginTop: 6 }}>{body}</Text>{actionLabel ? <TouchableOpacity onPress={onAction} style={{ backgroundColor: colors.forest, paddingVertical: 11, paddingHorizontal: 17, borderRadius: 14, marginTop: 15 }}><Text style={{ color: colors.white, fontSize: 11, fontWeight: '800' }}>{actionLabel}</Text></TouchableOpacity> : null}</View>;
}

export function ErrorState({ title = 'That didn’t load', body = 'Check your connection and try again.', onRetry }) {
  return <View style={{ alignItems: 'center', padding: 24, backgroundColor: colors.paleClay, borderRadius: 20 }}><Text style={{ color: colors.danger, fontSize: 14, fontWeight: '800' }}>{title}</Text><Text style={{ color: colors.muted, fontSize: 11, textAlign: 'center', marginTop: 5 }}>{body}</Text><TouchableOpacity accessibilityRole="button" onPress={onRetry} style={{ backgroundColor: colors.forest, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 13, marginTop: 14 }}><Text style={{ color: colors.white, fontSize: 11, fontWeight: '800' }}>Try again</Text></TouchableOpacity></View>;
}
