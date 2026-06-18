import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/theme';

export function LandingFooter() {
  return (
    <View style={styles.wrap}>
      <View style={styles.links}>
        <Pressable onPress={() => Linking.openURL('mailto:support@callpi.app')}>
          <Text style={styles.link}>support@callpi.app</Text>
        </Pressable>
        <Text style={styles.dot}>·</Text>
        <Text style={styles.link}>GDPR · EU hosting</Text>
        <Text style={styles.dot}>·</Text>
        <Text style={styles.link}>Без договор</Text>
      </View>
      <Text style={styles.copy}>© {new Date().getFullYear()} CallPi · AI Receptionist</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, paddingVertical: spacing.xl, alignItems: 'center' },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm, alignItems: 'center' },
  link: { ...typography.caption, color: colors.textMuted, fontWeight: '600' },
  dot: { ...typography.caption, color: colors.border },
  copy: { ...typography.caption, color: colors.textMuted, fontSize: 11 },
});
