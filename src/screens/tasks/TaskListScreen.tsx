import React, { useCallback, useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppStackParamList } from '../../navigation/types';
import { TaskItem } from '../../components/TaskItem';
import { EmptyState } from '../../components/EmptyState';
import { useTheme } from '../../theme';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchTasks,
  removeTask,
  syncNow,
} from '../../store/slices/tasksSlice';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import type { Task } from '../../types/task';
import { horizontalScale, verticalScale } from '../../common/scaling';
import {
  boldTwentyFour,
  regularFourteen,
  semiBoldSixteen,
} from '../../common/fonts';

type Props = NativeStackScreenProps<AppStackParamList, 'TaskList'>;

export function TaskListScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const isOnline = useNetworkStatus();
  const user = useAppSelector(s => s.auth.user);
  const { items, loading, syncing } = useAppSelector(s => s.tasks);

  useEffect(() => {
    if (!user) {
      return;
    }
    dispatch(fetchTasks(user.uid));
  }, [dispatch, user]);

  useEffect(() => {
    if (!user || !isOnline) {
      return;
    }
    dispatch(syncNow(user.uid));
  }, [dispatch, user, isOnline]);

  const onRefresh = useCallback(() => {
    if (!user) {
      return;
    }
    if (isOnline) {
      dispatch(syncNow(user.uid));
    } else {
      dispatch(fetchTasks(user.uid));
    }
  }, [dispatch, user, isOnline]);

  const openTask = useCallback(
    (task: Task) => {
      navigation.navigate('TaskForm', { taskId: task.id });
    },
    [navigation],
  );

  const onLongPress = useCallback(
    (task: Task) => {
      Alert.alert('Delete task', `Remove “${task.title}”?`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => dispatch(removeTask(task)),
        },
      ]);
    },
    [dispatch],
  );

  const renderItem = useCallback(
    ({ item }: { item: Task }) => (
      <TaskItem
        task={item}
        onPress={openTask}
        onLongPress={onLongPress}
      />
    ),
    [openTask, onLongPress],
  );

  const keyExtractor = useCallback((item: Task) => item.id, []);

  const pendingCount = useMemo(
    () => items.filter(t => t.syncStatus !== 'synced').length,
    [items],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + verticalScale(12),
            borderBottomColor: colors.border,
          },
        ]}>
        <View style={{ flex: 1 }}>
          <Text style={[boldTwentyFour, { color: colors.text }]}>My tasks</Text>
          <Text style={[regularFourteen, { color: colors.textSecondary, marginTop: 2 }]}>
            {isOnline ? 'Online' : 'Offline'}
            {pendingCount > 0 ? ` · ${pendingCount} pending sync` : ''}
          </Text>
        </View>

        <Pressable
          onPress={() => navigation.navigate('Settings')}
          hitSlop={8}
          style={[styles.iconBtn, { backgroundColor: colors.surfaceAlt }]}>
          <Text style={[semiBoldSixteen, { color: colors.text, fontSize: 13 }]}>
            More
          </Text>
        </Pressable>
      </View>

      {loading && items.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={[
            styles.list,
            items.length === 0 && styles.emptyList,
            { paddingBottom: insets.bottom + verticalScale(90) },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={syncing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="No tasks yet"
              subtitle="Add something you need to get done."
            />
          }
          initialNumToRender={12}
          maxToRenderPerBatch={10}
          windowSize={7}
          removeClippedSubviews
        />
      )}

      <Pressable
        onPress={() => navigation.navigate('TaskForm')}
        style={[
          styles.fab,
          {
            backgroundColor: colors.primary,
            bottom: insets.bottom + verticalScale(20),
          },
        ]}>
        <Text style={[semiBoldSixteen, { color: colors.white }]}>+ New task</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(14),
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconBtn: {
    width: horizontalScale(40),
    height: horizontalScale(40),
    borderRadius: horizontalScale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(16),
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    right: horizontalScale(20),
    paddingHorizontal: horizontalScale(18),
    height: verticalScale(48),
    borderRadius: horizontalScale(24),
    alignItems: 'center',
    justifyContent: 'center',
  },
});
