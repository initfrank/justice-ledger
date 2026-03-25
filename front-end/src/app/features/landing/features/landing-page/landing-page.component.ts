import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PublicActorRecordsService } from '../../../public-records/data-access/public-actor-records.service';
import { PublicActorRecordDetail, PublicActorStatusDisplay } from '../../../public-records/models/public-actor-record.model';

type LandingTab = 'corroborated' | 'unproven';

interface NavLink {
  label: string;
  route: string;
}

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.css'
})
export default class LandingPageComponent {
  private readonly router = inject(Router);
  private readonly publicRecordsService = inject(PublicActorRecordsService);

  readonly navLinks: NavLink[] = [
    { label: 'Reportar', route: '/intake' },
    { label: 'Eventos', route: '/eventos' },
  ];

  protected readonly telemetry = this.publicRecordsService.telemetry;
  protected readonly snapshot = this.publicRecordsService.snapshot;
  protected readonly records = this.publicRecordsService.records;
  protected readonly activeTab = signal<LandingTab>('corroborated');
  protected readonly corroboratedEvents = computed(() =>
    this.records().filter((record) => record.statuses.some((status) => status.value === 'published')),
  );
  protected readonly unprovenEvents = computed(() =>
    this.records().filter((record) => !record.statuses.some((status) => status.value === 'published')),
  );
  protected readonly visibleEvents = computed(() =>
    this.activeTab() === 'corroborated' ? this.corroboratedEvents() : this.unprovenEvents(),
  );
  protected readonly featuredEvent = computed(() => this.visibleEvents()[0] ?? null);
  protected readonly secondaryEvents = computed(() => this.visibleEvents().slice(1, 7));

  constructor() {
    void this.publicRecordsService.loadRecords().catch(() => undefined);
  }

  goTo(route: string) {
    this.router.navigate([route]);
  }

  navigateToSignUp() {
    this.goTo('/auth/sign-up');
  }

  navigateToSignIn() {
    this.goTo('/auth/sign-in');
  }

  setActiveTab(tab: LandingTab) {
    this.activeTab.set(tab);
  }

  isActiveTab(tab: LandingTab): boolean {
    return this.activeTab() === tab;
  }

  statusTone(status: PublicActorStatusDisplay): string {
    switch (status.value) {
      case 'published':
        return 'status-pill status-pill-success';
      case 'ready-for-publication':
        return 'status-pill status-pill-warning';
      default:
        return 'status-pill';
    }
  }

  previewSummary(record: PublicActorRecordDetail): string {
    return record.accusationRollup[0]?.incidentSummary ?? 'Sin síntesis pública visible.';
  }

  accusationLabel(count: number): string {
    return count === 1 ? '1 síntesis pública' : `${count} síntesis públicas`;
  }

  tabCount(tab: LandingTab): number {
    return tab === 'corroborated' ? this.corroboratedEvents().length : this.unprovenEvents().length;
  }

  tabHeadline(): string {
    return this.activeTab() === 'corroborated'
      ? 'Casos publicados y corroborados'
      : 'Reportes aún no probados';
  }

  tabDeck(): string {
    return this.activeTab() === 'corroborated'
      ? 'Una portada editorial para los eventos que ya salieron del circuito revisor con corroboración suficiente para difusión.'
      : 'Señalamientos visibles con estatus público preliminar, útiles para seguimiento pero todavía no asentados como hechos corroborados.';
  }

  emptyHeadline(): string {
    return this.activeTab() === 'corroborated'
      ? 'Todavía no hay casos publicados y corroborados.'
      : 'Todavía no hay reportes públicos marcados como no probados.';
  }
}
