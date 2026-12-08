import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import {
  Concern,
  ConcernCategory,
  Specialty,
} from '../../core/models/reference-data.model';
import { ConcernService } from '../../core/services/concern.service';
import { NotificationService } from '../../core/services/notification.service';
import { SpecialtyService } from '../../core/services/specialty.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { DataTableColumn, DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../shared/components/search-input/search-input.component';
import { apiErrorMessage } from '../../shared/utils/api-error-message';
import { noWhitespaceValidator } from '../../shared/validators/no-whitespace.validator';

type DeleteTarget =
  | { kind: 'category'; id: string; name: string }
  | { kind: 'concern'; id: string; name: string };

@Component({
  selector: 'app-concerns-page',
  imports: [ReactiveFormsModule, DataTableComponent, SearchInputComponent, ConfirmDialogComponent],
  template: `
    <main class="space-y-6">
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="text-sm font-semibold text-ink/60">Référentiels</p>
          <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Mots-clés</h2>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-ink/70">
            Organisez les catégories et les motifs d'accompagnement reliés aux spécialités.
          </p>
        </div>
        <button
          class="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
          [disabled]="!selectedCategoryId()"
          (click)="startCreateConcern()"
        >
          Ajouter un mot-clé
        </button>
      </header>

      @if (error()) {
        <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
          {{ error() }}
        </p>
      }

      <div class="grid items-start gap-5 lg:grid-cols-[minmax(280px,1fr)_2fr]">
        <section class="rounded-2xl bg-white p-4 shadow-sm md:p-5">
          <div class="flex items-center justify-between gap-3">
            <h3 class="font-serif text-2xl font-medium text-ink">Catégories</h3>
            <button
              class="rounded-lg border border-ink/15 px-3 py-2 text-sm font-semibold text-ink hover:bg-beige/30"
              type="button"
              (click)="startCreateCategory()"
            >
              Ajouter
            </button>
          </div>
          <div class="my-4">
            <app-search-input
              id="category-search"
              label="Rechercher une catégorie"
              placeholder="Rechercher une catégorie…"
              (searchChange)="loadCategories($event)"
            />
          </div>

          @if (categoryLoading()) {
            <p class="py-5 text-center text-sm text-ink/60" role="status">Chargement des catégories…</p>
          } @else if (visibleCategories().length === 0) {
            <p class="rounded-xl bg-beige/25 px-4 py-5 text-sm text-ink/65">
              Aucune catégorie trouvée. Vous pouvez en ajouter une.
            </p>
          } @else {
            <ul class="space-y-2">
              @for (category of visibleCategories(); track category.id) {
                <li
                  class="group flex items-center justify-between gap-3 rounded-xl border-l-[3px] py-2 pl-3 pr-2 transition"
                  [class.border-primary]="selectedCategoryId() === category.id"
                  [class.bg-soft-blue/60]="selectedCategoryId() === category.id"
                  [class.border-transparent]="selectedCategoryId() !== category.id"
                  [class.hover:bg-beige/25]="selectedCategoryId() !== category.id"
                >
                  <button
                    class="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                    type="button"
                    [attr.aria-pressed]="selectedCategoryId() === category.id"
                    (click)="selectCategory(category)"
                  >
                    <span
                      class="block truncate font-medium text-ink"
                      [title]="category.name"
                    >
                      {{ category.name }}
                    </span>
                    <span class="mt-0.5 block text-xs text-ink/60">
                      {{ concernCount(category.id) }} mot-clé{{ concernCount(category.id) === 1 ? '' : 's' }}
                    </span>
                  </button>
                  <div class="flex shrink-0 gap-1 opacity-100 transition md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                    <button
                      class="rounded-lg p-2 text-ink/70 transition hover:bg-soft-blue/50 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                      type="button"
                      aria-label="Modifier la catégorie"
                      title="Modifier la catégorie"
                      (click)="editCategory(category)"
                    >
                      <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <path d="m4 16.5-.8 4.3 4.3-.8L20 7.5 16.5 4 4 16.5Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                        <path d="m14.8 5.7 3.5 3.5" stroke="currentColor" stroke-width="1.7" />
                      </svg>
                    </button>
                    <button
                      class="rounded-lg p-2 text-ink/70 transition hover:bg-blush/45 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-primary"
                      type="button"
                      aria-label="Supprimer la catégorie"
                      title="Supprimer la catégorie"
                      (click)="askDeleteCategory(category)"
                    >
                      <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    </button>
                  </div>
                </li>
              }
            </ul>
          }

          @if (categoryFormOpen()) {
            <form class="mt-5 space-y-3 border-t border-ink/10 pt-5" [formGroup]="categoryForm" (ngSubmit)="saveCategory()">
              <h4 class="font-semibold text-ink">
                {{ editingCategory() ? 'Modifier la catégorie' : 'Créer une catégorie' }}
              </h4>
              <label class="sr-only" for="category-name">Nom de la catégorie</label>
              <input
                id="category-name"
                class="w-full rounded-xl border border-ink/20 px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                formControlName="name"
                maxlength="80"
                placeholder="Nom de la catégorie"
                required
              />
              @if (categoryForm.controls.name.touched && categoryForm.controls.name.invalid) {
                <p class="text-sm text-red-700">Saisissez un nom valide (2 à 80 caractères).</p>
              }
              <div class="flex gap-2">
                <button class="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white" type="submit">
                  {{ editingCategory() ? 'Enregistrer' : 'Créer' }}
                </button>
                <button class="rounded-lg border border-ink/20 px-4 py-2 text-sm font-semibold text-ink" type="button" (click)="closeCategoryForm()">
                  Annuler
                </button>
              </div>
            </form>
          }
        </section>

        <section class="min-w-0 rounded-2xl bg-white p-4 shadow-sm md:p-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="min-w-0">
              <h3 class="font-serif text-2xl font-medium text-ink">Mots-clés de la catégorie</h3>
              @if (selectedCategory(); as category) {
                <p class="mt-1 truncate text-sm text-ink/65" [title]="category.name">{{ category.name }}</p>
              } @else {
                <p class="mt-1 text-sm text-ink/65">Sélectionnez une catégorie pour afficher ses mots-clés.</p>
              }
            </div>
          </div>
          <div class="my-4 max-w-sm">
            <app-search-input
              id="concern-search"
              label="Rechercher un mot-clé"
              placeholder="Rechercher un mot-clé…"
              (searchChange)="setConcernSearch($event)"
            />
          </div>
          <app-data-table
            [rows]="visibleConcerns()"
            [columns]="concernColumns"
            [loading]="concernLoading()"
            (edit)="editConcern($event)"
            (delete)="askDeleteConcern($event)"
          />
          @if (!selectedCategoryId() && !categoryLoading()) {
            <p class="mt-3 text-sm text-ink/60">Créez ou sélectionnez une catégorie pour ajouter des mots-clés.</p>
          }
        </section>
      </div>

      @if (concernFormOpen()) {
        <section class="rounded-2xl bg-white p-5 shadow-sm md:p-7">
          <div class="flex items-start justify-between gap-4">
            <h3 class="font-serif text-2xl font-medium text-ink">
              {{ editingConcern() ? 'Modifier le mot-clé' : 'Créer un mot-clé' }}
            </h3>
            <button class="text-sm font-medium text-ink/70 underline" type="button" (click)="closeConcernForm()">
              Fermer
            </button>
          </div>
          <form class="mt-5 grid gap-4 md:max-w-3xl" [formGroup]="concernForm" (ngSubmit)="saveConcern()">
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="concern-name">Nom</label>
              <input id="concern-name" class="w-full rounded-xl border border-ink/20 px-4 py-3 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" formControlName="name" maxlength="80" required />
              @if (concernForm.controls.name.touched && concernForm.controls.name.invalid) {
                <p class="mt-1 text-sm text-red-700">Saisissez un nom valide (2 à 80 caractères).</p>
              }
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="concern-category">Catégorie</label>
              <select id="concern-category" class="w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" formControlName="categoryId" required>
                @for (category of service.categories(); track category.id) {
                  <option [value]="category.id">{{ category.name }}</option>
                }
              </select>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="concern-specialties">
                Spécialités associées
              </label>
              <select
                id="concern-specialties"
                class="min-h-36 w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                formControlName="specialtyIds"
                multiple
              >
                @for (specialty of specialtyService.specialties(); track specialty.id) {
                  <option [value]="specialty.id">{{ specialty.name }}</option>
                }
              </select>
              <p class="mt-1 text-xs text-ink/60">Maintenez Ctrl (ou ⌘) pour sélectionner plusieurs spécialités.</p>
            </div>
            <div class="flex gap-3">
              <button class="rounded-xl bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary/90" type="submit">
                {{ editingConcern() ? 'Enregistrer' : 'Créer' }}
              </button>
              <button class="rounded-xl border border-ink/20 px-5 py-2.5 font-semibold text-ink" type="button" (click)="closeConcernForm()">
                Annuler
              </button>
            </div>
          </form>
        </section>
      }

      @if (deleteTarget(); as target) {
        <app-confirm-dialog
          [title]="target.kind === 'category' ? 'Supprimer cette catégorie ?' : 'Supprimer ce mot-clé ?'"
          [message]="'« ' + target.name + ' » sera supprimé si aucune donnée ne l’utilise encore.'"
          (confirmed)="confirmDelete()"
          (cancelled)="deleteTarget.set(null)"
        />
      }
    </main>
  `,
})
export class ConcernsPageComponent {
  readonly service = inject(ConcernService);
  readonly specialtyService = inject(SpecialtyService);
  private readonly notifications = inject(NotificationService);
  readonly concernColumns: DataTableColumn[] = [
    { key: 'name', label: 'Mot-clé' },
    { key: 'specialties', label: 'Spécialités' },
  ];
  readonly categoryLoading = signal(false);
  readonly concernLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly selectedCategoryId = signal<string | null>(null);
  readonly categorySearch = signal('');
  readonly concernSearch = signal('');
  readonly categoryFormOpen = signal(false);
  readonly concernFormOpen = signal(false);
  readonly editingCategory = signal<ConcernCategory | null>(null);
  readonly editingConcern = signal<Concern | null>(null);
  readonly deleteTarget = signal<DeleteTarget | null>(null);
  readonly visibleCategories = computed(() => {
    const search = this.categorySearch().trim().toLocaleLowerCase();
    return this.service
      .categories()
      .filter((category) => !search || category.name.toLocaleLowerCase().includes(search));
  });
  readonly selectedCategory = computed(
    () => this.service.categories().find((category) => category.id === this.selectedCategoryId()) ?? null,
  );
  readonly visibleConcerns = computed(() =>
    this.service.concerns().filter((concern) => {
      const search = this.concernSearch().trim().toLocaleLowerCase();
      return (
        concern.categoryId === this.selectedCategoryId() &&
        (!search || concern.name.toLocaleLowerCase().includes(search))
      );
    }),
  );
  readonly categoryForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(80), noWhitespaceValidator],
    }),
  });
  readonly concernForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(80), noWhitespaceValidator],
    }),
    categoryId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    specialtyIds: new FormControl<string[]>([], { nonNullable: true }),
  });

  constructor() {
    this.loadCategories();
    this.loadConcerns();
    this.specialtyService.list().subscribe({ error: (error: unknown) => this.showError(error) });
  }

  loadCategories(search = ''): void {
    this.categorySearch.set(search);
    this.categoryLoading.set(true);
    this.service
      .listCategories(search)
      .pipe(finalize(() => this.categoryLoading.set(false)))
      .subscribe({
        next: (categories) => {
          if (!categories.some((category) => category.id === this.selectedCategoryId())) {
            this.selectedCategoryId.set(categories[0]?.id ?? null);
          }
        },
        error: (error: unknown) => this.showError(error),
      });
  }

  setConcernSearch(search: string): void {
    this.concernSearch.set(search);
  }

  loadConcerns(): void {
    this.concernLoading.set(true);
    this.service
      .list()
      .pipe(finalize(() => this.concernLoading.set(false)))
      .subscribe({ error: (error: unknown) => this.showError(error) });
  }

  concernCount(categoryId: string): number {
    return this.service.concerns().filter((concern) => concern.categoryId === categoryId).length;
  }

  selectCategory(category: ConcernCategory): void {
    this.selectedCategoryId.set(category.id);
    this.error.set(null);
  }

  startCreateCategory(): void {
    this.editingCategory.set(null);
    this.categoryForm.reset({ name: '' });
    this.categoryFormOpen.set(true);
    this.error.set(null);
  }

  editCategory(category: ConcernCategory): void {
    this.editingCategory.set(category);
    this.categoryForm.reset({ name: category.name });
    this.categoryFormOpen.set(true);
    this.error.set(null);
  }

  saveCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const name = this.categoryForm.controls.name.value.trim();
    const current = this.editingCategory();
    const request = current
      ? this.service.updateCategory(current.id, { name })
      : this.service.createCategory({ name });
    request.subscribe({
      next: (category) => {
        this.notifications.show(current ? 'Catégorie mise à jour.' : 'Catégorie créée.');
        this.selectedCategoryId.set(category.id);
        this.closeCategoryForm();
        this.loadCategories(this.categorySearch());
      },
      error: (error: unknown) => this.showError(error),
    });
  }

  closeCategoryForm(): void {
    this.categoryFormOpen.set(false);
    this.editingCategory.set(null);
    this.categoryForm.reset({ name: '' });
  }

  startCreateConcern(): void {
    const categoryId = this.selectedCategoryId();
    if (!categoryId) return;
    this.editingConcern.set(null);
    this.concernForm.reset({ name: '', categoryId, specialtyIds: [] });
    this.concernFormOpen.set(true);
    this.error.set(null);
  }

  editConcern(value: unknown): void {
    const concern = this.findConcern(value);
    if (!concern) return;
    this.editingConcern.set(concern);
    this.concernForm.reset({
      name: concern.name,
      categoryId: concern.categoryId,
      specialtyIds: concern.specialties.map((specialty) => specialty.id),
    });
    this.concernFormOpen.set(true);
    this.error.set(null);
  }

  saveConcern(): void {
    if (this.concernForm.invalid) {
      this.concernForm.markAllAsTouched();
      return;
    }

    const value = this.concernForm.getRawValue();
    const input = {
      name: value.name.trim(),
      categoryId: value.categoryId,
      specialtyIds: value.specialtyIds,
    };
    const current = this.editingConcern();
    const request = current
      ? this.service.update(current.id, input)
      : this.service.create(input);
    request.subscribe({
      next: () => {
        this.notifications.show(current ? 'Mot-clé mis à jour.' : 'Mot-clé créé.');
        this.closeConcernForm();
        this.loadConcerns();
      },
      error: (error: unknown) => this.showError(error),
    });
  }

  closeConcernForm(): void {
    this.concernFormOpen.set(false);
    this.editingConcern.set(null);
    this.concernForm.reset({
      name: '',
      categoryId: this.selectedCategoryId() ?? '',
      specialtyIds: [],
    });
  }

  askDeleteCategory(category: ConcernCategory): void {
    this.deleteTarget.set({ kind: 'category', id: category.id, name: category.name });
    this.error.set(null);
  }

  askDeleteConcern(value: unknown): void {
    const concern = this.findConcern(value);
    if (!concern) return;
    this.deleteTarget.set({ kind: 'concern', id: concern.id, name: concern.name });
    this.error.set(null);
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;

    const request =
      target.kind === 'category'
        ? this.service.deleteCategory(target.id)
        : this.service.delete(target.id);
    request.subscribe({
      next: () => {
        this.notifications.show(target.kind === 'category' ? 'Catégorie supprimée.' : 'Mot-clé supprimé.');
        this.deleteTarget.set(null);
        if (target.kind === 'category') this.loadCategories(this.categorySearch());
        this.loadConcerns();
      },
      error: (error: unknown) => {
        this.deleteTarget.set(null);
        this.showError(error);
      },
    });
  }

  private findConcern(value: unknown): Concern | undefined {
    if (typeof value !== 'object' || value === null || !('id' in value)) return undefined;
    const id = (value as { id?: unknown }).id;
    return typeof id === 'string' ? this.service.concerns().find((item) => item.id === id) : undefined;
  }

  private showError(error: unknown): void {
    this.error.set(apiErrorMessage(error, 'Impossible de traiter les mots-clés. Réessayez.'));
  }
}
