import { CommonModule, DatePipe, Location } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PublicActorRecordsService } from '../../data-access/public-actor-records.service';
import {
  PublicActorRecordDetail,
  PublicActorStatusDisplay,
} from '../../models/public-actor-record.model';

@Component({
  selector: 'app-actor-record-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './actor-record-detail.component.html',
})
export class ActorRecordDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly publicActorRecordsService = inject(PublicActorRecordsService);

  protected readonly telemetry = this.publicActorRecordsService.telemetry;
  protected readonly record = signal<PublicActorRecordDetail | null>(null);
  protected readonly loadError = signal<string | null>(null);
  protected readonly currentSlug = signal<string>('');

  constructor() {
    void this.loadRecord();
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

  async reload(): Promise<void> {
    await this.loadRecord();
  }

  goBack(): void {
    this.location.back();
  }

  private async loadRecord(): Promise<void> {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    this.currentSlug.set(slug);
    this.loadError.set(null);
    this.record.set(null);

    try {
      const loaded = await this.publicActorRecordsService.loadRecordBySlug(slug);
      this.record.set(loaded);
    } catch (error) {
      this.loadError.set(error instanceof Error ? error.message : 'No se pudo cargar el evento público.');
    }
  }
}
