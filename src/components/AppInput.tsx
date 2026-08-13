import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { useTheme } from '../theme';
import { horizontalScale, verticalScale } from '../common/scaling';
import { regularFourteen, regularSixteen } from '../common/fonts';

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export function AppInput({ label, error, style, ...rest }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.wrap}>
      <Text style={[regularFourteen, { color: colors.textSecondary, marginBottom: 6 }]}>
        {label}
      </Text>
      <TextInput
        placeholderTextColor={colors.placeholder}
        style={[
          styles.input,
          regularSixteen,
          {
            color: colors.text,
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : colors.border,
          },
          style,
        ]}
        {...rest}
      />
      {!!error && (
        <Text style={[regularFourteen, { color: colors.danger, marginTop: 4 }]}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: verticalScale(14),
  },
  input: {
    borderWidth: 1,
    borderRadius: horizontalScale(12),
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(12),
    minHeight: verticalScale(48),
  },
});
