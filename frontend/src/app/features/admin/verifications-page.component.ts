import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  VerificationDecision,
  VerificationDecisionStatus,
  VerificationListItem,
  VerificationStatus,
} from '../../core/models/psychologist.model';
import { AdminVerificationService } from '../../core/services/admin-verification.service';
import { NotificationService } from '../../core/services/notification.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { apiErrorMessage } from '../../shared/utils/api-error-message';
import { LanguagePipe } from '../../shared/pipes/language.pipe';
import { TndPricePipe } from '../../shared/pipes/tnd-price.pipe';
import { VerificationStatusPipe } from '../../shared/pipes/verification-status.pipe';
import { noWhitespaceValidator } from '../../shared/validators/no-whitespace.validator';

const verificationTabs: Array<{ status: VerificationStatus; label: string }> = [
  { status: 'EN_ATTENTE', label: 'En attente' },
  { status: 'VERIFIE', label: 'Vérifiés' },
  { status: 'A_COMPLETER', label: 'À compléter' },
  { status: 'REFUSE', label: 'Refusés' },
];

const decisionLabels: Record<VerificationDecisionStatus, string> = {
  VERIFIE: 'Vérifier',
  A_COMPLETER: 'Demander des compléments',
  REFUSE: 'Refuser',
};

@Component({
  selector: 'app-verifications-page',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    ConfirmDialogComponent,
    LanguagePipe,
    TndPricePipe,
    VerificationStatusPipe,
  ],
  template: `
    <main class="space-y-6">
      <header>
        <p class="text-sm font-semibold text-ink/60">Espace administrateur</p>
        <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Vérifications</h2>
        <p class="mt-2 text-sm leading-6 text-ink/70">
          Examinez les informations professionnelles avant de publier un profil.
        </p>
      </header>

      @if (error()) {
        <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
          {{ error() }}
        </p>
      }

      <div class="flex flex-wrap gap-2" role="tablist" aria-label="Filtrer les vérifications par statut">
        @for (tab of tabs; track tab.status) {
          <button
            class="rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-primary"
            [class.border-primary]="activeStatus() === tab.status"
            [class.bg-soft-blue/60]="activeStatus() === tab.status"
            [class.border-ink/15]="activeStatus() !== tab.status"
            [class.bg-white]="activeStatus() !== tab.status"
            role="tab"
            [attr.aria-selected]="activeStatus() === tab.status"
            type="button"
            (click)="loadList(tab.status)"
          >
            {{ tab.label }}
            @if (tab.status === 'EN_ATTENTE' && verificationService.pendingCount() > 0) {
              <span class="ml-1 rounded-full bg-blush px-2 py-0.5 text-xs">
                {{ verificationService.pendingCount() }}
              </span>
            }
          </button>
        }
      </div>

      <div class="grid items-start gap-5 xl:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.6fr)]">
        <section class="rounded-2xl bg-white p-4 shadow-sm md:p-5" aria-label="Profils à examiner">
          <h3 class="font-serif text-xl font-medium text-ink">Dossiers</h3>
          @if (verificationService.loading()) {
            <p class="py-8 text-center text-sm text-ink/60" role="status">Chargement des dossiers…</p>
          } @else if (verificationService.items().length === 0) {
            <p class="mt-4 rounded-xl bg-beige/25 px-4 py-5 text-sm text-ink/65">
              Aucun dossier pour ce statut.
            </p>
          } @else {
            <ul class="mt-3 space-y-2">
              @for (item of verificationService.items(); track item.id) {
                <li>
                  <button
                    class="w-full rounded-xl border border-transparent px-4 py-3 text-left transition hover:bg-beige/25 focus-visible:outline-2 focus-visible:outline-primary"
                    [class.border-primary]="selectedId() === item.id"
                    [class.bg-soft-blue/45]="selectedId() === item.id"
                    [attr.aria-current]="selectedId() === item.id ? 'true' : null"
                    type="button"
                    (click)="select(item)"
                  >
                    <span class="block font-semibold text-ink">{{ item.firstName }} {{ item.lastName }}</span>
                    <span class="mt-1 block truncate text-sm text-ink/65">{{ item.email }}</span>
                    <span class="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink/60">
                      <span>{{ item.city || 'Ville non renseignée' }}</span>
                      <span>{{ item.updatedAt | date: 'dd/MM/yyyy' }}</span>
                    </span>
                  </button>
                </li>
              }
            </ul>
          }
        </section>

        <section class="min-w-0 rounded-2xl bg-white p-5 shadow-sm md:p-7" aria-label="Détail du dossier">
          @if (verificationService.detailLoading()) {
            <p class="py-10 text-center text-sm text-ink/60" role="status">Chargement du profil…</p>
          } @else if (verificationService.detail(); as profile) {
            <div class="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-5">
              <div class="flex min-w-0 items-center gap-4">
                @if (profile.photoUrl) {
                  <img class="h-16 w-16 rounded-full object-cover" [src]="profile.photoUrl" alt="" />
                }
                <div class="min-w-0">
                  <p class="text-xs font-semibold tracking-wide text-ink/55">DOSSIER PROFESSIONNEL</p>
                  <h3 class="mt-1 truncate font-serif text-2xl font-medium text-ink">
                    {{ profile.user.firstName }} {{ profile.user.lastName }}
                  </h3>
                  <p class="truncate text-sm text-ink/65">{{ profile.user.email }}</p>
                </div>
              </div>
              <span class="rounded-full bg-beige/45 px-3 py-1 text-sm font-semibold text-ink">
                {{ profile.verificationStatus | verificationStatus }}
              </span>
            </div>

            <div class="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <h4 class="text-sm font-semibold text-ink">Présentation</h4>
                <p class="mt-1 whitespace-pre-line text-sm leading-6 text-ink/75">
                  {{ display(profile.biography) }}
                </p>
              </div>
              <div>
                <h4 class="text-sm font-semibold text-ink">Coordonnées déclarées</h4>
                <dl class="mt-1 space-y-1 text-sm text-ink/75">
                  <div><dt class="inline font-medium">Téléphone : </dt><dd class="inline">{{ display(profile.user.phone) }}</dd></div>
                  <div><dt class="inline font-medium">Ville : </dt><dd class="inline">{{ display(profile.city) }}</dd></div>
                  <div><dt class="inline font-medium">Adresse : </dt><dd class="inline">{{ display(profile.officeAddress) }}</dd></div>
                </dl>
              </div>
              <div>
                <h4 class="text-sm font-semibold text-ink">Qualifications</h4>
                <dl class="mt-1 space-y-1 text-sm text-ink/75">
                  <div><dt class="inline font-medium">Diplômes : </dt><dd class="inline">{{ display(profile.diplomas) }}</dd></div>
                  <div><dt class="inline font-medium">Numéro d’enregistrement : </dt><dd class="inline">{{ display(profile.licenseNumber) }}</dd></div>
                  <div><dt class="inline font-medium">Expérience : </dt><dd class="inline">{{ profile.experienceYears }} ans</dd></div>
                </dl>
              </div>
              <div>
                <h4 class="text-sm font-semibold text-ink">Tarif et langues</h4>
                <p class="mt-1 text-sm text-ink/75">
                  Tarif : {{ profile.consultationPrice | tndPrice }}
                </p>
                <p class="mt-1 text-sm text-ink/75">
                  Langues : {{ (profile.languages | language) || 'Non renseignées' }}
                </p>
              </div>
            </div>

            <div class="mt-5 grid gap-5 sm:grid-cols-3">
              <div>
                <h4 class="text-sm font-semibold text-ink">Spécialités</h4>
                <ul class="mt-2 flex flex-wrap gap-2">
                  @for (specialty of profile.specialties; track specialty.id) {
                    <li class="rounded-full bg-sage/25 px-3 py-1 text-xs text-ink">{{ specialty.name }}</li>
                  } @empty {
                    <li class="text-sm text-ink/60">Aucune spécialité déclarée.</li>
                  }
                </ul>
              </div>
              <div>
                <h4 class="text-sm font-semibold text-ink">Motifs accompagnés</h4>
                <ul class="mt-2 flex flex-wrap gap-2">
                  @for (concern of profile.concerns; track concern.id) {
                    <li class="rounded-full bg-lavender/35 px-3 py-1 text-xs text-ink">
                      {{ concern.name }} · {{ concern.category.name }}
                    </li>
                  } @empty {
                    <li class="text-sm text-ink/60">Aucun motif déclaré.</li>
                  }
                </ul>
              </div>
              <div>
                <h4 class="text-sm font-semibold text-ink">Tranches d’âge</h4>
                <ul class="mt-2 flex flex-wrap gap-2">
                  @for (ageGroup of profile.ageGroups; track ageGroup.id) {
                    <li class="rounded-full bg-beige/50 px-3 py-1 text-xs text-ink">{{ ageGroup.name }}</li>
                  } @empty {
                    <li class="text-sm text-ink/60">Aucune tranche déclarée.</li>
                  }
                </ul>
              </div>
            </div>

            @if (profile.verificationComment) {
              <p class="mt-5 rounded-xl bg-beige/30 p-3 text-sm text-ink">
                <span class="font-semibold">Commentaire précédent :</span>
                {{ profile.verificationComment }}
              </p>
            }

            <div class="mt-6 flex flex-wrap gap-3 border-t border-ink/10 pt-5">
              <button
                class="rounded-xl bg-sage px-4 py-2.5 text-sm font-semibold text-ink hover:bg-sage/80 disabled:opacity-60"
                type="button"
                [disabled]="verificationService.saving()"
                (click)="requestDecision('VERIFIE')"
              >
                Vérifier
              </button>
              <button
                class="rounded-xl bg-beige px-4 py-2.5 text-sm font-semibold text-ink hover:bg-beige/80 disabled:opacity-60"
                type="button"
                [disabled]="verificationService.saving()"
                (click)="openCommentForm('A_COMPLETER')"
              >
                Demander des compléments
              </button>
              <button
                class="rounded-xl bg-blush px-4 py-2.5 text-sm font-semibold text-ink hover:bg-blush/80 disabled:opacity-60"
                type="button"
                [disabled]="verificationService.saving()"
                (click)="openCommentForm('REFUSE')"
              >
                Refuser
              </button>
            </div>

            @if (commentFormOpen()) {
              <form class="mt-4 rounded-xl border border-ink/10 bg-[#F7F2EA] p-4" [formGroup]="commentForm" (ngSubmit)="confirmCommentDecision()">
                <h4 class="font-semibold text-ink">{{ commentTitle() }}</h4>
                <label class="sr-only" for="verification-comment">Commentaire pour le psychologue</label>
                <textarea
                  id="verification-comment"
                  class="mt-3 w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  formControlName="comment"
                  rows="3"
                  minlength="5"
                  placeholder="Écrivez un commentaire d’au moins 5 caractères…"
                ></textarea>
                @if (commentForm.controls.comment.touched && commentForm.controls.comment.invalid) {
                  <p class="mt-1 text-sm text-red-700">Un commentaire d’au moins 5 caractères est obligatoire.</p>
                }
                <div class="mt-3 flex gap-2">
                  <button class="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white" type="submit">
                    Continuer
                  </button>
                  <button class="rounded-lg border border-ink/20 px-4 py-2 text-sm font-semibold text-ink" type="button" (click)="cancelCommentForm()">
                    Annuler
                  </button>
                </div>
              </form>
            }
          } @else {
            <div class="py-12 text-center">
              <h3 class="font-serif text-2xl font-medium text-ink">Choisissez un dossier</h3>
              <p class="mt-2 text-sm text-ink/65">Les informations du profil sélectionné apparaîtront ici.</p>
            </div>
          }
        </section>
      </div>

      @if (pendingDecision(); as decision) {
        <app-confirm-dialog
          [title]="decisionLabels[decision.status] + ' ce profil ?'"
          [message]="decision.status === 'VERIFIE' ? 'Le profil sera marqué comme vérifié et pourra apparaître dans les résultats publics.' : 'Cette décision et votre commentaire seront enregistrés dans le dossier.'"
          (confirmed)="confirmDecision()"
          (cancelled)="pendingDecision.set(null)"
        />
      }
    </main>
  `,
})
export class VerificationsPageComponent {
  readonly verificationService = inject(AdminVerificationService);
  private readonly notifications = inject(NotificationService);
  readonly tabs = verificationTabs;
  readonly decisionLabels = decisionLabels;
  readonly activeStatus = signal<VerificationStatus>('EN_ATTENTE');
  readonly selectedId = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly commentFormOpen = signal(false);
  readonly commentStatus = signal<VerificationDecisionStatus | null>(null);
  readonly pendingDecision = signal<VerificationDecision | null>(null);
  readonly commentForm = new FormGroup({
    comment: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(5), noWhitespaceValidator],
    }),
  });

  constructor() {
    this.loadList('EN_ATTENTE');
  }

  loadList(status: VerificationStatus): void {
    this.activeStatus.set(status);
    this.error.set(null);
    this.verificationService.list(status).subscribe({
      next: (items) => {
        const selected = items.some((item) => item.id === this.selectedId())
          ? this.selectedId()
          : items[0]?.id ?? null;
        this.selectedId.set(selected);
        if (selected) {
          this.loadDetail(selected);
        } else {
          this.verificationService.clearDetail();
        }
      },
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Impossible de charger les dossiers. Réessayez.')),
    });
  }

  select(item: VerificationListItem): void {
    this.selectedId.set(item.id);
    this.error.set(null);
    this.loadDetail(item.id);
  }

  display(value: string | null): string {
    return value?.trim() || 'Non renseigné';
  }

  requestDecision(status: VerificationDecisionStatus): void {
    if (status !== 'VERIFIE') return;
    this.pendingDecision.set({ status });
  }

  openCommentForm(status: 'A_COMPLETER' | 'REFUSE'): void {
    this.commentStatus.set(status);
    this.commentForm.reset({ comment: '' });
    this.commentFormOpen.set(true);
    this.error.set(null);
  }

  commentTitle(): string {
    const status = this.commentStatus();
    return status ? `${decisionLabels[status]} — ajoutez un commentaire` : 'Commentaire';
  }

  confirmCommentDecision(): void {
    const commentControl = this.commentForm.controls.comment;
    commentControl.setValue(commentControl.value.trim());
    if (this.commentForm.invalid) {
      this.commentForm.markAllAsTouched();
      return;
    }

    const status = this.commentStatus();
    if (!status) return;
    this.pendingDecision.set({
      status,
      comment: commentControl.value,
    });
    this.commentFormOpen.set(false);
  }

  cancelCommentForm(): void {
    this.commentFormOpen.set(false);
    this.commentStatus.set(null);
    this.commentForm.reset({ comment: '' });
  }

  confirmDecision(): void {
    const id = this.selectedId();
    const decision = this.pendingDecision();
    if (!id || !decision) return;

    this.error.set(null);
    this.verificationService.decide(id, decision).subscribe({
      next: () => {
        this.pendingDecision.set(null);
        this.commentStatus.set(null);
        this.notifications.show(`Décision enregistrée : ${decisionLabels[decision.status].toLowerCase()}.`);
        this.loadList(this.activeStatus());
        this.verificationService.refreshPendingCount().subscribe({
          error: (error: unknown) =>
            this.error.set(apiErrorMessage(error, 'Le compteur des profils en attente n’a pas pu être actualisé.')),
        });
      },
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Impossible d’enregistrer la décision. Réessayez.')),
    });
  }

  private loadDetail(id: string): void {
    this.verificationService.getById(id).subscribe({
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Impossible de charger ce dossier. Réessayez.')),
    });
  }
}
