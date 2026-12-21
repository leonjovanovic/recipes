import { StyleSheet, Text } from 'react-native';

import { PageScreen } from '@/ui/PageScreen';
import { colors, fonts, fontSize } from '@/ui/theme';

import { BeforeYouStart } from './BeforeYouStart';
import { CookingView } from './CookingView';
import { FinishView } from './FinishView';
import { useCookSession } from './useCookSession';
import { useTimerAlerts } from './useTimerAlerts';

/** Cooking one recipe: Before you start → cooking → How was it. Everything is saved as you go; the screen stays on. */
export function CookScreen({ id }: { id: string }) {
  const session = useCookSession(id);
  useTimerAlerts(session);
  if (!session) {
    return (
      <PageScreen title="Cooking">
        <Text style={styles.text}>This recipe isn&apos;t on the phone (any more).</Text>
      </PageScreen>
    );
  }
  if (session.view === 'prep') return <BeforeYouStart session={session} />;
  if (session.view === 'cook') return <CookingView session={session} />;
  return <FinishView session={session} />;
}

const styles = StyleSheet.create({
  text: { fontFamily: fonts.regular, fontSize: fontSize.md, color: colors.text },
});
