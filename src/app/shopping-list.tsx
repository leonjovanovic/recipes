import { useLocalSearchParams } from 'expo-router';

import { ShoppingListScreen } from '@/features/shopping/ShoppingListScreen';

/** Shopping list of one recipe (`?recipe=<id>`), or of all recipes to shop for. */
export default function ShoppingListRoute() {
  const { recipe } = useLocalSearchParams<{ recipe?: string }>();
  return <ShoppingListScreen recipeId={recipe} />;
}
