import { TndPricePipe } from './tnd-price.pipe';

describe('TndPricePipe', () => {
  const pipe = new TndPricePipe();

  it('formats a price in Tunisian dinars', () => {
    expect(pipe.transform(80)).toBe('80 DT');
  });

  it('returns a clear label when the price is unavailable', () => {
    expect(pipe.transform(null)).toBe('Tarif non communiqué');
  });
});
