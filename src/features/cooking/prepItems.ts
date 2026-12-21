import type { Step } from '@/core/content';
import { clockText, timeLeft } from '@/core/cooking';
import { timerMinutesFor } from '@/core/packMinutes';

import type { CookSession } from './useCookSession';

/** One row of "Before you start". `step` is set when the row has actions to show. */
export type PrepItem = {
  key: string;
  text: string;
  tag?: string;
  ticked: boolean;
  timer?: string;
  step?: Step;
  /** The "minutes on the pack" stepper, on a step that asks for them. */
  pack?: PackStepperValue;
  onToggle: () => void;
};

/** What the pack stepper shows and changes. */
export type PackStepperValue = {
  minutes: number;
  timerMinutes: number;
  minus: number;
  onChange: (minutes: number) => void;
};

/** The day-before checks, the pans to wash and the prep steps, in that order. */
export function prepItems(session: CookSession): PrepItem[] {
  const { recipe, phases, ticks, state, now } = session;
  const ahead = phases.ahead.map((index) => ({
    key: `ahead:${index}`,
    text: recipe.steps[index].title,
    tag: 'did you?',
    ticked: ticks.has(`ahead:${index}`),
    step: recipe.steps[index],
    onToggle: () => session.toggleTick(`ahead:${index}`),
  }));
  const wash = session.washTools.map((tool) => ({
    key: `wash:${tool.key}`,
    text: `Wash: ${tool.name}`,
    tag: 'from your kitchen check',
    ticked: ticks.has(`wash:${tool.key}`),
    onToggle: () => session.toggleTick(`wash:${tool.key}`),
  }));
  const prep = phases.prep.map((index) => {
    const step = recipe.steps[index];
    const own = state.get(index);
    const left = step.handsOff ? timeLeft(step, own, now) : undefined;
    return {
      key: `prep:${index}`,
      text: step.title,
      ticked: own?.doneAt !== undefined || own?.startedAt !== undefined,
      timer:
        left !== undefined
          ? left > 0
            ? clockText(left)
            : 'ready'
          : step.handsOff
            ? `${step.minutes} min`
            : undefined,
      step,
      pack: packStepper(session, step),
      onToggle: () => session.togglePrepStep(index),
    };
  });
  return [...ahead, ...wash, ...prep];
}

function packStepper(session: CookSession, step: Step): PackStepperValue | undefined {
  const pack = step.packMinutes;
  if (!pack) return undefined;
  const minutes = session.packMinutes(pack);
  return {
    minutes,
    timerMinutes: timerMinutesFor(pack, minutes),
    minus: pack.minus,
    onChange: (value) => session.setPackMinutes(pack, value),
  };
}

/** The row to open next: the first one after `after` with actions that isn't ticked, else an earlier one. */
export function nextOpenKey(items: readonly PrepItem[], after?: string): string | undefined {
  const start = after === undefined ? 0 : items.findIndex((item) => item.key === after) + 1;
  const ordered = [...items.slice(start), ...items.slice(0, start)];
  return ordered.find((item) => item.step && !item.ticked && item.key !== after)?.key;
}
