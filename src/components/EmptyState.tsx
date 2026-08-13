import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { regularSixteen, semiBoldTwenty } from '../common/fonts';
import { verticalScale } from '../common/scaling';

type Props = {
  title: string;
  subtitle?: string;
};

export function EmptyState({ title, subtitle }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.wrap}>
      <Text style={[semiBoldTwenty, { color: colors.text, textAlign: 'center' }]}>
        {title}
      </Text>
      {!!subtitle && (
        <Text
          style={[
            regularSixteen,
            {
              color: colors.textSecondary,
              textAlign: 'center',
              marginTop: verticalScale(8),
            },
          ]}>
          {subtitle}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 32,
    paddingVertical: verticalScale(48),
    alignItems: 'center',
  },
});
