import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Product, Recipe } from '@/core/content';
import { amountText, type RecipeNote } from '@/core/library';
import { HowList } from '@/ui/HowList';
import { goBackOrHome } from '@/ui/navigation';
import { PickButton } from '@/ui/PickButton';
import { Screen } from '@/ui/Screen';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';
import { VerdictPill, verdictLabel } from '@/ui/VerdictPill';

import { useRecipePage } from './useRecipePage';

/** Read-only recipe page: about, kitchenware, ingredients, steps. First version, to improve later. */
export function RecipeScreen({ id }: { id: string }) {
  const page = useRecipePage(id);
  const recipe = page.recipe;
  return (
    <Screen>
      <Text style={styles.back} onPress={goBackOrHome} accessibilityRole="button">
        ‹ Recipes
      </Text>
      {!recipe ? (
        <Text style={styles.body}>This recipe isn&apos;t on the phone (any more).</Text>
      ) : (
        <>
          <View style={styles.head}>
            <Text style={styles.title}>{recipe.title}</Text>
            <Text style={styles.meta}>{metaText(recipe)}</Text>
            <VerdictPill verdict={page.verdict} />
          </View>
          {page.notes.length > 0 && (
            <View style={styles.notes}>
              <Text style={styles.sectionTitle}>Your notes</Text>
              {page.notes.map((note) => (
                <Text key={note.createdAt} style={styles.body}>
                  <Text style={styles.noteKind}>{noteLabel(note.kind)}: </Text>
                  {note.text}
                </Text>
              ))}
            </View>
          )}
          <Text style={styles.body}>{recipe.about}</Text>
          <PickButton picked={page.picked} onPress={page.togglePick} long />
          <Section title="Kitchenware">
            <Text style={styles.body}>
              {recipe.kitchenware.map((item) => item.name).join(' · ')}
            </Text>
          </Section>
          <Section title="Ingredients">
            {recipe.ingredients.map((ingredient, index) => (
              <Text key={index} style={styles.body}>
                {ingredientName(ingredient, page.products)} · {amountText(ingredient)}
              </Text>
            ))}
          </Section>
          <Section title="Steps">
            {recipe.steps.map((step, index) => (
              <View key={index} style={styles.stepMain}>
                <Text style={styles.stepTitle}>
                  {index + 1}. {step.title}
                </Text>
                <HowList step={step} small />
                {step.why && <Text style={styles.why}>Why: {step.why}</Text>}
              </View>
            ))}
          </Section>
          {recipe.keeps && <Text style={styles.meta}>Keeps: {recipe.keeps}</Text>}
        </>
      )}
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function noteLabel(kind: RecipeNote['kind']): string {
  return kind === 'stopped' ? 'Stopped cooking' : verdictLabel(kind);
}

function metaText(recipe: Recipe): string {
  const parts = [
    `${recipe.minutes.total} min`,
    `${recipe.minutes.active} active`,
    `${recipe.portions} portions`,
  ];
  const source = recipe.source;
  if (source) {
    const rating = source.rating !== undefined ? ` ${source.rating}` : '';
    const votes = source.votes !== undefined ? ` (${source.votes})` : '';
    parts.push(`${source.name}${rating}${votes}`);
  }
  return parts.join(' · ');
}

function ingredientName(
  ingredient: Recipe['ingredients'][number],
  products: ReadonlyMap<string, Product>,
): string {
  if (ingredient.product) return products.get(ingredient.product)?.name ?? ingredient.product;
  return ingredient.name ?? '';
}

const styles = StyleSheet.create({
  back: {
    marginTop: spacing.lg,
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.neutralText,
  },
  head: { gap: spacing.sm },
  title: { fontFamily: fonts.title, fontSize: fontSize.xxl, color: colors.text },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  body: { fontFamily: fonts.regular, fontSize: fontSize.md, lineHeight: 22, color: colors.text },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sectionTitle: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.textMuted },
  stepMain: { gap: spacing.sm, paddingVertical: spacing.sm },
  stepTitle: { fontFamily: fonts.bold, fontSize: fontSize.md + 1, color: colors.text },
  notes: {
    backgroundColor: colors.amberSoft,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  noteKind: { fontFamily: fonts.bold },
  why: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.greenText },
});
