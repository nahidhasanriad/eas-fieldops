import { useAppTheme } from '@/hooks/useAppTheme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from './Card';

type Props = {
  label: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  tone?: 'primary' | 'success' | 'warning' | 'neutral';
};

export function StatCard({ label, value, icon, tone = 'primary' }: Props) {
  const { theme } = useAppTheme();
  const toneMap = {
    primary: { fg: theme.colors.primary, bg: theme.colors.primarySoft },
    success: { fg: theme.colors.success, bg: theme.colors.successSoft },
    warning: { fg: theme.colors.warning, bg: theme.colors.warningSoft },
    neutral: { fg: theme.colors.textMuted, bg: theme.colors.surfaceAlt },
  } as const;
  const t = toneMap[tone];

  return (
    <Card style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: t.bg }]}>
        <Ionicons name={icon} size={18} color={t.fg} />
      </View>
      <Text style={[styles.value, { color: theme.colors.text }]}>{value}</Text>
      <Text style={[styles.label, { color: theme.colors.textMuted }]}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 96 },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  value: { fontSize: 26, fontWeight: '700', letterSpacing: -0.5 },
  label: { fontSize: 13, marginTop: 4, fontWeight: '500' },
});
