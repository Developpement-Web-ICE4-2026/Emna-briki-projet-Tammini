import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Availability } from '../../core/models/availability.model';
import { AvailabilityService } from '../../core/services/availability.service';
import { NotificationService } from '../../core/services/notification.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { apiErrorMessage } from '../../shared/utils/api-error-message';
import { dateNotInPastValidator, tunisDateValue } from '../../shared/validators/date-not-in-past.validator';
import { endTimeAfterStartValidator } from '../../shared/validators/end-time-after-start.validator';

@Component({
  selector: 'app-psychologist-availabilities-page',
  imports: [ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <main class="space-y-6">
      <header>
        <p class="text-sm font-semibold text-ink/60">Organisation du cabinet</p>
        <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Mes disponibilités</h2>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-ink/70">
          Ajoutez les horaires proposés aux patients. Un créneau réservé ou demandé ne peut pas être modifié.
        </p>
      </header>

      @if (error()) {
        <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
          {{ error() }}
        </p>
      }

      <section class="rounded-2xl bg-white p-5 shadow-sm md:p-7" aria-labelledby="slot-form-heading">
        <h3 id="slot-form-heading" class="font-serif text-2xl font-medium text-ink">
          {{ editingId() ? 'Modifier un créneau' : 'Ajouter un créneau' }}
        </h3>
        <form class="mt-5 grid gap-4 sm:grid-cols-3" [formGroup]="form" (ngSubmit)="save()">
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-ink" for="availability-date">Date</label>
            <input
              id="availability-date"
              class="w-full rounded-xl border border-ink/20 px-3 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              [class.border-red-600]="form.controls.date.touched && form.controls.date.invalid"
              type="date"
              [min]="today"
              formControlName="date"
            />
            @if (form.controls.date.touched && form.controls.date.hasError('required')) {
              <p class="mt-1 text-sm text-red-700">La date est obligatoire.</p>
            } @else if (form.controls.date.touched && form.controls.date.hasError('dateInPast')) {
              <p class="mt-1 text-sm text-red-700">Choisissez aujourd’hui ou une date future.</p>
            }
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-ink" for="availability-start">Heure de début</label>
            <input
              id="availability-start"
              class="w-full rounded-xl border border-ink/20 px-3 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              [class.border-red-600]="form.controls.startTime.touched && form.controls.startTime.invalid"
              type="time"
              formControlName="startTime"
            />
            @if (form.controls.startTime.touched && form.controls.startTime.hasError('required')) {
              <p class="mt-1 text-sm text-red-700">L’heure de début est obligatoire.</p>
            }
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-ink" for="availability-end">Heure de fin</label>
            <input
              id="availability-end"
              class="w-full rounded-xl border border-ink/20 px-3 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              [class.border-red-600]="form.controls.endTime.touched && (form.controls.endTime.invalid || form.hasError('endTimeAfterStart'))"
              type="time"
              formControlName="endTime"
            />
            @if (form.controls.endTime.touched && form.controls.endTime.hasError('required')) {
              <p class="mt-1 text-sm text-red-700">L’heure de fin est obligatoire.</p>
            } @else if (form.controls.endTime.touched && form.hasError('endTimeAfterStart')) {
              <p class="mt-1 text-sm text-red-700">L’heure de fin doit être après l’heure de début.</p>
            }
          </div>

          <div class="flex flex-wrap gap-3 sm:col-span-3">
            <button
              class="rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
              type="submit"
              [disabled]="availabilityService.saving()"
            >
              {{ availabilityService.saving() ? 'Enregistrement…' : (editingId() ? 'Enregistrer les modifications' : 'Ajouter le créneau') }}
            </button>
            @if (editingId()) {
              <button
                class="rounded-xl border border-ink/20 px-5 py-2.5 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-primary"
                type="button"
                (click)="cancelEdit()"
              >Annuler</button>
            }
          </div>
        </form>
      </section>

      <section class="space-y-4" aria-label="Liste des créneaux">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <h3 class="font-serif text-2xl font-medium text-ink">Créneaux par jour</h3>
          <button
            class="rounded-lg border border-ink/20 px-3 py-2 text-sm font-semibold text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-primary"
            type="button"
            [disabled]="availabilityService.loading()"
            (click)="loadAvailabilities()"
          >Actualiser</button>
        </div>

        @if (availabilityService.loading()) {
          <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/65 shadow-sm" role="status">
            Chargement de vos disponibilités…
          </p>
        } @else if (groupedAvailabilities().length === 0) {
          <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/65 shadow-sm">
            Aucun créneau n’est enregistré pour le moment.
          </p>
        } @else {
          @for (group of groupedAvailabilities(); track group.date) {
            <section class="rounded-2xl bg-white p-5 shadow-sm" [attr.aria-labelledby]="'day-' + group.date">
              <h4 [id]="'day-' + group.date" class="font-serif text-xl font-medium capitalize text-ink">
                {{ group.label }}
              </h4>
              <ul class="mt-3 divide-y divide-ink/10">
                @for (item of group.items; track item.id) {
                  <li class="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div class="flex flex-wrap items-center gap-3">
                      <span class="font-semibold text-ink">{{ item.startTime }} – {{ item.endTime }}</span>
                      <span
                        class="rounded-full px-3 py-1 text-xs font-semibold"
                        [class.bg-sage/40]="item.status === 'AVAILABLE'"
                        [class.bg-soft-blue/60]="item.status === 'BOOKED'"
                        [class.text-ink]="true"
                      >{{ item.status === 'AVAILABLE' ? 'Disponible' : 'Réservé' }}</span>
                    </div>
                    <div class="flex gap-2">
                      <button
                        class="rounded-lg border border-ink/20 px-3 py-1.5 text-sm font-medium text-ink hover:bg-beige/30 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40"
                        type="button"
                        [disabled]="item.status === 'BOOKED'"
                        [attr.aria-label]="'Modifier le créneau du ' + group.label + ' à ' + item.startTime"
                        (click)="edit(item)"
                      >Modifier</button>
                      <button
                        class="rounded-lg border border-ink/20 px-3 py-1.5 text-sm font-medium text-ink hover:bg-blush/30 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40"
                        type="button"
                        [disabled]="item.status === 'BOOKED'"
                        [attr.aria-label]="'Supprimer le créneau du ' + group.label + ' à ' + item.startTime"
                        (click)="askDelete(item)"
                      >Supprimer</button>
                    </div>
                  </li>
                }
              </ul>
            </section>
          }
        }
      </section>

      @if (pendingDelete(); as item) {
        <app-confirm-dialog
          title="Supprimer ce créneau ?"
          [message]="'Le créneau du ' + item.date + ' de ' + item.startTime + ' à ' + item.endTime + ' sera supprimé.'"
          (confirmed)="confirmDelete()"
          (cancelled)="pendingDelete.set(null)"
        />
      }
    </main>
  `,
})
export class PsychologistAvailabilitiesPageComponent {
  readonly availabilityService = inject(AvailabilityService);
  private readonly notifications = inject(NotificationService);
  readonly today = tunisDateValue();
  readonly editingId = signal<string | null>(null);
  readonly pendingDelete = signal<Availability | null>(null);
  readonly error = signal<string | null>(null);
  readonly form = new FormGroup(
    {
      date: new FormControl(this.today, {
        nonNullable: true,
        validators: [Validators.required, dateNotInPastValidator],
      }),
      startTime: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      endTime: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    },
    { validators: [endTimeAfterStartValidator] },
  );

  readonly groupedAvailabilities = computed(() => {
    const groups = new Map<string, Availability[]>();
    for (const item of this.availabilityService.items()) {
      const current = groups.get(item.date) ?? [];
      current.push(item);
      groups.set(item.date, current);
    }

    return [...groups.entries()].map(([date, items]) => ({
      date,
      label: new Date(`${date}T12:00:00`).toLocaleDateString('fr-TN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Africa/Tunis',
      }),
      items,
    }));
  });

  constructor() {
    this.loadAvailabilities();
  }

  loadAvailabilities(): void {
    this.error.set(null);
    this.availabilityService.listMine().subscribe({
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Impossible de charger vos créneaux. Réessayez.')),
    });
  }

  edit(item: Availability): void {
    if (item.status === 'BOOKED') return;
    this.error.set(null);
    this.editingId.set(item.id);
    this.form.reset({
      date: item.date,
      startTime: item.startTime,
      endTime: item.endTime,
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ date: this.today, startTime: '', endTime: '' });
    this.error.set(null);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set(null);
    const input = this.form.getRawValue();
    const id = this.editingId();
    const request = id
      ? this.availabilityService.update(id, input)
      : this.availabilityService.create(input);

    request.subscribe({
      next: () => {
        this.notifications.show(id ? 'Votre créneau a été modifié.' : 'Votre créneau a été ajouté.');
        this.cancelEdit();
      },
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Impossible d’enregistrer ce créneau. Réessayez.')),
    });
  }

  askDelete(item: Availability): void {
    if (item.status !== 'BOOKED') this.pendingDelete.set(item);
  }

  confirmDelete(): void {
    const item = this.pendingDelete();
    if (!item) return;
    this.pendingDelete.set(null);
    this.error.set(null);
    this.availabilityService.delete(item.id).subscribe({
      next: () => this.notifications.show('Le créneau a été supprimé.'),
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Impossible de supprimer ce créneau. Réessayez.')),
    });
  }
}
