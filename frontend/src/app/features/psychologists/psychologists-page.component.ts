import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import {
  EMPTY,
  Subject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  switchMap,
  tap,
} from 'rxjs';
import { AgeGroupService } from '../../core/services/age-group.service';
import { ConcernService } from '../../core/services/concern.service';
import { PsychologistService } from '../../core/services/psychologist.service';
import { SpecialtyService } from '../../core/services/specialty.service';
import { PsychologistSearchFilters, PsychologistSort } from '../../core/models/psychologist.model';
import {
  PsychologistFacetKey,
  PsychologistFilterPanelComponent,
} from './psychologist-filter-panel.component';
import { PsychologistListComponent } from './psychologist-list.component';

const PAGE_SIZE = 9;
const DEFAULT_SORT: PsychologistSort = 'name';

@Component({
  selector: 'app-psychologists-page',
  imports: [PsychologistFilterPanelComponent, PsychologistListComponent],
  template: `
    <main class="min-h-[65vh] bg-[#F7F2EA] px-5 py-10 md:px-8 md:py-14">
      <div class="mx-auto max-w-7xl">
        <header class="max-w-3xl">
          <p class="text-sm font-semibold tracking-[0.16em] text-ink/60">DES PROFESSIONNELS VÉRIFIÉS</p>
          <h1 class="mt-3 font-serif text-4xl font-light leading-tight text-ink md:text-5xl">
            Trouver un psychologue, à votre rythme.
          </h1>
          <p class="mt-4 max-w-2xl text-base leading-7 text-ink/75">
            Parcourez les profils et choisissez les critères qui comptent pour vous. Vous pouvez
            aussi explorer sans remplir de questionnaire.
          </p>
        </header>

        <div class="mt-8 flex items-center justify-between gap-4 lg:hidden">
          @if (!psychologists.error() && !priceRangeInvalid()) {
            <p class="text-sm font-semibold text-ink" aria-live="polite">
              {{ psychologists.total() }} psychologue{{ psychologists.total() === 1 ? '' : 's' }}
            </p>
          }
          <button
            class="inline-flex items-center gap-2 rounded-xl border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            type="button"
            [attr.aria-expanded]="mobileFiltersOpen()"
            aria-controls="mobile-psychologist-filters"
            (click)="mobileFiltersOpen.set(true)"
          >
            Filtres
            <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M3 5h14M5.5 10h9M8 15h4" stroke-linecap="round" />
            </svg>
          </button>
        </div>

        @if (filterOptionsError()) {
          <p class="mt-5 rounded-xl border border-blush bg-white px-4 py-3 text-sm text-ink" role="alert">
            Certaines options de filtre n'ont pas pu être chargées.
          </p>
        }

        <div class="mt-8 grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <aside class="hidden rounded-2xl border border-ink/10 bg-white p-5 shadow-sm lg:block">
            <h2 class="mb-5 font-serif text-2xl font-medium text-ink">Affiner ma recherche</h2>
            <app-psychologist-filter-panel
              idPrefix="desktop"
              [filters]="filters()"
              [searchText]="searchDraft()"
              [cityText]="cityDraft()"
              [specialties]="specialtyService.specialties()"
              [concerns]="concernService.concerns()"
              [ageGroups]="ageGroupService.ageGroups()"
              (filterChanged)="updateFacet($event.key, $event.value)"
              (textChanged)="queueTextFilter($event.key, $event.value)"
              (reset)="resetFilters()"
            />
          </aside>

          <section aria-label="Résultats de la recherche">
            @if (!psychologists.error() && !priceRangeInvalid()) {
              <div class="mb-5 hidden items-end justify-between gap-4 lg:flex">
                <div>
                  <h2 id="results-heading" class="font-serif text-2xl font-medium text-ink">
                    {{ psychologists.total() }} psychologue{{ psychologists.total() === 1 ? '' : 's' }}
                  </h2>
                  <p class="mt-1 text-sm text-ink/65">Profils vérifiés, consultations au cabinet</p>
                </div>
              </div>
            }

            @if (priceRangeInvalid()) {
              <p class="mb-5 rounded-xl border border-blush bg-white px-4 py-3 text-sm text-ink" role="alert">
                Le tarif minimum doit être inférieur ou égal au tarif maximum.
              </p>
            } @else if (psychologists.error()) {
              <p class="mb-5 rounded-xl border border-blush bg-white px-4 py-3 text-sm text-ink" role="alert">
                {{ psychologists.error() }}
              </p>
            }

            @if (!priceRangeInvalid() && !psychologists.error()) {
              <app-psychologist-list
                [psychologists]="psychologists.items()"
                [loading]="psychologists.loading()"
                (selected)="viewProfile($event)"
              />

              @if (totalPages() > 1) {
                <nav class="mt-8 flex items-center justify-center gap-4" aria-label="Pagination des profils">
                  <button
                    class="rounded-xl border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    type="button"
                    [disabled]="currentPage() <= 1 || psychologists.loading()"
                    (click)="changePage(currentPage() - 1)"
                  >
                    Précédent
                  </button>
                  <span class="text-sm text-ink/75" aria-live="polite">
                    Page {{ currentPage() }} sur {{ totalPages() }}
                  </span>
                  <button
                    class="rounded-xl border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    type="button"
                    [disabled]="currentPage() >= totalPages() || psychologists.loading()"
                    (click)="changePage(currentPage() + 1)"
                  >
                    Suivant
                  </button>
                </nav>
              }
            }
          </section>
        </div>
      </div>
    </main>

    @if (mobileFiltersOpen()) {
      <div
        class="filter-overlay fixed inset-0 z-50 bg-ink/45 lg:hidden"
        role="presentation"
        (click)="closeOnBackdrop($event)"
      >
        <aside
          id="mobile-psychologist-filters"
          class="filter-panel fixed inset-y-0 right-0 w-[min(22rem,92vw)] overflow-y-auto bg-[#F7F2EA] p-5 shadow-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-filters-heading"
          (keydown.escape)="mobileFiltersOpen.set(false)"
        >
          <div class="mb-5 flex items-center justify-between gap-4">
            <h2 id="mobile-filters-heading" class="font-serif text-2xl font-medium text-ink">
              Affiner ma recherche
            </h2>
            <button
              class="rounded-lg p-2 text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-primary"
              type="button"
              aria-label="Fermer les filtres"
              autofocus
              (click)="mobileFiltersOpen.set(false)"
            >
              <svg aria-hidden="true" class="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7">
                <path d="m5 5 10 10M15 5 5 15" stroke-linecap="round" />
              </svg>
            </button>
          </div>
          <app-psychologist-filter-panel
            idPrefix="mobile"
            [filters]="filters()"
            [searchText]="searchDraft()"
            [cityText]="cityDraft()"
            [specialties]="specialtyService.specialties()"
            [concerns]="concernService.concerns()"
            [ageGroups]="ageGroupService.ageGroups()"
            (filterChanged)="updateFacet($event.key, $event.value)"
            (textChanged)="queueTextFilter($event.key, $event.value)"
            (reset)="resetFilters()"
          />
          <button
            class="mt-5 w-full rounded-xl bg-primary px-4 py-3 font-semibold text-ink hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
            type="button"
            (click)="mobileFiltersOpen.set(false)"
          >
            Voir les résultats
          </button>
        </aside>
      </div>
    }

  `,
  styles: [
    `
      .filter-overlay {
        animation: filter-fade-in 180ms ease-out both;
      }

      .filter-panel {
        animation: filter-slide-in 220ms ease-out both;
      }

      @keyframes filter-fade-in {
        from {
          opacity: 0;
        }

        to {
          opacity: 1;
        }
      }

      @keyframes filter-slide-in {
        from {
          transform: translateX(100%);
        }

        to {
          transform: translateX(0);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .filter-overlay,
        .filter-panel {
          animation: none;
        }
      }
    `,
  ],
})
export class PsychologistsPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchChanges = new Subject<string>();
  private readonly cityChanges = new Subject<string>();

  readonly psychologists = inject(PsychologistService);
  readonly specialtyService = inject(SpecialtyService);
  readonly concernService = inject(ConcernService);
  readonly ageGroupService = inject(AgeGroupService);
  readonly filters = signal<PsychologistSearchFilters>(this.defaultFilters());
  readonly searchDraft = signal('');
  readonly cityDraft = signal('');
  readonly mobileFiltersOpen = signal(false);
  readonly filterOptionsError = signal(false);
  readonly totalPages = computed(() =>
    Math.ceil(this.psychologists.total() / PAGE_SIZE),
  );
  readonly currentPage = computed(() => this.filters().page ?? 1);
  readonly priceRangeInvalid = computed(() => this.hasInvalidPriceRange(this.filters()));

  constructor() {
    this.searchChanges
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.updateTextFilter('search', value));
    this.cityChanges
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.updateTextFilter('city', value));

    this.route.queryParamMap
      .pipe(
        map((params) => this.parseFilters(params)),
        distinctUntilChanged((previous, current) => JSON.stringify(previous) === JSON.stringify(current)),
        tap((filters) => {
          this.filters.set(filters);
          this.searchDraft.set(filters.search ?? '');
          this.cityDraft.set(filters.city ?? '');
        }),
        switchMap((filters) => {
          if (this.hasInvalidPriceRange(filters)) {
            return EMPTY;
          }
          return this.psychologists.search(filters).pipe(catchError(() => EMPTY));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();

    this.loadFilterOptions();
  }

  queueTextFilter(key: 'search' | 'city', value: string): void {
    if (key === 'search') {
      this.searchDraft.set(value);
      this.searchChanges.next(value);
    } else {
      this.cityDraft.set(value);
      this.cityChanges.next(value);
    }
  }

  updateFacet(key: PsychologistFacetKey, value: string | number | undefined): void {
    const next = { ...this.filters(), page: 1 };
    switch (key) {
      case 'specialtyId':
        next.specialtyId = typeof value === 'string' ? value : undefined;
        break;
      case 'concernId':
        next.concernId = typeof value === 'string' ? value : undefined;
        break;
      case 'ageGroupId':
        next.ageGroupId = typeof value === 'string' ? value : undefined;
        break;
      case 'language':
        next.language =
          value === 'AR' || value === 'FR' || value === 'EN' ? value : undefined;
        break;
      case 'priceMin':
        next.priceMin = typeof value === 'number' ? value : undefined;
        break;
      case 'priceMax':
        next.priceMax = typeof value === 'number' ? value : undefined;
        break;
      case 'sort':
        next.sort = this.isSort(value) ? value : DEFAULT_SORT;
        break;
    }
    this.syncFilters(next);
  }

  resetFilters(): void {
    this.searchDraft.set('');
    this.cityDraft.set('');
    this.searchChanges.next('');
    this.cityChanges.next('');
    this.mobileFiltersOpen.set(false);
    this.filters.set(this.defaultFilters());
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
      replaceUrl: true,
    });
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages()) {
      return;
    }
    this.syncFilters({ ...this.filters(), page });
  }

  viewProfile(id: string): void {
    void this.router.navigate(['/psychologists', id], {
      queryParams: this.route.snapshot.queryParams,
    });
  }

  closeOnBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.mobileFiltersOpen.set(false);
    }
  }

  private updateTextFilter(key: 'search' | 'city', value: string): void {
    const next = { ...this.filters(), page: 1 };
    if (key === 'search') {
      next.search = value.trim() || undefined;
    } else {
      next.city = value.trim() || undefined;
    }
    this.syncFilters(next);
  }

  private syncFilters(filters: PsychologistSearchFilters): void {
    this.filters.set(filters);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: filters.search || null,
        city: filters.city || null,
        specialtyId: filters.specialtyId || null,
        concernId: filters.concernId || null,
        ageGroupId: filters.ageGroupId || null,
        language: filters.language || null,
        priceMin: filters.priceMin ?? null,
        priceMax: filters.priceMax ?? null,
        sort: filters.sort === DEFAULT_SORT ? null : filters.sort || null,
        page: filters.page === 1 ? null : filters.page ?? null,
      },
      replaceUrl: true,
    });
  }

  private parseFilters(params: ParamMap): PsychologistSearchFilters {
    return {
      search: params.get('search')?.trim() || undefined,
      city: params.get('city')?.trim() || undefined,
      specialtyId: params.get('specialtyId') || undefined,
      concernId: params.get('concernId') || undefined,
      ageGroupId: params.get('ageGroupId') || undefined,
      language: this.parseLanguage(params.get('language')),
      priceMin: this.parsePrice(params.get('priceMin')),
      priceMax: this.parsePrice(params.get('priceMax')),
      sort: this.parseSort(params.get('sort')),
      page: this.parsePage(params.get('page')),
      limit: PAGE_SIZE,
    };
  }

  private parsePrice(value: string | null): number | undefined {
    if (value === null || value.trim() === '') {
      return undefined;
    }
    const price = Number(value);
    return Number.isFinite(price) && price >= 0 ? price : undefined;
  }

  private parsePage(value: string | null): number {
    if (value === null || !/^[1-9]\d*$/.test(value)) {
      return 1;
    }
    const page = Number(value);
    return Number.isSafeInteger(page) ? page : 1;
  }

  private parseLanguage(value: string | null): 'AR' | 'FR' | 'EN' | undefined {
    return value === 'AR' || value === 'FR' || value === 'EN' ? value : undefined;
  }

  private parseSort(value: string | null): PsychologistSort {
    return value === 'price_asc' || value === 'price_desc' || value === 'experience'
      ? value
      : DEFAULT_SORT;
  }

  private isSort(value: string | number | undefined): value is PsychologistSort {
    return value === 'name' || value === 'price_asc' || value === 'price_desc' || value === 'experience';
  }

  private hasInvalidPriceRange(filters: PsychologistSearchFilters): boolean {
    return (
      filters.priceMin !== undefined &&
      filters.priceMax !== undefined &&
      filters.priceMin > filters.priceMax
    );
  }

  private defaultFilters(): PsychologistSearchFilters {
    return { page: 1, limit: PAGE_SIZE, sort: DEFAULT_SORT };
  }

  private loadFilterOptions(): void {
    this.specialtyService.list().pipe(catchError(() => {
      this.filterOptionsError.set(true);
      return EMPTY;
    }), takeUntilDestroyed(this.destroyRef)).subscribe();
    this.concernService.list().pipe(catchError(() => {
      this.filterOptionsError.set(true);
      return EMPTY;
    }), takeUntilDestroyed(this.destroyRef)).subscribe();
    this.ageGroupService.list().pipe(catchError(() => {
      this.filterOptionsError.set(true);
      return EMPTY;
    }), takeUntilDestroyed(this.destroyRef)).subscribe();
  }
}
