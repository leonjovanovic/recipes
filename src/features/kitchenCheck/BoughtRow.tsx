import type { BoughtAnswer, FoodItem } from '@/core/kitchenCheck';
import { colors } from '@/ui/theme';

import { Choices, type Choice } from './Choices';
import { FoodCard } from './FoodCard';

const CHOICES: readonly Choice<BoughtAnswer>[] = [
  {
    answer: 'still',
    label: '✓ Still have it',
    on: { backgroundColor: colors.green, color: colors.onPrimary },
  },
  {
    answer: 'used',
    label: 'Used up',
    on: { backgroundColor: colors.primaryText, color: colors.onPrimary },
  },
];

type BoughtRowProps = {
  item: FoodItem;
  answer?: BoughtAnswer;
  onAnswer: (answer: BoughtAnswer) => void;
};

/** An ingredient from the last shopping: still there, or used up (then it goes on the new list). */
export function BoughtRow({ item, answer, onAnswer }: BoughtRowProps) {
  return (
    <FoodCard item={item}>
      <Choices choices={CHOICES} answer={answer} onAnswer={onAnswer} />
    </FoodCard>
  );
}
