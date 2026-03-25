import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicActorRecordsService } from '../../data-access/public-actor-records.service';
import {
  PublicActorRecordDetail,
  PublicActorStatusDisplay,
} from '../../models/public-actor-record.model';

@Component({
  selector: 'app-actor-records-list',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './actor-records-list.component.html',
})
export class ActorRecordsListComponent {
  private readonly publicActorRecordsService = inject(PublicActorRecordsService);

  protected readonly telemetry = this.publicActorRecordsService.telemetry;
  protected readonly snapshot = this.publicActorRecordsService.snapshot;
  protected readonly records = this.publicActorRecordsService.records;
  protected readonly loadError = signal<string | null>(null);
  protected readonly highlightedRecord = computed(() => this.records()[0] ?? null);
  protected readonly remainingRecords = computed(() => this.records().slice(1));

  constructor() {
    void this.loadRecords();
  }

  trackBySlug(_index: number, record: PublicActorRecordDetail): string {
    return record.slug;
  }

  statusTone(status: PublicActorStatusDisplay): string {
    switch (status.value) {
      case 'published':
        return 'border-emerald-300/30 bg-emerald-400/10 text-emerald-100';
      case 'ready-for-publication':
        return 'border-amber-300/35 bg-amber-300/10 text-amber-100';
      default:
        return 'border-white/10 bg-white/5 text-slate-100';
    }
  }

  accusationLabel(count: number): string {
    return count === 1 ? '1 señalamiento público' : `${count} señalamientos públicos`;
  }

  previewSummary(record: PublicActorRecordDetail): string {
    return record.accusationRollup[0]?.incidentSummary ?? 'Sin síntesis pública visible.';
  }

  async reload(): Promise<void> {
    await this.loadRecords();
  }

  private async loadRecords(): Promise<void> {
    this.loadError.set(null);

    try {
      await this.publicActorRecordsService.loadRecords();
    } catch (error) {
      this.loadError.set(error instanceof Error ? error.message : 'No se pudieron cargar los registros públicos.');
    }
  }
}
