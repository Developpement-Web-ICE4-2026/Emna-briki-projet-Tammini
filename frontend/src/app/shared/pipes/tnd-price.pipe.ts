import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'tndPrice',
  standalone: true,
})
export class TndPricePipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    if (value === null || value === undefined || value === '') {
      return 'Tarif non communiqué';
    }

    const amount = Number(value);
    if (!Number.isFinite(amount)) {
      return 'Tarif non communiqué';
    }

    const formatted = new Intl.NumberFormat('fr-TN', {
      maximumFractionDigits: 2,
      useGrouping: false,
    }).format(amount);
    return `${formatted} DT`;
  }
}
