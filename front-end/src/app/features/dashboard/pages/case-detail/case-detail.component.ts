import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ReviewerModerationService } from '../../data-access/reviewer-moderation.service';
import {
  PublicationCandidateDraft,
  REVIEWER_MODERATION_STATUS_OPTIONS,
  ReviewerCaseView,
  ReviewerModerationStatus,
} from '../../models/reviewer-moderation.model';

type ReviewerWorkspaceTab = 'overview' | 'contact' | 'evidence' | 'moderation' | 'publication';

@Component({
  selector: 'app-case-detail',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './case-detail.component.html',
})
export class CaseDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly moderationService = inject(ReviewerModerationService);
  private readonly fb = inject(FormBuilder);

  protected readonly telemetry = this.moderationService.telemetry;
  protected readonly selectedCase = this.moderationService.selectedCase;
  protected readonly statusOptions = REVIEWER_MODERATION_STATUS_OPTIONS;
  protected readonly statusMessage = signal<string | null>(null);
  protected readonly detailError = signal<string | null>(null);
  protected readonly actionBusy = signal(false);
  protected readonly publicationBusy = signal(false);
  protected readonly activeTab = signal<ReviewerWorkspaceTab>('overview');
  protected readonly companionEvidence = computed(() => this.selectedCase()?.companions?.evidence ?? []);
  protected readonly confidentialContact = computed(() => this.selectedCase()?.companions?.confidentialContact);
  protected readonly currentStatus = computed(() => this.selectedCase()?.moderation.status ?? 'new-intake');
  protected readonly publicationSummaryReady = computed(() => !!this.selectedCase()?.publicationCandidate);
  protected readonly publicStatusBlocked = computed(() => {
    const status = this.moderationForm.controls.status.getRawValue();
    return (status === 'ready-for-publication' || status === 'published') && !this.publicationSummaryReady();
  });
  protected readonly tabOptions = computed(() => {
    const evidenceCount = this.companionEvidence().length;
    const hasContact = !!this.confidentialContact();
    const hasPublication = this.publicationSummaryReady();

    return [
      {
        id: 'overview' as const,
        label: 'Mesa editorial revisora',
        eyebrow: 'Base',
        hint: 'Resumen del expediente, narrativa base y contexto de ingreso.',
      },
      {
        id: 'contact' as const,
        label: 'Contacto',
        eyebrow: 'Confidencial',
        hint: hasContact ? 'Canal seguro disponible para seguimiento.' : 'La persona reportante no dejó contacto seguro.',
      },
      {
        id: 'evidence' as const,
        label: 'Evidencia',
        eyebrow: evidenceCount ? `${evidenceCount} adjunto${evidenceCount === 1 ? '' : 's'}` : 'Sin adjuntos',
        hint: evidenceCount ? 'Material reservado para revisión interna.' : 'Todavía no hay material adjunto.',
      },
      {
        id: 'moderation' as const,
        label: 'Moderación',
        eyebrow: 'Decisión interna',
        hint: this.publicStatusBlocked()
          ? 'Guarda una síntesis pública antes de mover este caso a un estado visible.'
          : 'Actualiza estado, notas y corroboración.',
      },
      {
        id: 'publication' as const,
        label: 'Publicación',
        eyebrow: hasPublication ? 'Lista pública' : 'Salida pública',
        hint: hasPublication
          ? 'La síntesis pública ya existe y puede afinarse.'
          : 'Prepara la ficha pública antes de publicar.',
      },
    ];
  });
  protected readonly activeTabMeta = computed(() => this.tabOptions().find((tab) => tab.id === this.activeTab()) ?? this.tabOptions()[0]);
  protected readonly bannedDetailReminder = 'No incluyas direcciones exactas, teléfonos, pistas sobre familiares, identidad de testigos ni claves para reidentificar a la persona reportante.';

  protected readonly moderationForm = this.fb.nonNullable.group({
    status: ['new-intake' as ReviewerModerationStatus, Validators.required],
    reviewerNotes: [''],
    corroborationSummary: [''],
  });

  protected readonly publicationForm = this.fb.nonNullable.group({
    actorDisplayName: ['', [Validators.required, Validators.maxLength(120)]],
    actorRole: ['', Validators.maxLength(120)],
    incidentSummary: ['', [Validators.required, Validators.maxLength(600)]],
    cityRegion: ['', Validators.maxLength(160)],
    tags: [''],
  });

  constructor() {
    void this.loadCaseFromRoute();
  }

  setActiveTab(tab: ReviewerWorkspaceTab): void {
    this.activeTab.set(tab);
  }

  isActiveTab(tab: ReviewerWorkspaceTab): boolean {
    return this.activeTab() === tab;
  }

  statusBadgeClass(status: ReviewerModerationStatus): string {
    switch (status) {
      case 'ready-for-publication':
      case 'published':
        return 'badge-success';
      case 'corroboration-needed':
        return 'badge-warning';
      case 'withheld':
      case 'removed':
        return 'badge-error';
      case 'under-review':
        return 'badge-info';
      default:
        return 'badge-ghost';
    }
  }

  async saveModeration(): Promise<void> {
    if (this.moderationForm.invalid || !this.selectedCase()) {
      this.moderationForm.markAllAsTouched();
      return;
    }

    this.actionBusy.set(true);
    this.statusMessage.set(null);
    this.detailError.set(null);

    try {
      const value = this.moderationForm.getRawValue();
      await this.moderationService.updateModerationStatus(this.selectedCase()!.caseToken, value.status, {
        reviewerNotes: value.reviewerNotes,
        corroborationSummary: value.corroborationSummary,
      });
      this.patchForms(this.selectedCase()!);
      this.statusMessage.set('Estado de moderación persistido y confirmado para este caso.');
    } catch (error) {
      this.detailError.set(error instanceof Error ? error.message : 'No se pudo actualizar el estado.');
      this.activeTab.set('moderation');
    } finally {
      this.actionBusy.set(false);
    }
  }

  async savePublicationSummary(): Promise<void> {
    if (this.publicationForm.invalid || !this.selectedCase()) {
      this.publicationForm.markAllAsTouched();
      this.activeTab.set('publication');
      return;
    }

    this.publicationBusy.set(true);
    this.statusMessage.set(null);
    this.detailError.set(null);

    try {
      const value = this.publicationForm.getRawValue();
      const draft: PublicationCandidateDraft = {
        actorDisplayName: value.actorDisplayName,
        actorRole: value.actorRole,
        incidentSummary: value.incidentSummary,
        cityRegion: value.cityRegion,
        tags: value.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      };
      await this.moderationService.savePublicationCandidate(this.selectedCase()!.caseToken, draft);
      this.patchForms(this.selectedCase()!);
      this.statusMessage.set('Síntesis pública guardada y lista para acompañar la decisión del caso.');
    } catch (error) {
      this.detailError.set(error instanceof Error ? error.message : 'No se pudo guardar la síntesis pública.');
      this.activeTab.set('publication');
    } finally {
      this.publicationBusy.set(false);
    }
  }

  private async loadCaseFromRoute(): Promise<void> {
    const caseToken = await firstValueFrom(this.route.paramMap);
    const token = caseToken.get('caseToken');

    if (!token) {
      this.detailError.set('Falta el identificador del caso.');
      return;
    }

    this.detailError.set(null);

    try {
      const loadedCase = await this.moderationService.loadCase(token);
      this.patchForms(loadedCase);
    } catch (error) {
      this.detailError.set(error instanceof Error ? error.message : 'No se pudo cargar el caso.');
    }
  }

  private patchForms(caseView: ReviewerCaseView): void {
    this.moderationForm.reset({
      status: caseView.moderation.status,
      reviewerNotes: caseView.moderation.reviewerNotes ?? '',
      corroborationSummary: caseView.moderation.corroborationSummary ?? '',
    });

    this.publicationForm.reset({
      actorDisplayName: caseView.publicationCandidate?.actorDisplayName ?? '',
      actorRole: caseView.publicationCandidate?.actorRole ?? '',
      incidentSummary: caseView.publicationCandidate?.incidentSummary ?? '',
      cityRegion: caseView.publicationCandidate?.cityRegion ?? caseView.core.report.incidentLocation,
      tags: caseView.publicationCandidate?.tags.join(', ') ?? '',
    });
  }
}
