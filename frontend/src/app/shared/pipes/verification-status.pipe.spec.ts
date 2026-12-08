import { VerificationStatusPipe } from './verification-status.pipe';

describe('VerificationStatusPipe', () => {
  const pipe = new VerificationStatusPipe();

  it('translates verification states into French', () => {
    expect(pipe.transform('EN_ATTENTE')).toBe('En attente');
    expect(pipe.transform('VERIFIE')).toBe('Vérifié');
    expect(pipe.transform('REFUSE')).toBe('Refusé');
    expect(pipe.transform('A_COMPLETER')).toBe('À compléter');
  });
});
