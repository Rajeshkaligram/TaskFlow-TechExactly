import React, { useState } from 'react';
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
import { AuthStackParamList } from '../../navigation/types';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { useTheme } from '../../theme';
import { env } from '../../config';
import { getAuthErrorMessage, login } from '../../services/authService';
import { horizontalScale, verticalScale } from '../../common/scaling';
import {
  boldThirtyTwo,
  regularFourteen,
  regularSixteen,
  semiBoldSixteen,
} from '../../common/fonts';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing details', 'Email and password are required.');
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
    } catch (error) {
      Alert.alert('Login failed', getAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + verticalScale(40), paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled">
        <Text style={[boldThirtyTwo, { color: colors.text }]}>TaskFlow</Text>
        <Text style={[regularSixteen, { color: colors.textSecondary, marginTop: 6 }]}>
          Sign in to keep tasks in sync
        </Text>
        <Text style={[regularFourteen, { color: colors.primary, marginTop: 8 }]}>
          {env.APP_NAME} · {env.APP_ENV}
        </Text>

        <View style={styles.form}>
          <AppInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
            placeholder="you@email.com"
          />
          <AppInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
          />
          <AppButton title="Sign in" onPress={onSubmit} loading={loading} />
        </View>

        <Pressable onPress={() => navigation.navigate('SignUp')} style={styles.footer}>
          <Text style={[regularFourteen, { color: colors.textSecondary }]}>
            New here?{' '}
            <Text style={[semiBoldSixteen, { color: colors.primary }]}>Create account</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: horizontalScale(24),
  },
  form: {
    marginTop: verticalScale(36),
  },
  footer: {
    marginTop: verticalScale(28),
    alignItems: 'center',
  },
});
