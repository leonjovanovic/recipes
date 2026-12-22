import type Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import type { Verdict } from '@/core/library';

/** How a verdict looks and reads everywhere: its name, the name of its section, what it means, its icon. */
export const VERDICTS: Readonly<
  Record<
    Verdict,
    { label: string; section: string; text: string; icon: ComponentProps<typeof Ionicons>['name'] }
  >
> = {
  'to-try': {
    label: 'To try',
    section: 'To try',
    text: 'Not cooked yet, or try it once more',
    icon: 'sparkles',
  },
  favourite: {
    label: 'Favourite',
    section: 'Favourites',
    text: 'Loved it, make again',
    icon: 'heart',
  },
  everyday: {
    label: 'Everyday',
    section: 'Everyday',
    text: 'Good and easy, a regular',
    icon: 'repeat',
  },
  'not-again': {
    label: 'Not again',
    section: 'Not again',
    text: 'Goes to the bottom of Recipes',
    icon: 'close',
  },
};
