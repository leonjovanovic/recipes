import { useLocalSearchParams } from 'expo-router';

import { RecipeScreen } from '@/features/recipe/RecipeScreen';

/** Recipe page, opened from the Library. */
export default function RecipeRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RecipeScreen id={id} />;
}
