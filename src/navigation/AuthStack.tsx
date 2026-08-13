import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStackParamList } from './types';
import { useTheme } from '../theme';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen
        name="Login"
        getComponent={() =>
          require('../screens/auth/LoginScreen').LoginScreen
        }
      />
      <Stack.Screen
        name="SignUp"
        getComponent={() =>
          require('../screens/auth/SignUpScreen').SignUpScreen
        }
      />
    </Stack.Navigator>
  );
}
