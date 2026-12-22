import { useLocalSearchParams } from 'expo-router';

import { KitchenCheckScreen } from '@/features/kitchenCheck/KitchenCheckScreen';

/** Kitchen check of one recipe (`?recipe=<id>`), or of all recipes that still need one. */
export default function KitchenCheckRoute() {
  const { recipe } = useLocalSearchParams<{ recipe?: string }>();
  return <KitchenCheckScreen recipeId={recipe} />;
}
