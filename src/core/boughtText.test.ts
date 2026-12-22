import { boughtText } from './boughtText';

const TUESDAY_MORNING = new Date(2026, 11, 22, 8, 0).getTime();
const at = (day: number, hour: number) => new Date(2026, 11, day, hour, 0).toISOString();

/** The day must follow the calendar: last evening is "yesterday", not "today" because it's under 24 hours. */
describe('boughtText', () => {
  it.each([
    [at(22, 7), 'You bought these today'],
    [at(21, 21), 'You bought these yesterday'],
    [at(19, 12), 'You bought these on Saturday'],
    [at(15, 12), 'You bought these 7 days ago'],
    [undefined, 'You bought these before'],
  ])('%s → %s', (boughtAt, text) => {
    expect(boughtText(boughtAt, TUESDAY_MORNING)).toBe(text);
  });
});
