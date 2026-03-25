import { LOCALE_ID, signal } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { AuthService } from '../../core/auth/data-access/auth.service';
import { ReviewerAuthDiagnostics } from '../../core/auth/data-access/auth-diagnostics';
import { SupabaseService } from '../../core/services/supabase.service';
import { ReviewerModerationService } from './data-access/reviewer-moderation.service';
import { ReviewerCaseView, ReviewerModerationQueueItem } from './models/reviewer-moderation.model';

registerLocaleData(localeEs);

describe('reviewer-workflow', () => {
  let authService: jasmine.SpyObj<AuthService>;
  let moderationService: jasmine.SpyObj<ReviewerModerationService>;

  const queueFixture: ReviewerModerationQueueItem[] = [
    {
      reportId: 'report-001',
      caseToken: 'JL-CASE-0001',
      submittedAt: '2026-03-17T16:00:00.000Z',
      incidentType: 'Detención arbitraria',
      incidentDate: '2026-03-16',
      incidentLocation: 'Centro, Ciudad de México',
      status: 'under-review',
      statusLabel: 'En revisión',
      publicationReady: false,
    },
    {
      reportId: 'report-002',
      caseToken: 'JL-CASE-0002',
      submittedAt: '2026-03-15T14:30:00.000Z',
      incidentType: 'Acoso policial',
      incidentDate: '2026-03-14',
      incidentLocation: 'Iztapalapa, Ciudad de México',
      status: 'corroboration-needed',
      statusLabel: 'Corroboración necesaria',
      publicationReady: false,
    },
  ];

  const caseFixture: ReviewerCaseView = {
    reportId: 'report-001',
    caseToken: 'JL-CASE-0001',
    core: {
      id: 'report-001',
      caseToken: 'JL-CASE-0001',
      submittedAt: '2026-03-17T16:00:00.000Z',
      status: 'new-intake',
      locale: 'es',
      report: {
        incidentDate: '2026-03-16',
        incidentLocation: 'Centro, Ciudad de México',
        incidentType: 'Detención arbitraria',
        peopleInvolved: 'Dos agentes y una persona testigo',
        contactPreference: 'Seguimiento solo por token',
        narrative: 'Dos agentes interceptaron a la persona reportante al salir del metro y revisaron sus pertenencias sin explicación.',
      },
    },
    companions: {
      id: 'companion-001',
      reportId: 'report-001',
      caseToken: 'JL-CASE-0001',
      submittedAt: '2026-03-17T16:00:00.000Z',
      confidentialContact: {
        name: 'Mar',
        phone: '+52 55 0101 0202',
        email: 'mar@seguro.test',
        safeContactWindow: 'Después de las 18:00',
        preferredChannel: 'Signal',
        notes: 'No llamar en horario laboral.',
      },
      evidence: [
        {
          clientId: 'evidence-1',
          kind: 'link',
          name: 'Video desde un local',
          description: 'Video grabado por una persona vecina desde un local cercano.',
          sourceUrl: 'https://evidence.test/video-1',
        },
      ],
    },
    moderation: {
      id: 'moderation-001',
      reportId: 'report-001',
      caseToken: 'JL-CASE-0001',
      status: 'under-review',
      reviewerNotes: 'Se revisó el reporte inicial.',
      corroborationSummary: 'Pendiente validar video de cámara externa.',
      lastActionAt: '2026-03-17T18:00:00.000Z',
      createdAt: '2026-03-17T16:00:00.000Z',
      updatedAt: '2026-03-17T18:00:00.000Z',
    },
  };

  beforeEach(async () => {
    const reviewerAuthDiagnostics = signal<ReviewerAuthDiagnostics>({
      readiness: 'missing-config',
      outcome: 'missing-config',
      message: 'La autenticación de revisor está deshabilitada en este entorno hasta configurar Supabase.',
      recoverable: true,
    });

    authService = jasmine.createSpyObj<AuthService>('AuthService', ['session', 'signOut'], {
      reviewerAuthDiagnostics,
    });
    moderationService = jasmine.createSpyObj<ReviewerModerationService>(
      'ReviewerModerationService',
      ['loadQueue', 'loadCase', 'updateModerationStatus', 'savePublicationCandidate'],
      {
        telemetry: signal({
          queuePhase: 'idle',
          detailPhase: 'idle',
          liveReadStatus: 'idle',
          liveWriteStatus: 'idle',
          fallbackDisabled: true,
          completedPhases: [],
          completedWritePhases: [],
          publicationReady: false,
        }),
        queue: signal<ReviewerModerationQueueItem[]>([]),
        selectedCase: signal<ReviewerCaseView | null>(null),
      },
    );

    authService.session.and.resolveTo({
      data: { session: null },
      error: null,
    });

    moderationService.loadQueue.and.callFake(async () => {
      moderationService.queue.set(queueFixture);
      moderationService.telemetry.update((state) => ({
        ...state,
        queuePhase: 'success',
        liveReadStatus: 'success',
        source: 'supabase',
        fallbackDisabled: true,
        completedPhases: [
          'supabase-readiness',
          'intake-reports-read',
          'intake-report-companions-read',
          'reviewer-moderation-records-read',
          'publication-candidates-read',
        ],
        blockingPhase: undefined,
        operatorDiagnostic: 'Reviewer live read completed from Supabase across intake reports, companions, moderation records, and publication candidates.',
        operatorDiagnosticMetadata: {
          dependency: 'reviewer-live-read',
          reason: 'live-read-succeeded',
          redactedCause: 'Reviewer live-read completed successfully from the authoritative source.',
        },
        lastAction: 'load-queue',
        message: undefined,
      }));
      return queueFixture;
    });

    moderationService.loadCase.and.callFake(async (caseToken: string) => {
      const loaded = {
        ...caseFixture,
        caseToken,
        core: {
          ...caseFixture.core,
          caseToken,
        },
        companions: caseFixture.companions
          ? {
              ...caseFixture.companions,
              caseToken,
            }
          : undefined,
        moderation: {
          ...caseFixture.moderation,
          caseToken,
        },
      } satisfies ReviewerCaseView;

      moderationService.selectedCase.set(loaded);
      moderationService.telemetry.update((state) => ({
        ...state,
        detailPhase: 'success',
        liveReadStatus: 'success',
        source: 'supabase',
        fallbackDisabled: true,
        completedPhases: [
          'supabase-readiness',
          'intake-reports-read',
          'intake-report-companions-read',
          'reviewer-moderation-records-read',
          'publication-candidates-read',
        ],
        blockingPhase: undefined,
        selectedCaseToken: caseToken,
        currentStatus: loaded.moderation.status,
        publicationReady: !!loaded.publicationCandidate,
        operatorDiagnostic: `Reviewer live read completed for case ${caseToken}.`,
        operatorDiagnosticMetadata: {
          dependency: 'reviewer-live-read',
          reason: 'live-read-succeeded',
          redactedCause: 'Reviewer live-read completed successfully for the selected case.',
        },
        lastAction: 'load-case',
        message: undefined,
      }));
      return loaded;
    });

    moderationService.updateModerationStatus.and.callFake(async (caseToken, status, options = {}) => {
      const existing = moderationService.selectedCase();
      if (!existing || existing.caseToken !== caseToken) {
        throw new Error(`Case ${caseToken} is not loaded.`);
      }

      const updatedCase: ReviewerCaseView = {
        ...existing,
        moderation: {
          ...existing.moderation,
          status,
          reviewerNotes: options.reviewerNotes ?? existing.moderation.reviewerNotes,
          corroborationSummary: options.corroborationSummary ?? existing.moderation.corroborationSummary,
          updatedAt: '2026-03-18T12:00:00.000Z',
          lastActionAt: '2026-03-18T12:00:00.000Z',
        },
      };

      moderationService.selectedCase.set(updatedCase);
      moderationService.queue.update((items) =>
        items.map((item) =>
          item.caseToken === caseToken
            ? {
                ...item,
                status,
                statusLabel: status === 'ready-for-publication' ? 'Listo para publicación' : item.statusLabel,
                publicationReady: status === 'ready-for-publication' ? true : item.publicationReady,
              }
            : item,
        ),
      );
      moderationService.telemetry.update((state) => ({
        ...state,
        detailPhase: 'success',
        liveWriteStatus: 'success',
        writeSource: 'supabase',
        fallbackDisabled: true,
        completedWritePhases: [
          'supabase-readiness',
          'reviewer-moderation-records-write',
          'reviewer-moderation-records-readback',
          'post-write-case-readback',
          'post-write-queue-readback',
        ],
        blockingPhase: undefined,
        currentStatus: status,
        publicationReady: status === 'ready-for-publication',
        operatorDiagnostic: 'Reviewer moderation state persisted through the live Supabase path and was confirmed by post-write readback.',
        operatorDiagnosticMetadata: {
          dependency: 'reviewer_moderation_records',
          reason: 'live-write-succeeded',
          redactedCause: 'Reviewer moderation state persisted through the live Supabase path.',
          status: 'success',
          action: 'update-status',
          completedWritePhases: [
            'supabase-readiness',
            'reviewer-moderation-records-write',
            'reviewer-moderation-records-readback',
            'post-write-case-readback',
            'post-write-queue-readback',
          ],
          selectedCaseToken: caseToken,
        },
        lastAction: 'update-status',
        message: undefined,
      }));

      return updatedCase.moderation;
    });

    moderationService.savePublicationCandidate.and.callFake(async (caseToken, draft) => {
      const existing = moderationService.selectedCase();
      if (!existing || existing.caseToken !== caseToken) {
        throw new Error(`Case ${caseToken} is not loaded.`);
      }

      const updatedCase: ReviewerCaseView = {
        ...existing,
        moderation: {
          ...existing.moderation,
          status: 'ready-for-publication',
          publicationCandidateId: 'publication-report-001',
          updatedAt: '2026-03-18T12:30:00.000Z',
          lastActionAt: '2026-03-18T12:30:00.000Z',
        },
        publicationCandidate: {
          id: 'publication-report-001',
          reportId: existing.reportId,
          caseToken,
          actorDisplayName: draft.actorDisplayName,
          actorRole: draft.actorRole,
          incidentSummary: draft.incidentSummary,
          cityRegion: draft.cityRegion,
          tags: draft.tags ?? [],
          sourceReportIds: [existing.reportId],
          sourceCaseTokens: [caseToken],
          reviewStatus: 'ready-for-publication',
          createdAt: '2026-03-18T12:30:00.000Z',
          updatedAt: '2026-03-18T12:30:00.000Z',
        },
      };

      moderationService.selectedCase.set(updatedCase);
      moderationService.queue.update((items) =>
        items.map((item) =>
          item.caseToken === caseToken
            ? {
                ...item,
                status: 'ready-for-publication',
                statusLabel: 'Listo para publicación',
                publicationReady: true,
              }
            : item,
        ),
      );
      moderationService.telemetry.update((state) => ({
        ...state,
        detailPhase: 'success',
        liveWriteStatus: 'success',
        writeSource: 'supabase',
        fallbackDisabled: true,
        completedWritePhases: [
          'supabase-readiness',
          'publication-candidates-write',
          'publication-candidates-readback',
          'reviewer-moderation-records-write',
          'reviewer-moderation-records-readback',
          'post-write-case-readback',
          'post-write-queue-readback',
        ],
        blockingPhase: undefined,
        currentStatus: 'ready-for-publication',
        publicationReady: true,
        operatorDiagnostic: 'Reviewer publication candidate and linked moderation state persisted through the live Supabase path.',
        operatorDiagnosticMetadata: {
          dependency: 'publication_candidates',
          reason: 'live-write-succeeded',
          redactedCause: 'Reviewer publication candidate and linked moderation state persisted through the live Supabase path.',
          status: 'success',
          action: 'save-publication-candidate',
          completedWritePhases: [
            'supabase-readiness',
            'publication-candidates-write',
            'publication-candidates-readback',
            'reviewer-moderation-records-write',
            'reviewer-moderation-records-readback',
            'post-write-case-readback',
            'post-write-queue-readback',
          ],
          selectedCaseToken: caseToken,
        },
        lastAction: 'save-publication-candidate',
        message: undefined,
      }));

      return updatedCase.publicationCandidate!;
    });

    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: LOCALE_ID, useValue: 'es' },
        { provide: AuthService, useValue: authService },
        { provide: ReviewerModerationService, useValue: moderationService },
        { provide: SupabaseService, useValue: { supabaseClient: null } },
      ],
    }).compileComponents();
  });

  it('redirects anonymous visitors from /dashboard to /auth/sign-in', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/dashboard');
    harness.detectChanges();

    expect(authService.session).toHaveBeenCalled();
    expect(TestBed.inject(LOCALE_ID)).toBe('es');
    expect(TestBed.inject(Router).url).toBe('/auth/sign-in');
    expect(moderationService.loadQueue).not.toHaveBeenCalled();
  });

  it('renders the authenticated reviewer queue with visible live-source truth indicators and navigates into case detail sections', async () => {
    authService.session.and.resolveTo({
      data: { session: { user: { id: 'reviewer-001' } } as never },
      error: null,
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/dashboard');
    harness.detectChanges();

    const routeText = harness.routeNativeElement?.textContent ?? '';
    expect(moderationService.loadQueue).toHaveBeenCalled();
    expect(routeText).toContain('Casos entrantes para revisión segura');
    expect(routeText).toContain('En revisión');
    expect(routeText).toContain('Corroboración necesaria');
    expect(routeText).toContain('JL-CASE-0001');
    expect(routeText).toContain('JL-CASE-0002');
    expect(routeText).toContain('Lectura en vivo confirmada');
    expect(routeText).toContain('Fuente: supabase');
    expect(routeText).toContain('Deshabilitado para la ruta principal');
    expect(routeText).toContain('supabase-readiness → intake-reports-read → intake-report-companions-read → reviewer-moderation-records-read → publication-candidates-read');
    expect(routeText).toContain('Reviewer live-read completed successfully from the authoritative source.');
    expect(harness.routeNativeElement?.querySelector('[data-testid="queue-status-breakdown"]')?.textContent).toContain('En revisión · 1');
    expect(harness.routeNativeElement?.querySelector('[data-testid="queue-status-breakdown"]')?.textContent).toContain('Corroboración necesaria · 1');

    await harness.navigateByUrl('/dashboard/cases/JL-CASE-0001');
    harness.detectChanges();

    const detailText = harness.routeNativeElement?.textContent ?? '';
    expect(moderationService.loadCase).toHaveBeenCalledWith('JL-CASE-0001');
    expect(detailText).toContain('Expediente principal');
    expect(detailText).toContain('Contacto seguro');
    expect(detailText).toContain('Evidencia y referencias');
    expect(detailText).toContain('No publicar');
    expect(detailText).toContain('Acceso revisor');
    expect(detailText).toContain('Caso leído desde Supabase');
    expect(detailText).toContain('Fuente: supabase');
    expect(detailText).toContain('Deshabilitado para la ruta principal');
    expect(detailText).toContain('Reviewer live-read completed successfully for the selected case.');
    expect(detailText).toContain('Mar');
    expect(detailText).toContain('+52 55 0101 0202');
    expect(detailText).toContain('https://evidence.test/video-1');
    expect(detailText).toContain('Detención arbitraria');
    expect(detailText).not.toContain('analytics');
  });

  it('surfaces explicit blocked-live-read state on the queue and detail routes without implying demo fallback or leaking sensitive diagnostics', async () => {
    authService.session.and.resolveTo({
      data: { session: { user: { id: 'reviewer-001' } } as never },
      error: null,
    });

    moderationService.loadQueue.and.callFake(async () => {
      moderationService.queue.set([]);
      moderationService.telemetry.update((state) => ({
        ...state,
        queuePhase: 'error',
        liveReadStatus: 'blocked',
        source: 'supabase',
        fallbackDisabled: true,
        completedPhases: ['supabase-readiness', 'intake-reports-read'],
        blockingPhase: 'intake-report-companions-read',
        operatorDiagnostic: 'Reviewer live-read blocked at intake-report-companions-read (intake_report_companions). Completed phases: supabase-readiness, intake-reports-read. Demo/local fallback disabled. Root cause: violates row-level security policy',
        operatorDiagnosticMetadata: {
          dependency: 'intake_report_companions',
          reason: 'violates row-level security policy',
          redactedCause: 'Dependency intake_report_companions blocked reviewer live-read.',
        },
        lastAction: 'load-queue',
        message: 'No pudimos cargar la cola del canal en vivo porque una dependencia de lectura quedó bloqueada.',
      }));
      throw new Error('violates row-level security policy');
    });

    moderationService.loadCase.and.callFake(async (caseToken: string) => {
      moderationService.selectedCase.set(null);
      moderationService.telemetry.update((state) => ({
        ...state,
        detailPhase: 'error',
        liveReadStatus: 'blocked',
        source: 'supabase',
        fallbackDisabled: true,
        completedPhases: ['supabase-readiness', 'intake-reports-read', 'intake-report-companions-read'],
        blockingPhase: 'reviewer-moderation-records-read',
        selectedCaseToken: caseToken,
        publicationReady: false,
        operatorDiagnostic: 'Reviewer live-read blocked at reviewer-moderation-records-read (reviewer_moderation_records). Completed phases: supabase-readiness, intake-reports-read, intake-report-companions-read. Demo/local fallback disabled. Root cause: violates row-level security policy',
        operatorDiagnosticMetadata: {
          dependency: 'reviewer_moderation_records',
          reason: 'violates row-level security policy',
          redactedCause: 'Dependency reviewer_moderation_records blocked reviewer live-read.',
        },
        lastAction: 'load-case',
        message: 'No pudimos cargar este caso desde el canal en vivo porque una dependencia de lectura quedó bloqueada.',
      }));
      throw new Error('violates row-level security policy');
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/dashboard');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const queueText = harness.routeNativeElement?.textContent ?? '';
    expect(queueText).toContain('Lectura en vivo bloqueada');
    expect(queueText).toContain('Fuente: supabase');
    expect(queueText).toContain('Deshabilitado para la ruta principal');
    expect(queueText).toContain('intake-report-companions-read');
    expect(queueText).toContain('Dependency intake_report_companions blocked reviewer live-read.');
    expect(queueText).toContain('no se mostró ningún fallback demo/local');
    expect(queueText).not.toContain('mar@seguro.test');
    expect(queueText).not.toContain('+52 55 0101 0202');
    expect(queueText).not.toContain('No llamar en horario laboral.');

    await harness.navigateByUrl('/dashboard/cases/JL-CASE-0001');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const detailText = harness.routeNativeElement?.textContent ?? '';
    expect(detailText).toContain('No pudimos abrir el caso');
    expect(detailText).toContain('no se mostró ningún fallback demo/local');
    expect(detailText).toContain('reviewer-moderation-records-read');
    expect(detailText).not.toContain('Mar');
    expect(detailText).not.toContain('+52 55 0101 0202');
    expect(detailText).not.toContain('mar@seguro.test');
  });

  it('updates visible UI state when moderation actions and publication summary actions run in the routed detail view', async () => {
    authService.session.and.resolveTo({
      data: { session: { user: { id: 'reviewer-001' } } as never },
      error: null,
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/dashboard/cases/JL-CASE-0001');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const routeRoot = harness.routeNativeElement as HTMLElement | null;
    expect(moderationService.loadCase).toHaveBeenCalledWith('JL-CASE-0001');
    expect(routeRoot).withContext('expected routed case detail DOM to be present').not.toBeNull();

    const setFieldValue = (selector: string, value: string) => {
      const element = routeRoot?.querySelector(selector) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
      expect(element).withContext(`expected ${selector} to exist in routed case detail view`).not.toBeNull();
      element!.value = value;
      element!.dispatchEvent(new Event('input', { bubbles: true }));
      element!.dispatchEvent(new Event('change', { bubbles: true }));
    };

    setFieldValue('[formcontrolname="status"]', 'ready-for-publication');
    setFieldValue('[formcontrolname="reviewerNotes"]', 'Se corroboró la secuencia básica del incidente.');
    setFieldValue('[formcontrolname="corroborationSummary"]', 'Video y relato coinciden en tiempo y lugar.');

    (routeRoot?.querySelector('[data-testid="save-moderation-button"]') as HTMLButtonElement | null)?.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(moderationService.updateModerationStatus).toHaveBeenCalledWith('JL-CASE-0001', 'ready-for-publication', {
      reviewerNotes: 'Se corroboró la secuencia básica del incidente.',
      corroborationSummary: 'Video y relato coinciden en tiempo y lugar.',
    });
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-status"]')?.textContent).toContain('ready-for-publication');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-feedback"]')?.textContent).toContain('Estado de moderación persistido por la ruta en vivo y confirmado tras recargar el caso.');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-write-state"]')?.textContent).toContain('Escritura en vivo confirmada');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-write-state"]')?.textContent).toContain('Fuente de escritura: supabase');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-write-details"]')?.textContent).toContain('reviewer-moderation-records-write');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-write-details"]')?.textContent).toContain('post-write-case-readback');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-write-details"]')?.textContent).toContain('update-status');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-observability"]')?.textContent).toContain('Sí');

    setFieldValue('[formcontrolname="actorDisplayName"]', 'Patrulla MX-41');
    setFieldValue('[formcontrolname="actorRole"]', 'Unidad policial');
    setFieldValue('[formcontrolname="incidentSummary"]', 'Detención arbitraria reportada en un operativo alrededor del metro.');
    setFieldValue('[formcontrolname="cityRegion"]', 'Ciudad de México');
    setFieldValue('[formcontrolname="tags"]', 'detención arbitraria, policía');

    (routeRoot?.querySelector('[data-testid="save-publication-button"]') as HTMLButtonElement | null)?.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(moderationService.savePublicationCandidate).toHaveBeenCalledWith('JL-CASE-0001', {
      actorDisplayName: 'Patrulla MX-41',
      actorRole: 'Unidad policial',
      incidentSummary: 'Detención arbitraria reportada en un operativo alrededor del metro.',
      cityRegion: 'Ciudad de México',
      tags: ['detención arbitraria', 'policía'],
    });
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-feedback"]')?.textContent).toContain('Síntesis pública persistida por la ruta en vivo y confirmada tras recargar el caso.');
    expect(harness.routeNativeElement?.textContent).toContain('Síntesis pública lista');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-write-state"]')?.textContent).toContain('Escritura en vivo confirmada');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-write-details"]')?.textContent).toContain('publication-candidates-write');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-write-details"]')?.textContent).toContain('reviewer-moderation-records-readback');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-write-details"]')?.textContent).toContain('save-publication-candidate');
  });

  it('shows explicit blocked-live-write diagnostics without demo fallback wording', async () => {
    authService.session.and.resolveTo({
      data: { session: { user: { id: 'reviewer-001' } } as never },
      error: null,
    });

    moderationService.loadCase.and.callFake(async (caseToken: string) => {
      const loaded = {
        ...caseFixture,
        caseToken,
        core: { ...caseFixture.core, caseToken },
        companions: caseFixture.companions ? { ...caseFixture.companions, caseToken } : undefined,
        moderation: { ...caseFixture.moderation, caseToken },
      } satisfies ReviewerCaseView;

      moderationService.selectedCase.set(loaded);
      moderationService.telemetry.set({
        queuePhase: 'idle',
        detailPhase: 'error',
        liveReadStatus: 'success',
        liveWriteStatus: 'blocked',
        source: 'supabase',
        writeSource: 'supabase',
        fallbackDisabled: true,
        completedPhases: [
          'supabase-readiness',
          'intake-reports-read',
          'intake-report-companions-read',
          'reviewer-moderation-records-read',
          'publication-candidates-read',
        ],
        completedWritePhases: ['supabase-readiness'],
        blockingPhase: 'reviewer-moderation-records-write',
        selectedCaseToken: caseToken,
        currentStatus: loaded.moderation.status,
        publicationReady: false,
        operatorDiagnostic: 'Reviewer live write was blocked at reviewer-moderation-records-write (reviewer_moderation_records) during update-status. Completed phases: supabase-readiness. Demo/local fallback disabled. Root cause: violates row-level security policy',
        operatorDiagnosticMetadata: {
          dependency: 'reviewer_moderation_records',
          reason: 'violates row-level security policy',
          redactedCause: 'Reviewer moderation write was blocked by reviewer_moderation_records.',
          status: 'blocked',
          action: 'update-status',
          failedPhase: 'reviewer-moderation-records-write',
          completedWritePhases: ['supabase-readiness'],
          selectedCaseToken: caseToken,
        },
        lastAction: 'update-status',
        message: 'No pudimos guardar el estado de moderación porque una dependencia de escritura en vivo quedó bloqueada.',
      });
      return loaded;
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/dashboard/cases/JL-CASE-0001');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const blockedWriteText = harness.routeNativeElement?.querySelector('[data-testid="case-detail-write-state"]')?.textContent ?? '';
    expect(blockedWriteText).toContain('Escritura en vivo bloqueada');
    expect(blockedWriteText).toContain('Fuente de escritura: supabase');
    expect(blockedWriteText).toContain('reviewer-moderation-records-write');
    expect(blockedWriteText).toContain('update-status');
    expect(blockedWriteText).toContain('Reviewer moderation write was blocked by reviewer_moderation_records.');
    expect(harness.routeNativeElement?.querySelector('[data-testid="case-detail-write-blocked-copy"]')?.textContent).toContain('no se mostró ningún fallback demo/local');
    expect(blockedWriteText).not.toContain('Mar');
    expect(blockedWriteText).not.toContain('+52 55 0101 0202');
    expect(blockedWriteText).not.toContain('mar@seguro.test');
  });
});
