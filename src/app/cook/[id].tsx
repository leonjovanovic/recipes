import { useLocalSearchParams } from 'expo-router';

import { CookScreen } from '@/features/cooking/CookScreen';

/** Cooking mode for one recipe, opened with Cook → in This week. */
export default function CookRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CookScreen id={id} />;
}
