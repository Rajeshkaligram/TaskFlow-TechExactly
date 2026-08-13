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
import { getAuthErrorMessage, signUp } from '../../services/authService';
import { horizontalScale, verticalScale } from '../../common/scaling';
import {
  boldThirtyTwo,
  regularFourteen,
  regularSixteen,
  semiBoldSixteen,
} from '../../common/fonts';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUp'>;

export function SignUpScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing details', 'Email and password are required.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Weak password', 'Use at least 6 characters.');
      return;
    }

    try {
      setLoading(true);
      await signUp(email, password, name);
    } catch (error) {
      Alert.alert('Sign up failed', getAuthErrorMessage(error));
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
        <Text style={[boldThirtyTwo, { color: colors.text }]}>Create account</Text>
        <Text style={[regularSixteen, { color: colors.textSecondary, marginTop: 6 }]}>
          Local-first tasks with cloud sync
        </Text>

        <View style={styles.form}>
          <AppInput
            label="Name"
            value={name}
            onChangeText={setName}
            placeholder="Rajesh Roy"
          />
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
            placeholder="Min 6 characters"
          />
          <AppButton title="Sign up" onPress={onSubmit} loading={loading} />
        </View>

        <Pressable onPress={() => navigation.goBack()} style={styles.footer}>
          <Text style={[regularFourteen, { color: colors.textSecondary }]}>
            Already have an account?{' '}
            <Text style={[semiBoldSixteen, { color: colors.primary }]}>Sign in</Text>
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
