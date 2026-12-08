import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Specialty } from '../../core/models/reference-data.model';
import { NotificationService } from '../../core/services/notification.service';
import { SpecialtyService } from '../../core/services/specialty.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { DataTableColumn, DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../shared/components/search-input/search-input.component';
import { apiErrorMessage } from '../../shared/utils/api-error-message';
import { noWhitespaceValidator } from '../../shared/validators/no-whitespace.validator';

@Component({
  selector: 'app-specialties-page',
  imports: [ReactiveFormsModule, DataTableComponent, SearchInputComponent, ConfirmDialogComponent],
  template: `
    <main class="space-y-6">
      <section class="rounded-2xl bg-white p-5 shadow-sm md:p-7">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-sm font-semibold text-ink/60">Référentiels</p>
            <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Spécialités</h2>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-ink/70">
              Gérez les domaines d'accompagnement proposés sur les profils.
            </p>
          </div>
          <button
            class="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85"
            type="button"
            (click)="startCreate()"
          >
            Ajouter une spécialité
          </button>
        </div>

        @if (error()) {
          <p class="mt-5 rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
            {{ error() }}
          </p>
        }

        <div class="my-5 max-w-sm">
          <app-search-input
            id="specialty-search"
            label="Rechercher une spécialité"
            placeholder="Rechercher une spécialité…"
            (searchChange)="load($event)"
          />
        </div>

        <app-data-table
          [rows]="service.specialties()"
          [columns]="columns"
          [loading]="loading()"
          (edit)="editRow($event)"
          (delete)="askDelete($event)"
        />
      </section>

      @if (formOpen()) {
        <section class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm md:p-7">
          <div class="flex items-start justify-between gap-4">
            <h3 class="font-serif text-2xl font-medium text-ink">
              {{ editing() ? 'Modifier la spécialité' : 'Créer une spécialité' }}
            </h3>
            <button class="text-sm font-medium text-ink/70 underline" type="button" (click)="closeForm()">
              Fermer
            </button>
          </div>
          <form class="mt-5 grid gap-4 md:max-w-2xl" [formGroup]="form" (ngSubmit)="save()">
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="specialty-name">Nom</label>
              <input
                id="specialty-name"
                class="w-full rounded-xl border border-ink/20 px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                formControlName="name"
                maxlength="80"
                required
              />
              @if (form.controls.name.touched && form.controls.name.hasError('whitespace')) {
                <p class="mt-1 text-sm text-red-700">Le nom ne peut pas être vide.</p>
              } @else if (form.controls.name.touched && form.controls.name.invalid) {
                <p class="mt-1 text-sm text-red-700">Saisissez un nom de 2 à 80 caractères.</p>
              }
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="specialty-description">
                Description (facultative)
              </label>
              <textarea
                id="specialty-description"
                class="w-full rounded-xl border border-ink/20 px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                formControlName="description"
                maxlength="500"
                rows="3"
              ></textarea>
            </div>
            <div class="flex gap-3">
              <button class="rounded-xl bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary/90" type="submit">
                {{ editing() ? 'Enregistrer' : 'Créer' }}
              </button>
              <button class="rounded-xl border border-ink/20 px-5 py-2.5 font-semibold text-ink" type="button" (click)="closeForm()">
                Annuler
              </button>
            </div>
          </form>
        </section>
      }

      @if (deleteTarget(); as target) {
        <app-confirm-dialog
          title="Supprimer cette spécialité ?"
          [message]="'La spécialité « ' + target.name + ' » sera supprimée si elle n’est plus utilisée.'"
          (confirmed)="confirmDelete()"
          (cancelled)="deleteTarget.set(null)"
        />
      }
    </main>
  `,
})
export class SpecialtiesPageComponent {
  readonly service = inject(SpecialtyService);
  private readonly notifications = inject(NotificationService);
  private readonly formBuilder = inject(FormBuilder);
  readonly columns: DataTableColumn[] = [
    { key: 'name', label: 'Nom' },
    { key: 'description', label: 'Description' },
  ];
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly formOpen = signal(false);
  readonly editing = signal<Specialty | null>(null);
  readonly deleteTarget = signal<Specialty | null>(null);
  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80), noWhitespaceValidator]],
    description: ['', [Validators.maxLength(500)]],
  });
  readonly formTitle = computed(() => (this.editing() ? 'Modifier' : 'Créer'));

  constructor() {
    this.load();
  }

  load(search = ''): void {
    this.error.set(null);
    this.loading.set(true);
    this.service
      .list(search)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({ error: (error: unknown) => this.showError(error) });
  }

  startCreate(): void {
    this.error.set(null);
    this.editing.set(null);
    this.form.reset({ name: '', description: '' });
    this.formOpen.set(true);
  }

  editRow(value: unknown): void {
    const item = this.findSpecialty(value);
    if (!item) return;
    this.editing.set(item);
    this.form.reset({ name: item.name, description: item.description ?? '' });
    this.formOpen.set(true);
    this.error.set(null);
  }

  askDelete(value: unknown): void {
    this.deleteTarget.set(this.findSpecialty(value) ?? null);
    this.error.set(null);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, description } = this.form.getRawValue();
    const input = { name: name.trim(), description: description.trim() || null };
    const current = this.editing();
    const request = current
      ? this.service.update(current.id, input)
      : this.service.create(input);

    request.subscribe({
      next: () => {
        this.notifications.show(current ? 'Spécialité mise à jour.' : 'Spécialité créée.');
        this.closeForm();
        this.load();
      },
      error: (error: unknown) => this.showError(error),
    });
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;

    this.service.delete(target.id).subscribe({
      next: () => {
        this.notifications.show('Spécialité supprimée.');
        this.deleteTarget.set(null);
        this.load();
      },
      error: (error: unknown) => {
        this.deleteTarget.set(null);
        this.showError(error);
      },
    });
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editing.set(null);
    this.form.reset({ name: '', description: '' });
  }

  private findSpecialty(value: unknown): Specialty | undefined {
    if (typeof value !== 'object' || value === null || !('id' in value)) return undefined;
    const id = (value as { id?: unknown }).id;
    return typeof id === 'string' ? this.service.specialties().find((item) => item.id === id) : undefined;
  }

  private showError(error: unknown): void {
    this.error.set(apiErrorMessage(error, 'Impossible de traiter la spécialité. Réessayez.'));
  }
}
