import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReviewerModerationService } from '../../data-access/reviewer-moderation.service';
import {
  ReviewerModerationQueueItem,
} from '../../models/reviewer-moderation.model';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  private readonly moderationService = inject(ReviewerModerationService);

  protected readonly telemetry = this.moderationService.telemetry;
  protected readonly queue = this.moderationService.queue;
  protected readonly loadError = signal<string | null>(null);
  protected readonly statusBreakdown = computed(() => {
    const counts = new Map<string, number>();

    for (const item of this.queue()) {
      counts.set(item.statusLabel, (counts.get(item.statusLabel) ?? 0) + 1);
    }

    return Array.from(counts.entries()).map(([label, count]) => ({ label, count }));
  });
  protected readonly publicationReadyCount = computed(() => this.queue().filter((item) => item.publicationReady).length);
  protected readonly reviewerStatusPillLabel = computed(() => {
    switch (this.telemetry().liveReadStatus) {
      case 'success':
        return 'Lectura revisora conectada';
      case 'blocked':
        return 'Lectura revisora bloqueada';
      case 'loading':
        return 'Validando lectura revisora';
      default:
        return 'Lectura revisora sin validar';
    }
  });

  constructor() {
    void this.loadQueue();
  }

  trackByCaseToken(_index: number, item: ReviewerModerationQueueItem): string {
    return item.caseToken;
  }

  statusBadgeClass(item: ReviewerModerationQueueItem): string {
    switch (item.status) {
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

  async reloadQueue(): Promise<void> {
    await this.loadQueue();
  }

  sourceLabel(): string {
    return this.telemetry().source ?? 'sin fuente activa';
  }

  private async loadQueue(): Promise<void> {
    this.loadError.set(null);

    try {
      await this.moderationService.loadQueue();
    } catch (error) {
      this.loadError.set(error instanceof Error ? error.message : 'No se pudo cargar la cola.');
    }
  }
}
