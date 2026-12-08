import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import { ConcernService } from '../../core/services/concern.service';
import { NotificationService } from '../../core/services/notification.service';
import { SpecialtyService } from '../../core/services/specialty.service';
import { backendErrorMessage } from '../../core/utils/backend-error-message';
import {
  Concern,
  ConcernCategory,
} from '../../core/models/reference-data.model';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import {
  DataTableColumn,
  DataTableComponent,
  DataTableRow,
} from '../../shared/components/data-table.component';
import { SearchInputComponent } from '../../shared/components/search-input.component';
import { noWhitespaceValidator } from '../../shared/validators/no-whitespace.validator';

type DeleteTarget =
  | { kind: 'category'; value: ConcernCategory }
  | { kind: 'concern'; value: Concern };

@Component({
  selector: 'app-concerns-page',
  imports: [
    ReactiveFormsModule,
    ConfirmDialogComponent,
    DataTableComponent,
    SearchInputComponent,
  ],
  template: `
    <main class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-8">
      <header>
        <p class="text-sm font-semibold tracking-wide text-ink/60">Référentiel</p>
        <h2 class="mt-1 font-serif text-3xl font-medium text-ink sm:text-4xl">Mots-clés</h2>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-ink/70">
          Organisez les difficultés par catégorie et reliez-les aux spécialités pertinentes.
        </p>
      </header>

      @if (errorMessage()) {
        <p class="mt-5 rounded-xl border border-blush bg-blush/40 px-4 py-3 text-sm text-ink" role="alert">
          {{ errorMessage() }}
        </p>
      }

      <div class="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(280px,1fr)_2fr]">
        <section class="rounded-xl bg-[#F7F2EA] p-4 sm:p-5" aria-labelledby="categories-heading">
          <div class="flex items-center justify-between gap-3">
            <h3 id="categories-heading" class="font-serif text-2xl font-medium text-ink">
              Catégories
            </h3>
            <button
              class="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-ink hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              type="button"
              (click)="startCategoryCreate()"
            >
              Ajouter
            </button>
          </div>

          <div class="mt-4">
            <app-search-input
              placeholder="Rechercher une catégorie"
              (searchChange)="searchCategories($event)"
            />
          </div>

          @if (categoriesLoading()) {
            <p class="py-5 text-sm text-ink/70" role="status">Chargement des catégories…</p>
          } @else if (concernService.categories().length === 0) {
            <p class="py-5 text-sm leading-6 text-ink/70">
              Aucune catégorie pour le moment. Vous pouvez en créer une.
            </p>
          } @else {
            <ul class="mt-3 space-y-2">
              @for (category of concernService.categories(); track category.id) {
                <li
                  class="group flex items-center justify-between gap-3 rounded-xl border-l-[3px] px-4 py-3 transition-colors"
                  [class.border-l-primary]="selectedCategoryId() === category.id"
                  [class.border-l-transparent]="selectedCategoryId() !== category.id"
                  [class.bg-soft-blue/60]="selectedCategoryId() === category.id"
                >
                  <button
                    class="flex min-w-0 flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-primary"
                    type="button"
                    [attr.aria-current]="selectedCategoryId() === category.id ? 'page' : null"
                    (click)="selectCategory(category.id)"
                  >
                    <span class="block truncate whitespace-nowrap font-medium text-ink" [attr.title]="category.name">
                      {{ category.name }}
                    </span>
                    <span class="mt-1 text-xs text-ink/60">
                      {{ concernCountLabel(category.id) }}
                    </span>
                  </button>
                  <div class="flex shrink-0 items-center gap-1">
                    <button
                      class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink/70 opacity-100 transition hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
                      type="button"
                      aria-label="Modifier la catégorie"
                      title="Modifier la catégorie"
                      (click)="editCategory(category)"
                    >
                      <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="m16 5 3 3M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
                      </svg>
                    </button>
                    <button
                      class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink/70 opacity-100 transition hover:bg-blush/60 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
                      type="button"
                      aria-label="Supprimer la catégorie"
                      title="Supprimer la catégorie"
                      (click)="askDeleteCategory(category)"
                    >
                      <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                      </svg>
                    </button>
                  </div>
                </li>
              }
            </ul>
          }

          @if (categoryFormVisible()) {
            <form
              class="mt-5 space-y-4 rounded-xl border border-ink/10 bg-white p-4"
              [formGroup]="categoryForm"
              (ngSubmit)="saveCategory()"
            >
              <h4 class="font-semibold text-ink">
                {{ editingCategoryId() ? 'Modifier la catégorie' : 'Nouvelle catégorie' }}
              </h4>
              <div>
                <label class="mb-2 block text-sm font-semibold text-ink" for="category-name">
                  Nom
                </label>
                <input
                  class="w-full rounded-xl border border-ink/20 px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                  id="category-name"
                  formControlName="name"
                  [attr.aria-invalid]="categoryForm.controls.name.invalid && categoryForm.controls.name.touched"
                />
                @if (categoryForm.controls.name.touched && categoryForm.controls.name.hasError('required')) {
                  <p class="mt-1 text-sm text-red-800">Le nom est obligatoire.</p>
                } @else if (categoryForm.controls.name.touched && categoryForm.controls.name.hasError('whitespace')) {
                  <p class="mt-1 text-sm text-red-800">Le nom ne peut pas contenir uniquement des espaces.</p>
                }
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  class="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink/85 disabled:opacity-60"
                  type="submit"
                  [disabled]="savingCategory()"
                >
                  Enregistrer
                </button>
                <button
                  class="rounded-lg border border-ink/25 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-beige/20"
                  type="button"
                  (click)="cancelCategoryForm()"
                >
                  Annuler
                </button>
              </div>
            </form>
          }
        </section>

        <section class="min-w-0" aria-labelledby="concerns-heading">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p class="text-sm text-ink/60">
                {{ selectedCategory()?.name ?? 'Choisissez une catégorie' }}
              </p>
              <h3 id="concerns-heading" class="font-serif text-2xl font-medium text-ink">
                Mots-clés associés
              </h3>
            </div>
            <button
              class="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-ink hover:bg-primary/80 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              type="button"
              [disabled]="!selectedCategoryId()"
              (click)="startConcernCreate()"
            >
              Ajouter un mot-clé
            </button>
          </div>

          <div class="mt-4 max-w-md">
            <app-search-input
              placeholder="Rechercher un mot-clé"
              (searchChange)="searchConcerns($event)"
            />
          </div>

          @if (concernFormVisible()) {
            <form
              class="mt-5 space-y-5 rounded-xl bg-[#F7F2EA] p-5"
              [formGroup]="concernForm"
              (ngSubmit)="saveConcern()"
            >
              <h4 class="font-serif text-2xl font-medium text-ink">
                {{ editingConcernId() ? 'Modifier le mot-clé' : 'Nouveau mot-clé' }}
              </h4>
              <div>
                <label class="mb-2 block text-sm font-semibold text-ink" for="concern-name">
                  Nom
                </label>
                <input
                  class="w-full rounded-xl border border-ink/20 bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                  id="concern-name"
                  formControlName="name"
                  [attr.aria-invalid]="concernForm.controls.name.invalid && concernForm.controls.name.touched"
                />
                @if (concernForm.controls.name.touched && concernForm.controls.name.hasError('required')) {
                  <p class="mt-1 text-sm text-red-800">Le nom est obligatoire.</p>
                } @else if (concernForm.controls.name.touched && concernForm.controls.name.hasError('whitespace')) {
                  <p class="mt-1 text-sm text-red-800">Le nom ne peut pas contenir uniquement des espaces.</p>
                }
              </div>

              <fieldset>
                <legend class="text-sm font-semibold text-ink">Spécialités associées</legend>
                @if (specialtyService.specialties().length === 0) {
                  <p class="mt-2 text-sm text-ink/70">
                    Aucune spécialité disponible. Créez-en d'abord dans la section Spécialités.
                  </p>
                } @else {
                  <div class="mt-2 grid gap-2 sm:grid-cols-2">
                    @for (specialty of specialtyService.specialties(); track specialty.id) {
                      <label
                        class="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 bg-white px-3 py-2.5 text-sm text-ink hover:border-primary/50"
                      >
                        <input
                          class="mt-0.5 size-4 accent-primary"
                          type="checkbox"
                          [checked]="concernForm.controls.specialtyIds.value.includes(specialty.id)"
                          (change)="toggleSpecialty(specialty.id, $event)"
                        />
                        <span>{{ specialty.name }}</span>
                      </label>
                    }
                  </div>
                }
              </fieldset>

              <div class="flex flex-wrap gap-3">
                <button
                  class="rounded-xl bg-ink px-5 py-3 font-semibold text-white hover:bg-ink/85 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  type="submit"
                  [disabled]="savingConcern()"
                >
                  {{ savingConcern() ? 'Enregistrement…' : 'Enregistrer' }}
                </button>
                <button
                  class="rounded-xl border border-ink/25 px-5 py-3 font-semibold text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  type="button"
                  (click)="cancelConcernForm()"
                >
                  Annuler
                </button>
              </div>
            </form>
          }

          <div class="mt-5">
            <app-data-table
              [rows]="concernRows()"
              [columns]="concernColumns"
              [loading]="concernsLoading()"
              [iconActions]="true"
              (edit)="editConcern($event)"
              (delete)="askDeleteConcern($event)"
            />
          </div>
        </section>
      </div>
    </main>

    @if (deleteTarget(); as target) {
      <app-confirm-dialog
        title="Confirmer la suppression"
        [message]="deleteMessage(target)"
        (confirmed)="confirmDelete()"
        (cancelled)="deleteTarget.set(null)"
      />
    }
  `,
})
export class ConcernsPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly notifications = inject(NotificationService);

  readonly concernService = inject(ConcernService);
  readonly specialtyService = inject(SpecialtyService);
  readonly selectedCategoryId = signal<string | null>(null);
  readonly categoryConcernCounts = signal<Record<string, number>>({});
  readonly selectedCategory = computed(
    () =>
      this.concernService.categories().find((item) => item.id === this.selectedCategoryId()) ??
      null,
  );
  readonly concernRows = computed<DataTableRow[]>(() =>
    this.concernService.concerns().map((concern) => ({
      id: concern.id,
      name: concern.name,
      specialties: concern.specialties.map((specialty) => specialty.name).join(', '),
    })),
  );
  readonly concernColumns: DataTableColumn[] = [
    { key: 'name', label: 'Mot-clé' },
    { key: 'specialties', label: 'Spécialités associées' },
  ];
  readonly categoriesLoading = signal(false);
  readonly concernsLoading = signal(false);
  readonly savingCategory = signal(false);
  readonly savingConcern = signal(false);
  readonly categoryFormVisible = signal(false);
  readonly concernFormVisible = signal(false);
  readonly editingCategoryId = signal<string | null>(null);
  readonly editingConcernId = signal<string | null>(null);
  readonly deleteTarget = signal<DeleteTarget | null>(null);
  readonly errorMessage = signal('');
  private readonly categorySearchTerm = signal('');
  private readonly concernSearchTerm = signal('');

  readonly categoryForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, noWhitespaceValidator]],
  });

  readonly concernForm = this.formBuilder.group({
    name: this.formBuilder.nonNullable.control('', [
      Validators.required,
      noWhitespaceValidator,
    ]),
    categoryId: this.formBuilder.nonNullable.control('', Validators.required),
    specialtyIds: this.formBuilder.nonNullable.control<string[]>([]),
  });

  constructor() {
    this.loadCategories();
    this.loadSpecialties();
  }

  searchCategories(value: string): void {
    this.categorySearchTerm.set(value);
    this.loadCategories();
  }

  searchConcerns(value: string): void {
    this.concernSearchTerm.set(value);
    this.loadConcerns();
  }

  selectCategory(id: string): void {
    this.selectedCategoryId.set(id);
    this.concernFormVisible.set(false);
    this.loadConcerns();
  }

  startCategoryCreate(): void {
    this.errorMessage.set('');
    this.editingCategoryId.set(null);
    this.categoryForm.reset({ name: '' });
    this.categoryFormVisible.set(true);
  }

  editCategory(category: ConcernCategory): void {
    this.errorMessage.set('');
    this.editingCategoryId.set(category.id);
    this.categoryForm.reset({ name: category.name });
    this.categoryFormVisible.set(true);
  }

  cancelCategoryForm(): void {
    this.categoryFormVisible.set(false);
    this.editingCategoryId.set(null);
    this.errorMessage.set('');
  }

  saveCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const name = this.categoryForm.controls.name.value.trim();
    const id = this.editingCategoryId();
    this.savingCategory.set(true);
    this.errorMessage.set('');
    const request = id
      ? this.concernService.updateCategory(id, { name })
      : this.concernService.createCategory({ name });

    request.pipe(finalize(() => this.savingCategory.set(false))).subscribe({
      next: (category) => {
        this.notifications.show(id ? 'Catégorie modifiée.' : 'Catégorie créée.');
        this.cancelCategoryForm();
        if (!id) {
          this.categoryConcernCounts.update((counts) => ({ ...counts, [category.id]: 0 }));
          this.selectedCategoryId.set(category.id);
          this.loadConcerns();
        }
      },
      error: (error: HttpErrorResponse) =>
        this.errorMessage.set(
          backendErrorMessage(error, 'La catégorie n’a pas pu être enregistrée.'),
        ),
    });
  }

  startConcernCreate(): void {
    const categoryId = this.selectedCategoryId();
    if (!categoryId) {
      return;
    }

    this.errorMessage.set('');
    this.editingConcernId.set(null);
    this.concernForm.reset({ name: '', categoryId, specialtyIds: [] });
    this.concernFormVisible.set(true);
  }

  editConcern(row: DataTableRow): void {
    const concern = this.concernService.concerns().find((item) => item.id === row['id']);
    if (!concern) {
      return;
    }

    this.errorMessage.set('');
    this.editingConcernId.set(concern.id);
    this.concernForm.reset({
      name: concern.name,
      categoryId: concern.categoryId,
      specialtyIds: concern.specialties.map((specialty) => specialty.id),
    });
    this.concernFormVisible.set(true);
  }

  toggleSpecialty(id: string, event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    const selected = new Set(this.concernForm.controls.specialtyIds.value);
    if (target.checked) {
      selected.add(id);
    } else {
      selected.delete(id);
    }
    this.concernForm.controls.specialtyIds.setValue([...selected]);
  }

  cancelConcernForm(): void {
    this.concernFormVisible.set(false);
    this.editingConcernId.set(null);
    this.errorMessage.set('');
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
    const id = this.editingConcernId();
    this.savingConcern.set(true);
    this.errorMessage.set('');
    const request = id
      ? this.concernService.updateConcern(id, input)
      : this.concernService.createConcern(input);

    request.pipe(finalize(() => this.savingConcern.set(false))).subscribe({
      next: () => {
        this.notifications.show(id ? 'Mot-clé modifié.' : 'Mot-clé créé.');
        this.cancelConcernForm();
        this.loadCategories();
        this.loadConcerns();
      },
      error: (error: HttpErrorResponse) =>
        this.errorMessage.set(
          backendErrorMessage(error, 'Le mot-clé n’a pas pu être enregistré.'),
        ),
    });
  }

  askDeleteCategory(category: ConcernCategory): void {
    this.deleteTarget.set({ kind: 'category', value: category });
    this.errorMessage.set('');
  }

  askDeleteConcern(row: DataTableRow): void {
    const concern = this.concernService.concerns().find((item) => item.id === row['id']);
    if (concern) {
      this.deleteTarget.set({ kind: 'concern', value: concern });
      this.errorMessage.set('');
    }
  }

  deleteMessage(target: DeleteTarget): string {
    return target.kind === 'category'
      ? `La catégorie « ${target.value.name} » sera supprimée si elle ne contient plus de mots-clés.`
      : `Le mot-clé « ${target.value.name} » sera supprimé s’il n’est plus utilisé.`;
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) {
      return;
    }

    const request =
      target.kind === 'category'
        ? this.concernService.deleteCategory(target.value.id)
        : this.concernService.deleteConcern(target.value.id);

    request.subscribe({
      next: () => {
        this.deleteTarget.set(null);
        if (target.kind === 'category') {
          if (this.selectedCategoryId() === target.value.id) {
            this.selectedCategoryId.set(null);
            this.concernService.clearConcerns();
          }
          this.notifications.show('Catégorie supprimée.');
          this.loadCategories();
        } else {
          this.notifications.show('Mot-clé supprimé.');
          this.loadCategories();
          this.loadConcerns();
        }
      },
      error: (error: HttpErrorResponse) => {
        this.deleteTarget.set(null);
        this.errorMessage.set(
          backendErrorMessage(error, 'La suppression a échoué. Vérifiez les associations.'),
        );
      },
    });
  }

  private loadCategories(): void {
    this.categoriesLoading.set(true);
    this.concernService
      .listCategories(this.categorySearchTerm())
      .pipe(finalize(() => this.categoriesLoading.set(false)))
      .subscribe({
        next: (categories) => {
          if (categories.length === 0) {
            this.categoryConcernCounts.set({});
          } else {
            forkJoin(categories.map((category) => this.concernService.getCategory(category.id))).subscribe({
              next: (details) => {
                const counts = { ...this.categoryConcernCounts() };
                for (const category of details) {
                  counts[category.id] = category.concerns?.length ?? 0;
                }
                this.categoryConcernCounts.set(counts);
              },
              error: (error: HttpErrorResponse) =>
                this.errorMessage.set(
                  backendErrorMessage(error, 'Le nombre de mots-clés par catégorie n’a pas pu être chargé.'),
                ),
            });
          }

          if (!this.selectedCategoryId() && categories.length > 0) {
            this.selectCategory(categories[0].id);
          }
        },
        error: (error: HttpErrorResponse) =>
          this.errorMessage.set(
            backendErrorMessage(error, 'Les catégories n’ont pas pu être chargées.'),
          ),
      });
  }

  concernCountLabel(categoryId: string): string {
    const count = this.categoryConcernCounts()[categoryId];
    if (count === undefined) {
      return 'Chargement…';
    }

    return `${count} ${count === 1 ? 'mot-clé' : 'mots-clés'}`;
  }

  private loadConcerns(): void {
    const categoryId = this.selectedCategoryId();
    if (!categoryId) {
      this.concernService.clearConcerns();
      return;
    }

    this.concernsLoading.set(true);
    this.concernService
      .listConcerns(this.concernSearchTerm(), categoryId)
      .pipe(finalize(() => this.concernsLoading.set(false)))
      .subscribe({
        error: (error: HttpErrorResponse) =>
          this.errorMessage.set(
            backendErrorMessage(error, 'Les mots-clés n’ont pas pu être chargés.'),
          ),
      });
  }

  private loadSpecialties(): void {
    this.specialtyService.list().subscribe({
      error: (error: HttpErrorResponse) =>
        this.errorMessage.set(
          backendErrorMessage(error, 'Les spécialités n’ont pas pu être chargées.'),
        ),
    });
  }
}
