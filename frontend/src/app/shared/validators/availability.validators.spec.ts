import { FormControl, FormGroup } from '@angular/forms';
import { dateNotInPastValidator, tunisDateValue } from './date-not-in-past.validator';
import { endTimeAfterStartValidator } from './end-time-after-start.validator';

describe('availability validators', () => {
  it('rejects a date before today and accepts today', () => {
    const yesterday = new Date(`${tunisDateValue()}T00:00:00.000Z`);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdayValue = yesterday.toISOString().slice(0, 10);
    const todayValue = tunisDateValue();

    expect(dateNotInPastValidator(new FormControl(yesterdayValue))).toEqual({ dateInPast: true });
    expect(dateNotInPastValidator(new FormControl(todayValue))).toBeNull();
  });

  it('requires the end time to be later than the start time', () => {
    const controls = new FormGroup({
      startTime: new FormControl('09:30'),
      endTime: new FormControl('09:30'),
    });

    expect(endTimeAfterStartValidator(controls)).toEqual({ endTimeAfterStart: true });
    controls.controls.endTime.setValue('10:00');
    expect(endTimeAfterStartValidator(controls)).toBeNull();
  });
});
