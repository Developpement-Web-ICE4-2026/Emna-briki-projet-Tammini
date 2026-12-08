import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AgeGroupService } from '../../core/services/age-group.service';
import { NotificationService } from '../../core/services/notification.service';
import { backendErrorMessage } from '../../core/utils/backend-error-message';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import {
  DataTableColumn,
  DataTableComponent,
  DataTableRow,
} from '../../shared/components/data-table.component';
import { SearchInputComponent } from '../../shared/components/search-input.component';
import { ageRangeValidator } from '../../shared/validators/age-range.validator';
import { noWhitespaceValidator } from '../../shared/validators/no-whitespace.validator';

@Component({
  selector: 'app-age-groups-page',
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
          <h2 class="mt-1 font-serif text-3xl font-medium text-ink sm:text-4xl">Tranches d'âge</h2>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-ink/70">
            Définissez les âges accompagnés par les psychologues.
          </p>
        </div>
        <button
          class="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-ink hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          type="button"
          (click)="startCreate()"
        >
          Ajouter une tranche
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
            {{ editingId() ? "Modifier la tranche d'âge" : "Nouvelle tranche d'âge" }}
          </h3>
          <div>
            <label class="mb-2 block text-sm font-semibold text-ink" for="age-group-name">Nom</label>
            <input
              class="w-full rounded-xl border border-ink/20 bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              id="age-group-name"
              formControlName="name"
              [attr.aria-invalid]="form.controls.name.invalid && form.controls.name.touched"
            />
            @if (form.controls.name.touched && form.controls.name.hasError('required')) {
              <p class="mt-1 text-sm text-red-800">Le nom est obligatoire.</p>
            } @else if (form.controls.name.touched && form.controls.name.hasError('whitespace')) {
              <p class="mt-1 text-sm text-red-800">Le nom ne peut pas contenir uniquement des espaces.</p>
            }
          </div>

          <div class="grid gap-5 sm:grid-cols-2">
            <div>
              <label class="mb-2 block text-sm font-semibold text-ink" for="age-group-min">
                Âge minimum
              </label>
              <input
                class="w-full rounded-xl border border-ink/20 bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                id="age-group-min"
                type="number"
                min="0"
                max="120"
                formControlName="minAge"
                [attr.aria-invalid]="form.controls.minAge.invalid && form.controls.minAge.touched"
              />
              @if (form.controls.minAge.touched && form.controls.minAge.invalid) {
                <p class="mt-1 text-sm text-red-800">Saisissez un âge entier entre 0 et 120.</p>
              }
            </div>
            <div>
              <label class="mb-2 block text-sm font-semibold text-ink" for="age-group-max">
                Âge maximum <span class="font-normal text-ink/60">(facultatif)</span>
              </label>
              <input
                class="w-full rounded-xl border border-ink/20 bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                id="age-group-max"
                type="number"
                min="0"
                max="120"
                formControlName="maxAge"
                [attr.aria-invalid]="form.controls.maxAge.invalid && form.controls.maxAge.touched"
              />
              @if (form.controls.maxAge.touched && form.controls.maxAge.invalid) {
                <p class="mt-1 text-sm text-red-800">Saisissez un âge entier entre 0 et 120.</p>
              }
            </div>
          </div>

          @if (form.hasError('ageRange') && (form.controls.minAge.touched || form.controls.maxAge.touched)) {
            <p class="text-sm text-red-800" role="alert">
              L'âge minimum doit être inférieur ou égal à l'âge maximum.
            </p>
          }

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

      <section class="mt-7" aria-label="Liste des tranches d'âge">
        <div class="mb-4 max-w-md">
          <app-search-input
            placeholder="Rechercher une tranche d'âge"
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
        title="Supprimer cette tranche d'âge ?"
        [message]="'La tranche « ' + target.name + ' » sera supprimée si elle n’est plus attribuée.'"
        (confirmed)="confirmDelete()"
        (cancelled)="deleteTarget.set(null)"
      />
    }
  `,
})
export class AgeGroupsPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly ageGroupService = inject(AgeGroupService);
  private readonly notifications = inject(NotificationService);

  readonly ageGroups = this.ageGroupService.ageGroups;
  readonly tableRows = computed<DataTableRow[]>(() =>
    this.ageGroups().map((group) => ({
      id: group.id,
      name: group.name,
      minAge: group.minAge,
      maxAge: group.maxAge === null ? 'Sans limite' : group.maxAge,
    })),
  );
  readonly columns: DataTableColumn[] = [
    { key: 'name', label: 'Nom' },
    { key: 'minAge', label: 'Âge minimum' },
    { key: 'maxAge', label: 'Âge maximum' },
  ];
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly formVisible = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly deleteTarget = signal<{ id: string; name: string } | null>(null);
  readonly errorMessage = signal('');
  private readonly searchTerm = signal('');

  readonly form = this.formBuilder.group(
    {
      name: this.formBuilder.nonNullable.control('', [
        Validators.required,
        noWhitespaceValidator,
      ]),
      minAge: this.formBuilder.nonNullable.control(0, [
        Validators.required,
        Validators.min(0),
        Validators.max(120),
      ]),
      maxAge: this.formBuilder.control<number | null>(null, [
        Validators.min(0),
        Validators.max(120),
      ]),
    },
    { validators: ageRangeValidator },
  );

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
    this.form.reset({ name: '', minAge: 0, maxAge: null });
    this.formVisible.set(true);
  }

  edit(row: DataTableRow): void {
    const group = this.ageGroups().find((item) => item.id === row['id']);
    if (!group) {
      return;
    }

    this.errorMessage.set('');
    this.editingId.set(group.id);
    this.form.reset({
      name: group.name,
      minAge: group.minAge,
      maxAge: group.maxAge,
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
      minAge: value.minAge,
      maxAge: value.maxAge,
    };
    const id = this.editingId();
    this.saving.set(true);
    this.errorMessage.set('');
    const request = id
      ? this.ageGroupService.update(id, input)
      : this.ageGroupService.create(input);

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.notifications.show(id ? "Tranche d'âge modifiée." : "Tranche d'âge créée.");
        this.cancelForm();
        this.load();
      },
      error: (error: HttpErrorResponse) =>
        this.errorMessage.set(
          backendErrorMessage(error, "La tranche d'âge n’a pas pu être enregistrée."),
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

    this.ageGroupService.delete(target.id).subscribe({
      next: () => {
        this.deleteTarget.set(null);
        this.notifications.show("Tranche d'âge supprimée.");
        this.load();
      },
      error: (error: HttpErrorResponse) => {
        this.deleteTarget.set(null);
        this.errorMessage.set(
          backendErrorMessage(error, "La tranche d'âge n’a pas pu être supprimée."),
        );
      },
    });
  }

  private load(): void {
    this.loading.set(true);
    this.ageGroupService
      .list(this.searchTerm())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        error: (error: HttpErrorResponse) =>
          this.errorMessage.set(
            backendErrorMessage(error, "Les tranches d'âge n’ont pas pu être chargées."),
          ),
      });
  }
}
