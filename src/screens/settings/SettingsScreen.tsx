import React from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, ThemeMode } from '../../theme';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearTasks } from '../../store/slices/tasksSlice';
import { logout } from '../../services/authService';
import { env } from '../../config';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { horizontalScale, verticalScale } from '../../common/scaling';
import {
  regularFourteen,
  semiBoldSixteen,
} from '../../common/fonts';

const MODES: { label: string; value: ThemeMode }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export function SettingsScreen() {
  const { colors, mode, setMode } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  const lastSyncedAt = useAppSelector(s => s.tasks.lastSyncedAt);
  const isOnline = useNetworkStatus();

  const onLogout = () => {
    Alert.alert('Sign out', 'You can keep working offline after signing back in.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          dispatch(clearTasks());
          await logout();
        },
      },
    ]);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingBottom: insets.bottom + 24,
        },
      ]}>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[semiBoldSixteen, { color: colors.text }]}>
          {user?.displayName || 'Signed in'}
        </Text>
        <Text style={[regularFourteen, { color: colors.textSecondary, marginTop: 4 }]}>
          {user?.email}
        </Text>
        <Text style={[regularFourteen, { color: colors.textSecondary, marginTop: 10 }]}>
          Env: {env.APP_ENV} · {env.APP_NAME}
        </Text>
        <Text style={[regularFourteen, { color: colors.textSecondary, marginTop: 4 }]}>
          Network: {isOnline ? 'Online' : 'Offline'}
        </Text>
        {lastSyncedAt ? (
          <Text style={[regularFourteen, { color: colors.textSecondary, marginTop: 4 }]}>
            Last sync: {new Date(lastSyncedAt).toLocaleString()}
          </Text>
        ) : null}
      </View>

      <Text
        style={[
          regularFourteen,
          {
            color: colors.textSecondary,
            marginHorizontal: 20,
            marginBottom: 8,
            marginTop: 8,
          },
        ]}>
        Appearance
      </Text>
      <View style={styles.row}>
        {MODES.map(item => {
          const active = mode === item.value;
          return (
            <Pressable
              key={item.value}
              onPress={() => setMode(item.value)}
              style={[
                styles.modeChip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}>
              <Text
                style={[
                  semiBoldSixteen,
                  { color: active ? colors.white : colors.text },
                ]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={onLogout}
        style={[
          styles.logout,
          { backgroundColor: colors.surface, borderColor: colors.danger },
        ]}>
        <Text style={[semiBoldSixteen, { color: colors.danger }]}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    marginHorizontal: horizontalScale(20),
    marginTop: verticalScale(16),
    padding: horizontalScale(16),
    borderRadius: horizontalScale(14),
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: horizontalScale(20),
  },
  modeChip: {
    flex: 1,
    height: verticalScale(44),
    borderRadius: horizontalScale(12),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logout: {
    marginTop: verticalScale(28),
    marginHorizontal: horizontalScale(20),
    height: verticalScale(48),
    borderRadius: horizontalScale(12),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
