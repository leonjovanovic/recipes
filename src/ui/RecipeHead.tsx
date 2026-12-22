import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing } from './theme';

/** The recipe a page is about, with a round book button that opens the whole recipe. */
export function RecipeHead({ id, title }: { id: string; title: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Pressable
        onPress={() => router.push({ pathname: '/recipe/[id]', params: { id } })}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Read the recipe"
      >
        <View style={styles.circle}>
          <Ionicons name="book-outline" size={20} color={colors.primaryText} />
        </View>
        <Text style={styles.label}>Recipe</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  title: {
    flex: 1,
    paddingTop: spacing.xs,
    fontFamily: fonts.title,
    fontSize: 21,
    lineHeight: 27,
    color: colors.text,
  },
  button: { minWidth: 48, alignItems: 'center', gap: 2 },
  pressed: { opacity: 0.6 },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sand,
  },
  label: { fontFamily: fonts.bold, fontSize: 12, color: colors.primaryText },
});
