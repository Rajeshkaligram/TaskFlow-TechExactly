import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Task } from '../types/task';
import { useTheme } from '../theme';
import { horizontalScale, verticalScale } from '../common/scaling';
import {
  regularTwelve,
  regularFourteen,
  semiBoldSixteen,
} from '../common/fonts';
import { friendlyDate } from '../utils/date';

type Props = {
  task: Task;
  onPress: (task: Task) => void;
  onLongPress: (task: Task) => void;
};

function TaskItemComponent({ task, onPress, onLongPress }: Props) {
  const { colors } = useTheme();
  const dueLabel = friendlyDate(task.dueAt);

  return (
    <Pressable
      onPress={() => onPress(task)}
      onLongPress={() => onLongPress(task)}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.9 : 1,
        },
      ]}>
      <View style={styles.content}>
        <Text
          numberOfLines={1}
          style={[semiBoldSixteen, { color: colors.text }]}>
          {task.title}
        </Text>

        {!!task.description && (
          <Text
            numberOfLines={2}
            style={[regularFourteen, { color: colors.textSecondary, marginTop: 2 }]}>
            {task.description}
          </Text>
        )}

        <View style={styles.meta}>
          {dueLabel ? (
            <Text style={[regularTwelve, { color: colors.primary }]}>
              {dueLabel}
            </Text>
          ) : null}
          {task.syncStatus !== 'synced' ? (
            <Text style={[regularTwelve, { color: colors.textSecondary }]}>
              {task.syncStatus === 'pending' ? 'Waiting to sync' : 'Sync failed'}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

export const TaskItem = memo(TaskItemComponent);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: horizontalScale(14),
    borderRadius: horizontalScale(14),
    borderWidth: 1,
    marginBottom: verticalScale(10),
  },
  content: {
    flex: 1,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: verticalScale(8),
    gap: 8,
  },
});
