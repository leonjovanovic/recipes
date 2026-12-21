import { Text } from 'react-native';

import { goBackOrHome } from '@/ui/navigation';
import { Screen } from '@/ui/Screen';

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
      <Screen>
        <Text onPress={goBackOrHome}>This recipe isn&apos;t on the phone (any more). ‹ Back</Text>
      </Screen>
    );
  }
  return (
    <Screen>
      {session.view === 'prep' && <BeforeYouStart session={session} />}
      {session.view === 'cook' && <CookingView session={session} />}
      {session.view === 'finish' && <FinishView session={session} />}
    </Screen>
  );
}
