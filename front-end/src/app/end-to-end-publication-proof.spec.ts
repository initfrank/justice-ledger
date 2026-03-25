import { LOCALE_ID, signal } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { AuthService } from './core/auth/data-access/auth.service';
import { SupabaseService } from './core/services/supabase.service';
import { IntakeService } from './intake/data-access/intake.service';
import { ReviewerModerationService } from './features/dashboard/data-access/reviewer-moderation.service';
import { ReviewerCaseView, ReviewerModerationQueueItem } from './features/dashboard/models/reviewer-moderation.model';
import { PublicActorRecordsService } from './features/public-records/data-access/public-actor-records.service';
import { PublicActorRecordDetail, PublicActorRecordsTelemetry } from './features/public-records/models/public-actor-record.model';

registerLocaleData(localeEs);

describe('end-to-end-publication-proof', () => {
  let authService: jasmine.SpyObj<AuthService>;
  let intakeService: jasmine.SpyObj<IntakeService> & {
    telemetry: ReturnType<typeof signal<IntakeService['telemetry'] extends () => infer T ? T : never>>;
  };
  let moderationService: jasmine.SpyObj<ReviewerModerationService> & {
    telemetry: ReturnType<typeof signal<ReviewerModerationService['telemetry'] extends () => infer T ? T : never>>;
    queue: ReturnType<typeof signal<ReviewerModerationQueueItem[]>>;
    selectedCase: ReturnType<typeof signal<ReviewerCaseView | null>>;
  };
  let publicActorRecordsService: jasmine.SpyObj<PublicActorRecordsService> & {
    telemetry: ReturnType<typeof signal<PublicActorRecordsTelemetry>>;
    records: ReturnType<typeof signal<PublicActorRecordDetail[]>>;
    snapshot: ReturnType<typeof signal<{ records: PublicActorRecordDetail[]; totalRecords: number; totalAccusations: number }>>;
  };

  const intakeStorageKey = IntakeService.DEMO_REPORT_STORAGE_KEY;
  const companionStorageKey = IntakeService.DEMO_COMPANION_STORAGE_KEY;
  const moderationStorageKey = ReviewerModerationService.DEMO_MODERATION_STORAGE_KEY;
  const publicationStorageKey = ReviewerModerationService.DEMO_PUBLICATION_CANDIDATE_STORAGE_KEY;

  const queueFixture: ReviewerModerationQueueItem[] = [
    {
      reportId: 'report-001',
      caseToken: 'JL-CASE-0001',
      submittedAt: '2026-03-17T16:00:00.000Z',
      incidentType: 'Detención arbitraria',
      incidentDate: '2026-03-16',
      incidentLocation: 'San Pedro, colonia Centro',
      status: 'ready-for-publication',
      statusLabel: 'Listo para publicación',
      publicationReady: true,
    },
  ];

  const caseFixture: ReviewerCaseView = {
    reportId: 'report-001',
    caseToken: 'JL-CASE-0001',
    core: {
      id: 'report-001',
      caseToken: 'JL-CASE-0001',
      submittedAt: '2026-03-17T16:00:00.000Z',
      status: 'ready-for-publication',
      locale: 'es',
      report: {
        incidentDate: '2026-03-16',
        incidentLocation: 'San Pedro, colonia Centro',
        incidentType: 'Detención arbitraria',
        peopleInvolved: 'Dos policías municipales y una vecina testigo',
        contactPreference: 'Seguimiento solo con token',
        narrative: 'Dos policías municipales detuvieron e intimidaron a la persona reportante frente al mercado municipal.',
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
      status: 'ready-for-publication',
      reviewerNotes: 'Se corroboró la secuencia básica del incidente.',
      corroborationSummary: 'Video y relato coinciden en tiempo y lugar.',
      lastActionAt: '2026-03-18T12:30:00.000Z',
      createdAt: '2026-03-17T16:00:00.000Z',
      updatedAt: '2026-03-18T12:30:00.000Z',
      publicationCandidateId: 'publication-report-001',
    },
    publicationCandidate: {
      id: 'publication-report-001',
      reportId: 'report-001',
      caseToken: 'JL-CASE-0001',
      actorDisplayName: 'Patrulla MX-41',
      actorRole: 'Unidad policial',
      incidentSummary: 'Detención arbitraria reportada frente al mercado municipal.',
      cityRegion: 'San Pedro',
      tags: ['detención arbitraria', 'policía'],
      sourceReportIds: ['report-001'],
      sourceCaseTokens: ['JL-CASE-0001'],
      reviewStatus: 'ready-for-publication',
      createdAt: '2026-03-18T12:30:00.000Z',
      updatedAt: '2026-03-18T12:30:00.000Z',
    },
  };

  const publicRecordsFixture: PublicActorRecordDetail[] = [
    {
      slug: 'patrulla-mx-41-unidad-policial-san-pedro',
      actorDisplayName: 'Patrulla MX-41',
      actorRole: 'Unidad policial',
      cityRegion: 'San Pedro',
      accusationCount: 1,
      statuses: [
        {
          value: 'ready-for-publication',
          label: 'Listo para publicación',
          description: 'Existe una síntesis pública acotada y aprobada para el siguiente paso.',
        },
      ],
      latestAccusationAt: '2026-03-18T12:30:00.000Z',
      sourceCaseTokens: ['JL-CASE-0001'],
      accusationRollup: [
        {
          id: 'publication-report-001-rollup',
          candidateId: 'publication-report-001',
          reportId: 'report-001',
          caseToken: 'JL-CASE-0001',
          actorRole: 'Unidad policial',
          incidentSummary: 'Detención arbitraria reportada frente al mercado municipal.',
          cityRegion: 'San Pedro',
          tags: ['detención arbitraria', 'policía'],
          status: {
            value: 'ready-for-publication',
            label: 'Listo para publicación',
            description: 'Existe una síntesis pública acotada y aprobada para el siguiente paso.',
          },
          createdAt: '2026-03-18T12:30:00.000Z',
          updatedAt: '2026-03-18T12:30:00.000Z',
        },
      ],
    },
  ];

  beforeEach(async () => {
    localStorage.clear();

    authService = jasmine.createSpyObj<AuthService>('AuthService', ['session']);
    authService.session.and.resolveTo({
      data: { session: null },
      error: null,
    });

    intakeService = Object.assign(
      jasmine.createSpyObj<IntakeService>('IntakeService', ['submitReport', 'setValidationErrors']),
      {
        telemetry: signal({
          phase: 'idle',
          validationErrors: [],
          tokenIssued: false,
          fallbackDisabled: true,
        }),
      },
    );

    moderationService = Object.assign(
      jasmine.createSpyObj<ReviewerModerationService>(
        'ReviewerModerationService',
        ['loadQueue', 'loadCase', 'updateModerationStatus', 'savePublicationCandidate'],
      ),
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

    publicActorRecordsService = Object.assign(
      jasmine.createSpyObj<PublicActorRecordsService>('PublicActorRecordsService', ['loadRecords', 'loadRecordBySlug']),
      {
        telemetry: signal<PublicActorRecordsTelemetry>({
          phase: 'idle',
          liveReadStatus: 'idle',
          source: 'supabase',
          fallbackDisabled: true,
          completedPhases: [],
          blockingPhase: undefined,
          visibleCandidateCount: 0,
          actorCount: 0,
          selectedSlug: undefined,
          message: undefined,
          operatorDiagnostic: undefined,
          operatorDiagnosticMetadata: undefined,
        }),
        records: signal<PublicActorRecordDetail[]>([]),
        snapshot: signal({
          records: [] as PublicActorRecordDetail[],
          totalRecords: 0,
          totalAccusations: 0,
        }),
      },
    );

    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: LOCALE_ID, useValue: 'es' },
        { provide: AuthService, useValue: authService },
        { provide: IntakeService, useValue: intakeService },
        { provide: ReviewerModerationService, useValue: moderationService },
        { provide: PublicActorRecordsService, useValue: publicActorRecordsService },
        { provide: SupabaseService, useValue: { supabaseClient: null } },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('preserves blocked no-fallback truth across intake submission and public list loading when the live path cannot start', async () => {
    intakeService.submitReport.and.callFake(async () => {
      intakeService.telemetry.set({
        phase: 'error',
        validationErrors: [],
        tokenIssued: false,
        fallbackDisabled: true,
        storage: 'supabase',
        writeStatus: 'failed',
        readbackStatus: 'skipped',
        completedPhases: [],
        blockingPhase: 'supabase-readiness',
        message: 'No pudimos registrar tu reporte en el canal en vivo. La ruta principal requiere una configuración válida de Supabase y no usa almacenamiento de demostración como reemplazo silencioso.',
        operatorDiagnostic: 'Intake live-write blocked at supabase-readiness. Completed phases: none. Demo/local fallback disabled. Root cause: missing-config',
      });
      throw new Error('missing-config');
    });

    publicActorRecordsService.loadRecords.and.callFake(async () => {
      publicActorRecordsService.records.set([]);
      publicActorRecordsService.snapshot.set({
        records: [],
        totalRecords: 0,
        totalAccusations: 0,
      });
      publicActorRecordsService.telemetry.set({
        phase: 'error',
        liveReadStatus: 'blocked',
        source: 'supabase',
        fallbackDisabled: true,
        completedPhases: [],
        blockingPhase: 'supabase-readiness',
        visibleCandidateCount: 0,
        actorCount: 0,
        selectedSlug: undefined,
        message: 'No pudimos cargar los actores públicos desde el canal en vivo. Esta vista requiere Supabase y no usa datos demo/local como reemplazo silencioso.',
        operatorDiagnostic: 'Public live-read blocked at supabase-readiness (unknown). Completed phases: none. Demo/local fallback disabled. Root cause: missing-config',
        operatorDiagnosticMetadata: {
          dependency: undefined,
          reason: 'missing-config',
          redactedCause: 'Public live-read was blocked before dependency attribution completed.',
          status: 'blocked',
          action: 'load-records',
          failedPhase: 'supabase-readiness',
        },
      });
      throw new Error('missing-config');
    });

    const harness = await RouterTestingHarness.create();

    const intakeComponent = await harness.navigateByUrl('/intake');
    harness.detectChanges();

    const typedIntake = intakeComponent as {
      intakeForm: { patchValue: (value: Record<string, string>) => void };
      submit: () => Promise<void>;
    };

    typedIntake.intakeForm.patchValue({
      incidentDate: '2026-03-16',
      incidentLocation: 'San Pedro, colonia Centro, frente al mercado municipal',
      incidentType: 'Acoso o intimidación',
      peopleInvolved: 'Dos policías municipales y una vecina testigo',
      contactPreference: 'Quiero instrucciones para dar seguimiento con mi token',
      narrative: 'Durante un retén improvisado, dos policías municipales me intimidaron y amenazaron con detenerme si seguía grabando.',
    });

    await typedIntake.submit();
    await harness.fixture.whenStable();
    harness.detectChanges();

    const intakeText = harness.routeNativeElement?.textContent ?? '';
    expect(TestBed.inject(LOCALE_ID)).toBe('es');
    expect(intakeText).toContain('No fue posible registrar el reporte');
    expect(intakeText).toContain('requiere una configuración válida de Supabase');
    expect(intakeText).toContain('no usa almacenamiento de demostración como reemplazo silencioso');
    expect(intakeService.telemetry().fallbackDisabled).toBeTrue();
    expect(intakeService.telemetry().writeStatus).toBe('failed');
    expect(intakeService.telemetry().readbackStatus).toBe('skipped');
    expect(intakeService.telemetry().blockingPhase).toBe('supabase-readiness');
    expect(intakeService.telemetry().completedPhases).toEqual([]);
    expect(intakeService.telemetry().operatorDiagnostic).toContain('Demo/local fallback disabled');
    expect(readRows(intakeStorageKey).length).toBe(0);
    expect(readRows(companionStorageKey).length).toBe(0);
    expect(readRows(moderationStorageKey).length).toBe(0);
    expect(readRows(publicationStorageKey).length).toBe(0);

    await harness.navigateByUrl('/actores');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const publicListText = harness.routeNativeElement?.textContent ?? '';
    const publicListObservabilityText = harness.routeNativeElement?.querySelector('[data-testid="public-actor-list-observability"]')?.textContent ?? '';

    expect(TestBed.inject(Router).url).toBe('/actores');
    expect(publicListText).toContain('No pudimos abrir el registro público');
    expect(publicListText).toContain('missing-config');
    expect(publicListText).toContain('sin fallback demo/local');
    expect(publicListObservabilityText).toContain('Lectura pública en vivo bloqueada');
    expect(publicListObservabilityText).toContain('Fuente: supabase');
    expect(publicListObservabilityText).toContain('blocked');
    expect(publicListObservabilityText).toContain('supabase-readiness');
    expect(publicListObservabilityText).toContain('Public live-read was blocked before dependency attribution completed.');
    expect(publicActorRecordsService.telemetry().fallbackDisabled).toBeTrue();
    expect(publicActorRecordsService.telemetry().source).toBe('supabase');
    expect(publicActorRecordsService.telemetry().liveReadStatus).toBe('blocked');
    expect(publicActorRecordsService.telemetry().completedPhases).toEqual([]);
    expect(publicListText).not.toContain('demo-storage');
  });

  it('defines the assembled success contract as intake live write, reviewer live read/write persistence, and public live read sourced from Supabase telemetry', async () => {
    intakeService.submitReport.and.callFake(async () => {
      intakeService.telemetry.set({
        phase: 'success',
        validationErrors: [],
        tokenIssued: true,
        fallbackDisabled: true,
        storage: 'supabase',
        writeStatus: 'succeeded',
        readbackStatus: 'confirmed',
        completedPhases: ['supabase-readiness', 'report-insert', 'confidential-contact-insert', 'evidence-insert'],
        blockingPhase: undefined,
        message: 'Reporte recibido correctamente.',
        operatorDiagnostic: 'Live Supabase write completed across intake_reports and companion tables.',
      });

      return {
        id: 'report-001',
        caseToken: 'JL-CASE-0001',
        submittedAt: '2026-03-17T16:00:00.000Z',
        storage: 'supabase' as const,
        writeStatus: 'succeeded' as const,
        readbackStatus: 'confirmed' as const,
        completedPhases: ['supabase-readiness', 'report-insert', 'confidential-contact-insert', 'evidence-insert'] as const,
      };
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
        publicationReady: true,
        message: undefined,
      }));
      return queueFixture;
    });

    moderationService.loadCase.and.callFake(async (caseToken: string) => {
      moderationService.selectedCase.set(caseFixture);
      moderationService.telemetry.update((state) => ({
        ...state,
        detailPhase: 'success',
        liveReadStatus: 'success',
        liveWriteStatus: 'success',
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
        selectedCaseToken: caseToken,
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
      return caseFixture;
    });

    publicActorRecordsService.loadRecords.and.callFake(async () => {
      publicActorRecordsService.records.set(publicRecordsFixture);
      publicActorRecordsService.snapshot.set({
        records: publicRecordsFixture,
        totalRecords: 1,
        totalAccusations: 1,
      });
      publicActorRecordsService.telemetry.set({
        phase: 'success',
        liveReadStatus: 'success',
        source: 'supabase',
        fallbackDisabled: true,
        completedPhases: ['supabase-readiness', 'publication-candidates-read'],
        blockingPhase: undefined,
        visibleCandidateCount: 1,
        actorCount: 1,
        selectedSlug: undefined,
        message: undefined,
        operatorDiagnostic: 'Public live-read completed from Supabase publication_candidates.',
        operatorDiagnosticMetadata: {
          dependency: 'publication_candidates',
          reason: 'live-read-succeeded',
          redactedCause: 'Public records were derived from publication_candidates through the live Supabase path.',
          status: 'success',
          action: 'load-records',
        },
      });
      return publicRecordsFixture;
    });

    publicActorRecordsService.loadRecordBySlug.and.callFake(async (slug: string) => {
      publicActorRecordsService.telemetry.update((state) => ({
        ...state,
        selectedSlug: slug,
        operatorDiagnosticMetadata: {
          dependency: 'publication_candidates',
          reason: 'live-read-succeeded',
          redactedCause: 'Public records were derived from publication_candidates through the live Supabase path.',
          status: 'success',
          action: 'load-record-by-slug',
          selectedSlug: slug,
        },
      }));
      return publicRecordsFixture[0];
    });

    const harness = await RouterTestingHarness.create();

    const intakeComponent = await harness.navigateByUrl('/intake');
    harness.detectChanges();

    const typedIntake = intakeComponent as {
      intakeForm: { patchValue: (value: Record<string, string>) => void };
      addEvidenceLink: () => void;
      evidenceDrafts: () => unknown[];
      submit: () => Promise<void>;
    };

    typedIntake.intakeForm.patchValue({
      incidentDate: '2026-03-16',
      incidentLocation: 'San Pedro, colonia Centro, frente al mercado municipal',
      incidentType: 'Detención arbitraria',
      peopleInvolved: 'Dos policías municipales y una vecina testigo',
      contactPreference: 'Seguimiento solo con token',
      narrative: 'Dos policías municipales detuvieron e intimidaron a la persona reportante frente al mercado municipal.',
      confidentialName: 'Mar',
      confidentialPhone: '+52 55 0101 0202',
      confidentialEmail: 'mar@seguro.test',
      confidentialSafeContactWindow: 'Después de las 18:00',
      confidentialPreferredChannel: 'Signal',
      confidentialNotes: 'No llamar en horario laboral.',
      evidenceLinkUrl: 'https://evidence.test/video-1',
      evidenceLinkDescription: 'Video grabado por una persona vecina desde un local cercano.',
    });
    typedIntake.addEvidenceLink();
    expect(typedIntake.evidenceDrafts().length).toBe(1);

    await typedIntake.submit();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(intakeService.telemetry().fallbackDisabled).toBeTrue();
    expect(intakeService.telemetry().storage).toBe('supabase');
    expect(intakeService.telemetry().writeStatus).toBe('succeeded');
    expect(intakeService.telemetry().readbackStatus).toBe('confirmed');
    expect(intakeService.telemetry().completedPhases).toEqual([
      'supabase-readiness',
      'report-insert',
      'confidential-contact-insert',
      'evidence-insert',
    ]);
    expect(intakeService.telemetry().operatorDiagnostic).toContain('Live Supabase write completed');
    expect(harness.routeNativeElement?.textContent).toContain('JL-CASE-0001');

    authService.session.and.resolveTo({
      data: { session: { user: { id: 'reviewer-001' } } as never },
      error: null,
    });

    await harness.navigateByUrl('/dashboard');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const queueText = harness.routeNativeElement?.textContent ?? '';
    expect(queueText).toContain('Casos entrantes para revisión segura');
    expect(queueText).toContain('Lectura en vivo confirmada');
    expect(queueText).toContain('Fuente: supabase');
    expect(queueText).toContain('Deshabilitado para la ruta principal');
    expect(moderationService.telemetry().liveReadStatus).toBe('success');
    expect(moderationService.telemetry().completedPhases).toEqual([
      'supabase-readiness',
      'intake-reports-read',
      'intake-report-companions-read',
      'reviewer-moderation-records-read',
      'publication-candidates-read',
    ]);
    expect(moderationService.telemetry().lastAction).toBe('load-queue');

    await harness.navigateByUrl('/dashboard/cases/JL-CASE-0001');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const detailText = harness.routeNativeElement?.textContent ?? '';
    expect(detailText).toContain('Caso leído desde Supabase');
    expect(detailText).toContain('Escritura en vivo confirmada');
    expect(detailText).toContain('Síntesis pública lista');
    expect(detailText).toContain('Fuente de escritura: supabase');
    expect(moderationService.telemetry().liveWriteStatus).toBe('success');
    expect(moderationService.telemetry().publicationReady).toBeTrue();
    expect(moderationService.telemetry().currentStatus).toBe('ready-for-publication');
    expect(moderationService.telemetry().completedWritePhases).toEqual([
      'supabase-readiness',
      'publication-candidates-write',
      'publication-candidates-readback',
      'reviewer-moderation-records-write',
      'reviewer-moderation-records-readback',
      'post-write-case-readback',
      'post-write-queue-readback',
    ]);
    expect(moderationService.telemetry().lastAction).toBe('save-publication-candidate');
    expect(moderationService.telemetry().operatorDiagnosticMetadata?.['status']).toBe('success');

    await harness.navigateByUrl('/actores');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const publicListText = harness.routeNativeElement?.textContent ?? '';
    const publicObservabilityText = harness.routeNativeElement?.querySelector('[data-testid="public-actor-list-observability"]')?.textContent ?? '';

    expect(publicListText).toContain('Patrulla MX-41');
    expect(publicListText).toContain('San Pedro');
    expect(publicObservabilityText).toContain('Lectura pública en vivo confirmada');
    expect(publicObservabilityText).toContain('Fuente: supabase');
    expect(publicObservabilityText).toContain('supabase-readiness → publication-candidates-read');
    expect(publicActorRecordsService.telemetry().source).toBe('supabase');
    expect(publicActorRecordsService.telemetry().liveReadStatus).toBe('success');
    expect(publicActorRecordsService.telemetry().completedPhases).toEqual(['supabase-readiness', 'publication-candidates-read']);
    expect(publicActorRecordsService.telemetry().operatorDiagnosticMetadata?.['redactedCause']).toContain('publication_candidates');

    await harness.navigateByUrl('/actores/patrulla-mx-41-unidad-policial-san-pedro');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const publicDetailText = harness.routeNativeElement?.textContent ?? '';
    expect(publicDetailText).toContain('Ficha pública acotada');
    expect(publicDetailText).toContain('Patrulla MX-41');
    expect(publicDetailText).toContain('JL-CASE-0001');
    expect(publicDetailText).toContain('Listo para publicación');
    expect(publicActorRecordsService.telemetry().selectedSlug).toBe('patrulla-mx-41-unidad-policial-san-pedro');
    expect(publicActorRecordsService.telemetry().operatorDiagnosticMetadata?.['action']).toBe('load-record-by-slug');
    expect(publicDetailText).toContain('no recurrió a fallback demo/local');
  });
});

function readRows<T = Record<string, unknown>>(storageKey: string): T[] {
  return JSON.parse(localStorage.getItem(storageKey) ?? '[]') as T[];
}
