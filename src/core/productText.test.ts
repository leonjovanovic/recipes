import { labelWithoutSize } from './productText';

/** Risk: a word Leon needs to find the product disappears with the size. */
describe('labelWithoutSize', () => {
  it('drops only a size at the end', () => {
    expect(labelWithoutSize('Limones, 1 kg')).toBe('Limones');
    expect(labelWithoutSize('Leche entera, 1,5 l')).toBe('Leche entera');
    expect(labelWithoutSize('Huevos, 12 unidades')).toBe('Huevos, 12 unidades');
    expect(labelWithoutSize('Tomate frito, receta artesana')).toBe('Tomate frito, receta artesana');
  });
});
