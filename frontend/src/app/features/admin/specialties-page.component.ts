import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { NotificationService } from '../../core/services/notification.service';
import { SpecialtyService } from '../../core/services/specialty.service';
import { backendErrorMessage } from '../../core/utils/backend-error-message';
import {
  ConfirmDialogComponent,
} from '../../shared/components/confirm-dialog.component';
import {
  DataTableColumn,
  DataTableComponent,
  DataTableRow,
} from '../../shared/components/data-table.component';
import { SearchInputComponent } from '../../shared/components/search-input.component';
import { noWhitespaceValidator } from '../../shared/validators/no-whitespace.validator';

@Component({
  selector: 'app-specialties-page',
  imports: [
    ReactiveFormsModule,
    ConfirmDialogComponent,
    DataTableComponent,
    SearchInputComponent,
  ],
  template: `
    <main class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-8">
      <header class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-sm font-semibold tracking-wide text-ink/60">Référentiel</p>
          <h2 class="mt-1 font-serif text-3xl font-medium text-ink sm:text-4xl">Spécialités</h2>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-ink/70">
            Gérez les spécialités proposées aux psychologues et associées aux mots-clés.
          </p>
        </div>
        <button
          class="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-ink hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          type="button"
          (click)="startCreate()"
        >
          Ajouter une spécialité
        </button>
      </header>

      @if (errorMessage()) {
        <p class="mt-5 rounded-xl border border-blush bg-blush/40 px-4 py-3 text-sm text-ink" role="alert">
          {{ errorMessage() }}
        </p>
      }

      @if (formVisible()) {
        <form
          class="mt-7 space-y-5 rounded-xl bg-[#F7F2EA] p-5 sm:p-6"
          [formGroup]="form"
          (ngSubmit)="save()"
        >
          <h3 class="font-serif text-2xl font-medium text-ink">
            {{ editingId() ? 'Modifier la spécialité' : 'Nouvelle spécialité' }}
          </h3>
          <div>
            <label class="mb-2 block text-sm font-semibold text-ink" for="specialty-name">
              Nom
            </label>
            <input
              class="w-full rounded-xl border border-ink/20 bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              id="specialty-name"
              formControlName="name"
              maxlength="80"
              [attr.aria-invalid]="form.controls.name.invalid && form.controls.name.touched"
            />
            @if (form.controls.name.touched && form.controls.name.hasError('required')) {
              <p class="mt-1 text-sm text-red-800">Le nom est obligatoire.</p>
            } @else if (form.controls.name.touched && form.controls.name.hasError('whitespace')) {
              <p class="mt-1 text-sm text-red-800">Le nom ne peut pas contenir uniquement des espaces.</p>
            } @else if (form.controls.name.touched && form.controls.name.hasError('minlength')) {
              <p class="mt-1 text-sm text-red-800">Le nom doit contenir au moins 2 caractères.</p>
            }
          </div>
          <div>
            <label class="mb-2 block text-sm font-semibold text-ink" for="specialty-description">
              Description <span class="font-normal text-ink/60">(facultative)</span>
            </label>
            <textarea
              class="w-full rounded-xl border border-ink/20 bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              id="specialty-description"
              rows="3"
              maxlength="500"
              formControlName="description"
            ></textarea>
            <p class="mt-1 text-right text-xs text-ink/60">
              {{ form.controls.description.value.length }}/500
            </p>
          </div>
          <div class="flex flex-wrap gap-3">
            <button
              class="rounded-xl bg-ink px-5 py-3 font-semibold text-white hover:bg-ink/85 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              type="submit"
              [disabled]="saving()"
            >
              {{ saving() ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
            <button
              class="rounded-xl border border-ink/25 px-5 py-3 font-semibold text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              type="button"
              (click)="cancelForm()"
            >
              Annuler
            </button>
          </div>
        </form>
      }

      <section class="mt-7" aria-label="Liste des spécialités">
        <div class="mb-4 max-w-md">
          <app-search-input
            placeholder="Rechercher une spécialité"
            (searchChange)="search($event)"
          />
        </div>
        <app-data-table
          [rows]="tableRows()"
          [columns]="columns"
          [loading]="loading()"
          (edit)="edit($event)"
          (delete)="askDelete($event)"
        />
      </section>
    </main>

    @if (deleteTarget(); as target) {
      <app-confirm-dialog
        title="Supprimer cette spécialité ?"
        [message]="'La spécialité « ' + target.name + ' » sera supprimée si elle n’est plus utilisée.'"
        (confirmed)="confirmDelete()"
        (cancelled)="deleteTarget.set(null)"
      />
    }
  `,
})
export class SpecialtiesPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly notifications = inject(NotificationService);
  private readonly specialtyService = inject(SpecialtyService);

  readonly specialties = this.specialtyService.specialties;
  readonly tableRows = computed<DataTableRow[]>(() =>
    this.specialties().map((specialty) => ({
      id: specialty.id,
      name: specialty.name,
      description: specialty.description,
    })),
  );
  readonly columns: DataTableColumn[] = [
    { key: 'name', label: 'Nom' },
    { key: 'description', label: 'Description' },
  ];
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly formVisible = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly deleteTarget = signal<{ id: string; name: string } | null>(null);
  readonly errorMessage = signal('');
  private readonly searchTerm = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    name: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(80),
        noWhitespaceValidator,
      ],
    ],
    description: ['', Validators.maxLength(500)],
  });

  constructor() {
    this.load();
  }

  search(value: string): void {
    this.searchTerm.set(value);
    this.load();
  }

  startCreate(): void {
    this.errorMessage.set('');
    this.editingId.set(null);
    this.form.reset({ name: '', description: '' });
    this.formVisible.set(true);
  }

  edit(row: DataTableRow): void {
    const specialty = this.specialties().find((item) => item.id === row['id']);
    if (!specialty) {
      return;
    }

    this.errorMessage.set('');
    this.editingId.set(specialty.id);
    this.form.reset({
      name: specialty.name,
      description: specialty.description ?? '',
    });
    this.formVisible.set(true);
  }

  cancelForm(): void {
    this.formVisible.set(false);
    this.editingId.set(null);
    this.errorMessage.set('');
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const input = {
      name: value.name.trim(),
      description: value.description.trim() || null,
    };
    const id = this.editingId();
    this.saving.set(true);
    this.errorMessage.set('');

    const request = id
      ? this.specialtyService.update(id, input)
      : this.specialtyService.create(input);

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.notifications.show(id ? 'Spécialité modifiée.' : 'Spécialité créée.');
        this.cancelForm();
        this.load();
      },
      error: (error: HttpErrorResponse) =>
        this.errorMessage.set(
          backendErrorMessage(error, 'La spécialité n’a pas pu être enregistrée.'),
        ),
    });
  }

  askDelete(row: DataTableRow): void {
    const id = row['id'];
    const name = row['name'];
    if (typeof id === 'string' && typeof name === 'string') {
      this.deleteTarget.set({ id, name });
      this.errorMessage.set('');
    }
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) {
      return;
    }

    this.specialtyService.delete(target.id).subscribe({
      next: () => {
        this.deleteTarget.set(null);
        this.notifications.show('Spécialité supprimée.');
        this.load();
      },
      error: (error: HttpErrorResponse) => {
        this.deleteTarget.set(null);
        this.errorMessage.set(
          backendErrorMessage(error, 'La spécialité n’a pas pu être supprimée.'),
        );
      },
    });
  }

  private load(): void {
    this.loading.set(true);
    this.specialtyService
      .list(this.searchTerm())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        error: (error: HttpErrorResponse) =>
          this.errorMessage.set(
            backendErrorMessage(error, 'Les spécialités n’ont pas pu être chargées.'),
          ),
      });
  }
}
