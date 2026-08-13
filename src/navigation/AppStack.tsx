import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppStackParamList } from './types';
import { useTheme } from '../theme';

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStack() {
  const { colors, isDark } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShadowVisible: false,
        headerTintColor: colors.primary,
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.background },
        statusBarStyle: isDark ? 'light' : 'dark',
      }}>
      <Stack.Screen
        name="TaskList"
        getComponent={() =>
          require('../screens/tasks/TaskListScreen').TaskListScreen
        }
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TaskForm"
        getComponent={() =>
          require('../screens/tasks/TaskFormScreen').TaskFormScreen
        }
        options={{ presentation: 'modal', title: 'Task' }}
      />
      <Stack.Screen
        name="Settings"
        getComponent={() =>
          require('../screens/settings/SettingsScreen').SettingsScreen
        }
        options={{ title: 'Settings' }}
      />
    </Stack.Navigator>
  );
}
