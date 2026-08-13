import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppStackParamList } from '../../navigation/types';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { useTheme } from '../../theme';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addTask, editTask, removeTask } from '../../store/slices/tasksSlice';
import { hoursFromNow } from '../../utils/date';
import { horizontalScale, verticalScale } from '../../common/scaling';
import {
  boldTwentyFour,
  regularFourteen,
  semiBoldFourteen,
} from '../../common/fonts';

type Props = NativeStackScreenProps<AppStackParamList, 'TaskForm'>;

const REMINDER_OPTIONS = [
  { label: 'None', value: null as string | null },
  { label: 'In 1 hour', value: '1h' },
  { label: 'In 3 hours', value: '3h' },
  { label: 'Tomorrow morning', value: 'tomorrow' },
];

function resolveReminder(option: string | null): string | null {
  if (!option) {
    return null;
  }
  if (option === '1h') {
    return hoursFromNow(1);
  }
  if (option === '3h') {
    return hoursFromNow(3);
  }
  // rough “tomorrow 9am”
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d.toISOString();
}

export function TaskFormScreen({ navigation, route }: Props) {
  const taskId = route.params?.taskId;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  const existing = useAppSelector(s =>
    s.tasks.items.find(t => t.id === taskId),
  );

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [reminderOption, setReminderOption] = useState<string | null>(
    existing?.reminderAt ? 'keep' : null,
  );
  const [saving, setSaving] = useState(false);

  const isEdit = !!existing;

  useEffect(() => {
    navigation.setOptions({
      title: isEdit ? 'Edit task' : 'New task',
    });
  }, [navigation, isEdit]);

  const reminderHint = useMemo(() => {
    if (reminderOption === 'keep' && existing?.reminderAt) {
      return 'Keeping existing reminder';
    }
    return null;
  }, [reminderOption, existing]);

  const onSave = async () => {
    if (!title.trim()) {
      Alert.alert('Title required', 'Give the task a short name.');
      return;
    }
    if (!user) {
      return;
    }

    try {
      setSaving(true);

      if (isEdit && existing) {
        const reminderAt =
          reminderOption === 'keep'
            ? existing.reminderAt
            : resolveReminder(reminderOption);

        await dispatch(
          editTask({
            task: existing,
            input: {
              title,
              description,
              reminderAt,
              dueAt: reminderAt,
            },
          }),
        ).unwrap();
      } else {
        const reminderAt = resolveReminder(
          reminderOption === 'keep' ? null : reminderOption,
        );
        await dispatch(
          addTask({
            userId: user.uid,
            input: {
              title,
              description,
              reminderAt,
              dueAt: reminderAt,
            },
          }),
        ).unwrap();
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert(
        'Could not save',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  const onDelete = () => {
    if (!existing) {
      return;
    }
    Alert.alert('Delete task', 'This will remove it from this device and sync later.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await dispatch(removeTask(existing));
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled">
        <Text style={[boldTwentyFour, { color: colors.text, marginBottom: 16 }]}>
          {isEdit ? 'Update details' : 'What needs doing?'}
        </Text>

        <AppInput
          label="Title"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Prep interview notes"
          autoFocus={!isEdit}
        />
        <AppInput
          label="Notes"
          value={description}
          onChangeText={setDescription}
          placeholder="Optional details"
          multiline
          style={{ minHeight: verticalScale(100), textAlignVertical: 'top' }}
        />

        <Text style={[regularFourteen, { color: colors.textSecondary, marginBottom: 8 }]}>
          Reminder
        </Text>
        <View style={styles.chips}>
          {REMINDER_OPTIONS.map(option => {
            const selected =
              reminderOption === option.value ||
              (option.value === null && reminderOption === null);
            return (
              <Pressable
                key={option.label}
                onPress={() => setReminderOption(option.value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected
                      ? colors.primarySoft
                      : colors.surface,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    semiBoldFourteen,
                    { color: selected ? colors.primary : colors.textSecondary },
                  ]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
          {isEdit && existing?.reminderAt ? (
            <Pressable
              onPress={() => setReminderOption('keep')}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    reminderOption === 'keep'
                      ? colors.primarySoft
                      : colors.surface,
                  borderColor:
                    reminderOption === 'keep' ? colors.primary : colors.border,
                },
              ]}>
              <Text
                style={[
                  semiBoldFourteen,
                  {
                    color:
                      reminderOption === 'keep'
                        ? colors.primary
                        : colors.textSecondary,
                  },
                ]}>
                Keep current
              </Text>
            </Pressable>
          ) : null}
        </View>
        {!!reminderHint && (
          <Text style={[regularFourteen, { color: colors.textSecondary, marginBottom: 12 }]}>
            {reminderHint}
          </Text>
        )}

        <AppButton title={isEdit ? 'Save changes' : 'Add task'} onPress={onSave} loading={saving} />

        {isEdit ? (
          <AppButton
            title="Delete task"
            onPress={onDelete}
            variant="danger"
            style={{ marginTop: verticalScale(12) }}
          />
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(16),
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: verticalScale(18),
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
});
