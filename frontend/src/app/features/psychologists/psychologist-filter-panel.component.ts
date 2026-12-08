import { Component, input, output } from '@angular/core';
import { AgeGroup, Concern, Specialty } from '../../core/models/reference-data.model';
import { PsychologistSearchFilters } from '../../core/models/psychologist.model';

export type PsychologistFacetKey =
  | 'specialtyId'
  | 'concernId'
  | 'ageGroupId'
  | 'language'
  | 'priceMin'
  | 'priceMax'
  | 'sort';

@Component({
  selector: 'app-psychologist-filter-panel',
  template: `
    <div class="space-y-5">
      <div>
        <label class="mb-2 block text-sm font-semibold text-ink" [for]="idPrefix() + '-search'">
          Rechercher un nom
        </label>
        <input
          [id]="idPrefix() + '-search'"
          class="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
          type="search"
          autocomplete="off"
          placeholder="Prénom ou nom"
          [value]="searchText()"
          (input)="textChanged.emit({ key: 'search', value: inputValue($event) })"
        />
      </div>

      <div>
        <label class="mb-2 block text-sm font-semibold text-ink" [for]="idPrefix() + '-city'">
          Ville
        </label>
        <input
          [id]="idPrefix() + '-city'"
          class="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
          type="search"
          autocomplete="address-level2"
          placeholder="Ex. Tunis"
          [value]="cityText()"
          (input)="textChanged.emit({ key: 'city', value: inputValue($event) })"
        />
      </div>

      <div>
        <label class="mb-2 block text-sm font-semibold text-ink" [for]="idPrefix() + '-specialty'">
          Spécialité
        </label>
        <select
          [id]="idPrefix() + '-specialty'"
          class="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
          [value]="filters().specialtyId ?? ''"
          (change)="selectChanged('specialtyId', $event)"
        >
          <option value="">Toutes les spécialités</option>
          @for (specialty of specialties(); track specialty.id) {
            <option [value]="specialty.id">{{ specialty.name }}</option>
          }
        </select>
      </div>

      <div>
        <label class="mb-2 block text-sm font-semibold text-ink" [for]="idPrefix() + '-concern'">
          Motif d'accompagnement
        </label>
        <select
          [id]="idPrefix() + '-concern'"
          class="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
          [value]="filters().concernId ?? ''"
          (change)="selectChanged('concernId', $event)"
        >
          <option value="">Tous les motifs</option>
          @for (concern of concerns(); track concern.id) {
            <option [value]="concern.id">{{ concern.name }}</option>
          }
        </select>
      </div>

      <div>
        <label class="mb-2 block text-sm font-semibold text-ink" [for]="idPrefix() + '-age-group'">
          Tranche d'âge
        </label>
        <select
          [id]="idPrefix() + '-age-group'"
          class="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
          [value]="filters().ageGroupId ?? ''"
          (change)="selectChanged('ageGroupId', $event)"
        >
          <option value="">Tous les âges</option>
          @for (ageGroup of ageGroups(); track ageGroup.id) {
            <option [value]="ageGroup.id">{{ ageGroup.name }}</option>
          }
        </select>
      </div>

      <div>
        <label class="mb-2 block text-sm font-semibold text-ink" [for]="idPrefix() + '-language'">
          Langue
        </label>
        <select
          [id]="idPrefix() + '-language'"
          class="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
          [value]="filters().language ?? ''"
          (change)="selectChanged('language', $event)"
        >
          <option value="">Toutes les langues</option>
          <option value="AR">Arabe</option>
          <option value="FR">Français</option>
          <option value="EN">Anglais</option>
        </select>
      </div>

      <fieldset>
        <legend class="mb-2 text-sm font-semibold text-ink">Tarif par consultation (DT)</legend>
        <div class="grid grid-cols-2 gap-3">
          <label class="text-xs text-ink/70" [for]="idPrefix() + '-price-min'">
            Minimum
            <input
              [id]="idPrefix() + '-price-min'"
              class="mt-1 w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              type="number"
              min="0"
              step="1"
              [value]="filters().priceMin ?? ''"
              (change)="priceChanged('priceMin', $event)"
            />
          </label>
          <label class="text-xs text-ink/70" [for]="idPrefix() + '-price-max'">
            Maximum
            <input
              [id]="idPrefix() + '-price-max'"
              class="mt-1 w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              type="number"
              min="0"
              step="1"
              [value]="filters().priceMax ?? ''"
              (change)="priceChanged('priceMax', $event)"
            />
          </label>
        </div>
      </fieldset>

      <div>
        <label class="mb-2 block text-sm font-semibold text-ink" [for]="idPrefix() + '-sort'">
          Trier par
        </label>
        <select
          [id]="idPrefix() + '-sort'"
          class="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
          [value]="filters().sort ?? 'name'"
          (change)="selectChanged('sort', $event)"
        >
          <option value="name">Nom</option>
          <option value="price_asc">Tarif : du plus bas au plus élevé</option>
          <option value="price_desc">Tarif : du plus élevé au plus bas</option>
          <option value="experience">Expérience</option>
        </select>
      </div>

      <button
        class="w-full rounded-xl border border-ink/25 px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-soft-blue/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
        type="button"
        (click)="reset.emit()"
      >
        Réinitialiser
      </button>
    </div>
  `,
})
export class PsychologistFilterPanelComponent {
  readonly idPrefix = input.required<string>();
  readonly filters = input.required<PsychologistSearchFilters>();
  readonly searchText = input('');
  readonly cityText = input('');
  readonly specialties = input<Specialty[]>([]);
  readonly concerns = input<Concern[]>([]);
  readonly ageGroups = input<AgeGroup[]>([]);
  readonly filterChanged = output<{ key: PsychologistFacetKey; value: string | number | undefined }>();
  readonly textChanged = output<{ key: 'search' | 'city'; value: string }>();
  readonly reset = output<void>();

  inputValue(event: Event): string {
    const target = event.target;
    return target instanceof HTMLInputElement ? target.value : '';
  }

  selectChanged(key: PsychologistFacetKey, event: Event): void {
    const target = event.target;
    if (target instanceof HTMLSelectElement) {
      this.filterChanged.emit({ key, value: target.value || undefined });
    }
  }

  priceChanged(key: 'priceMin' | 'priceMax', event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    this.filterChanged.emit({
      key,
      value: target.value === '' ? undefined : Number(target.value),
    });
  }
}
