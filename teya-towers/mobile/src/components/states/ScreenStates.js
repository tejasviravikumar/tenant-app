import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import colors from '../../theme/colors';

export function LoadingState({ label = 'Getting things ready…' }) {
  return <View accessibilityRole="progressbar" style={{ alignItems: 'center', padding: 28 }}><ActivityIndicator color={colors.leaf} /><Text style={{ color: colors.muted, fontSize: 12, marginTop: 10 }}>{label}</Text></View>;
}

export function EmptyState({ title, body, actionLabel, onAction }) {
  return <View style={{ alignItems: 'flex-start', padding: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 16 }}><Text style={{ color: colors.ink, fontSize: 14, fontWeight: '700' }}>{title}</Text><Text style={{ color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 5 }}>{body}</Text>{actionLabel ? <TouchableOpacity onPress={onAction} style={{ backgroundColor: colors.forest, paddingVertical: 9, paddingHorizontal: 13, borderRadius: 12, marginTop: 12 }}><Text style={{ color: colors.white, fontSize: 11, fontWeight: '600' }}>{actionLabel}</Text></TouchableOpacity> : null}</View>;
}

export function ErrorState({ title = 'That didn’t load', body = 'Check your connection and try again.', onRetry }) {
  return <View style={{ alignItems: 'flex-start', padding: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 16 }}><Text style={{ color: colors.danger, fontSize: 14, fontWeight: '700' }}>{title}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 5 }}>{body}</Text><TouchableOpacity accessibilityRole="button" onPress={onRetry} style={{ backgroundColor: colors.forest, paddingVertical: 9, paddingHorizontal: 13, borderRadius: 12, marginTop: 12 }}><Text style={{ color: colors.white, fontSize: 11, fontWeight: '600' }}>Try again</Text></TouchableOpacity></View>;
}
