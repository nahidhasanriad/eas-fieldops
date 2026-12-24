import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useProfile } from '@/hooks/useProfile';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

export default function ProfileScreen() {
  const { theme, colorScheme } = useAppTheme();
  const { profile, loading, error, refresh, logout } = useProfile();

  const handleLogout = () => {
    Alert.alert('Log out', 'This will clear your local profile on this device. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          void logout();
        },
      },
    ]);
  };

  return (
    <ScreenContainer refreshing={loading} onRefresh={refresh}>
      <SectionHeader title="Profile" subtitle="Your account and app settings" />

      {error ? <ErrorState message={error} onRetry={refresh} /> : null}

      {loading && !profile ? (
        <LoadingState message="Loading profile..." />
      ) : !profile ? (
        <Card>
          <EmptyState
            icon="person-circle-outline"
            title="Signed out"
            message="Your local profile was cleared. Pull to refresh to restore the demo profile."
          />
          <PrimaryButton label="Restore demo profile" onPress={refresh} style={{ marginTop: 8 }} />
        </Card>
      ) : (
        <>
          <Card style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={[styles.avatar, { backgroundColor: theme.colors.primarySoft }]}>
                <Text style={[styles.avatarText, { color: theme.colors.primary }]}>
                  {profile.name
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')}
                </Text>
              </View>
              <View style={styles.profileIdentity}>
                <Text style={[styles.name, { color: theme.colors.text }]}>{profile.name}</Text>
                <Text style={[styles.role, { color: theme.colors.textMuted }]}>{profile.role}</Text>
                <View style={[styles.badge, { backgroundColor: theme.colors.successSoft }]}>
                  <View style={[styles.badgeDot, { backgroundColor: theme.colors.success }]} />
                  <Text style={[styles.badgeText, { color: theme.colors.success }]}>Active</Text>
                </View>
              </View>
            </View>
          </Card>

          <SectionHeader title="Contact information" />
          <Card padded={false} style={styles.groupCard}>
            <InfoRow icon="mail-outline" label="Email" value={profile.email} />
            <Divider />
            <InfoRow icon="call-outline" label="Phone" value={profile.phone} />
            <Divider />
            <InfoRow icon="location-outline" label="Region" value={profile.region} />
            <Divider />
            <InfoRow icon="id-card-outline" label="Employee ID" value={profile.employeeId} last />
          </Card>

          <SectionHeader title="Settings" />
          <Card padded={false} style={styles.groupCard}>
            <SettingRow
              icon="moon-outline"
              label="Appearance"
              value={colorScheme === 'dark' ? 'Dark mode' : 'Light mode'}
            />
            <Divider />
            <SettingRow icon="notifications-outline" label="Notifications" value="On (demo)" />
            <Divider />
            <SettingRow icon="shield-checkmark-outline" label="Data storage" value="Local on device" last />
          </Card>

          <SectionHeader title="About" />
          <Card padded={false} style={styles.groupCard}>
            <SettingRow icon="phone-portrait-outline" label="App" value="FieldOps" />
            <Divider />
            <SettingRow icon="code-slash-outline" label="Version" value="1.0.0" last />
          </Card>

          <View style={styles.logoutBlock}>
            <PrimaryButton
              label="Log out"
              onPress={handleLogout}
              variant="danger"
              accessibilityLabel="Log out"
            />
            <Text style={[styles.logoutNote, { color: theme.colors.textMuted }]}>
              Demo app: logging out clears local profile data on this device.
            </Text>
          </View>
        </>
      )}
    </ScreenContainer>
  );
}

function InfoRow({
  icon,
  label,
  value,
  last,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  last?: boolean;
}) {
  const { theme } = useAppTheme();
  return (
    <View style={[styles.row, last && styles.rowLast]}>
      <View style={[styles.rowIcon, { backgroundColor: theme.colors.surfaceAlt }]}>
        <Ionicons name={icon} size={18} color={theme.colors.icon} />
      </View>
      <View style={styles.rowBody}>
        <Text style={[styles.rowLabel, { color: theme.colors.textMuted }]}>{label}</Text>
        <Text style={[styles.rowValue, { color: theme.colors.text }]}>{value}</Text>
      </View>
    </View>
  );
}

function SettingRow({
  icon,
  label,
  value,
  last,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  last?: boolean;
}) {
  const { theme } = useAppTheme();
  return (
    <Pressable style={[styles.row, last && styles.rowLast]} accessibilityRole="text">
      <View style={[styles.rowIcon, { backgroundColor: theme.colors.surfaceAlt }]}>
        <Ionicons name={icon} size={18} color={theme.colors.icon} />
      </View>
      <View style={styles.rowBody}>
        <Text style={[styles.rowLabel, { color: theme.colors.textMuted }]}>{label}</Text>
        <Text style={[styles.rowValue, { color: theme.colors.text }]}>{value}</Text>
      </View>
    </Pressable>
  );
}

function Divider() {
  const { theme } = useAppTheme();
  return <View style={[styles.divider, { backgroundColor: theme.colors.borderSubtle }]} />;
}

const styles = StyleSheet.create({
  profileCard: { marginBottom: 24 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 22, fontWeight: '700' },
  profileIdentity: { flex: 1 },
  name: { fontSize: 22, fontWeight: '700', letterSpacing: -0.3 },
  role: { fontSize: 14, marginTop: 3 },
  badge: {
    marginTop: 10,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  groupCard: { marginBottom: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  rowLast: {},
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: { flex: 1 },
  rowLabel: { fontSize: 12, marginBottom: 2 },
  rowValue: { fontSize: 15, fontWeight: '500' },
  divider: { height: 1, marginLeft: 66 },
  logoutBlock: { marginTop: 4, marginBottom: 16 },
  logoutNote: { fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 12 },
});
