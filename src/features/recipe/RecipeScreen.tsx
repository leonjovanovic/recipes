import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Product, Recipe } from '@/core/content';
import { amountText, minutesText } from '@/core/library';
import { Button } from '@/ui/Button';
import { HowList } from '@/ui/HowList';
import { PageScreen } from '@/ui/PageScreen';
import { PickButton } from '@/ui/PickButton';
import { TakeOutDialog } from '@/ui/TakeOutDialog';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { NotesBox } from './NotesBox';
import { RatingButton } from './RatingButton';
import { useRecipePage } from './useRecipePage';

/** Read-only recipe page: about, kitchenware, ingredients, steps. First version, to improve later. */
export function RecipeScreen({ id }: { id: string }) {
  const page = useRecipePage(id);
  const recipe = page.recipe;
  return (
    <PageScreen
      title="Recipe"
      footer={
        recipe && !page.picked && <Button label="+ Add to this week" onPress={page.togglePick} />
      }
    >
      {!recipe ? (
        <Text style={styles.body}>This recipe isn&apos;t on the phone (any more).</Text>
      ) : (
        <>
          <View style={styles.head}>
            <Text style={styles.title}>{recipe.title}</Text>
            <Text style={styles.meta}>{metaText(recipe)}</Text>
            <RatingButton verdict={page.verdict} onChange={page.changeVerdict} />
          </View>
          <NotesBox
            notes={page.notes}
            onAdd={page.addNote}
            onUpdate={page.updateNote}
            onDelete={page.deleteNote}
          />
          <Text style={styles.body}>{recipe.about}</Text>
          {page.picked && (
            <View style={styles.pick}>
              <PickButton picked title={recipe.title} onPress={page.togglePick} />
            </View>
          )}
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
      <TakeOutDialog {...page.takeOutDialog} />
    </PageScreen>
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

function metaText(recipe: Recipe): string {
  const parts = [minutesText(recipe), `${recipe.portions} portions`];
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
  head: { gap: spacing.sm },
  pick: { flexDirection: 'row' },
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
  why: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.greenText },
});
