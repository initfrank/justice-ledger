import { TestBed } from '@angular/core/testing';
import { ReviewerModerationService } from './reviewer-moderation.service';
import { SupabaseService } from '../../../core/services/supabase.service';
import { IntakeService } from '../../../intake/data-access/intake.service';

describe('ReviewerModerationService', () => {
  let service: ReviewerModerationService;
  let supabaseClient: {
    from: jasmine.Spy;
  };

  const reportRecord = {
    id: 'report-1',
    incident_date: '2026-03-16',
    incident_location: 'Ciudad de México',
    incident_type: 'Detención arbitraria',
    people_involved: 'Dos agentes, una testigo y la hermana de la persona reportante',
    contact_preference: 'Dar seguimiento por token',
    narrative: 'Una patrulla me detuvo frente a mi familia y me pidió revisar el teléfono.',
    case_token: 'JL-AAAA-BBBB-CCCC-DDDD',
    submitted_at: '2026-03-17T16:00:00.000Z',
    status: 'new-intake',
    locale: 'es',
  };

  const companionRecord = {
    id: 'companion-1',
    report_id: reportRecord.id,
    case_token: reportRecord.case_token,
    submitted_at: reportRecord.submitted_at,
    confidential_contact: {
      name: 'María P.',
      phone: '+52 55 0101 0202',
      email: 'maria@example.test',
      safeContactWindow: 'Después de las 18:00',
      preferredChannel: 'Signal',
      notes: 'La familia vive en Calle Magnolia 45.',
    },
    evidence: [
      {
        clientId: 'evidence-1',
        kind: 'photo' as const,
        name: 'Foto de la patrulla',
        description: 'La testigo Ana tomó la foto afuera de la casa.',
        fileName: 'patrulla.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 256000,
      },
    ],
  };

  const moderationRecord = {
    id: 'moderation-1',
    report_id: reportRecord.id,
    case_token: reportRecord.case_token,
    status: 'under-review' as const,
    reviewer_notes: 'Primera lectura realizada.',
    corroboration_summary: null,
    last_action_at: '2026-03-17T18:00:00.000Z',
    created_at: '2026-03-17T16:30:00.000Z',
    updated_at: '2026-03-17T18:00:00.000Z',
    publication_candidate_id: 'publication-1',
  };

  const publicationCandidate = {
    id: 'publication-1',
    report_id: reportRecord.id,
    case_token: reportRecord.case_token,
    actor_display_name: 'Patrulla MX-41',
    actor_role: 'Unidad policial',
    incident_summary: 'Detención arbitraria reportada durante un operativo de revisión vehicular.',
    city_region: 'Ciudad de México',
    tags: ['detención arbitraria', 'revisión vehicular', 'policía'],
    source_report_ids: [reportRecord.id],
    source_case_tokens: [reportRecord.case_token],
    review_status: 'ready-for-publication' as const,
    created_at: '2026-03-17T19:00:00.000Z',
    updated_at: '2026-03-17T19:00:00.000Z',
  };

  function createTableHarness(table: string, tableState: { data?: unknown; error?: { message: string } | null }) {
    return {
      select: () => ({
        order: () => Promise.resolve({ data: tableState.data ?? [], error: tableState.error ?? null }),
        eq: () => ({
          single: () => Promise.resolve({ data: tableState.data ?? null, error: tableState.error ?? null }),
        }),
        single: () => Promise.resolve({ data: tableState.data ?? null, error: tableState.error ?? null }),
        then: (resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) =>
          Promise.resolve({ data: tableState.data ?? [], error: tableState.error ?? null }).then(resolve, reject),
      }),
      order: () => Promise.resolve({ data: tableState.data ?? [], error: tableState.error ?? null }),
      upsert: () => ({
        select: () => ({
          single: () => Promise.resolve({ data: tableState.data ?? null, error: tableState.error ?? null }),
        }),
      }),
    };
  }

  function configureSupabaseResponses(factory: (table: string, callIndex: number) => { data?: unknown; error?: { message: string } | null }) {
    const tableCalls = new Map<string, number>();
    supabaseClient.from.and.callFake((table: string) => {
      const nextCallIndex = (tableCalls.get(table) ?? 0) + 1;
      tableCalls.set(table, nextCallIndex);
      return createTableHarness(table, factory(table, nextCallIndex));
    });
  }

  beforeEach(() => {
    supabaseClient = {
      from: jasmine.createSpy('from'),
    };

    TestBed.configureTestingModule({
      providers: [
        ReviewerModerationService,
        {
          provide: SupabaseService,
          useValue: {
            supabaseClient,
          },
        },
      ],
    });

    localStorage.clear();
    localStorage.setItem(IntakeService.DEMO_REPORT_STORAGE_KEY, JSON.stringify([reportRecord]));
    localStorage.setItem(IntakeService.DEMO_COMPANION_STORAGE_KEY, JSON.stringify([companionRecord]));
    service = TestBed.inject(ReviewerModerationService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('loads reviewer queue and detail from the live Supabase path with completed dependency phases and no silent fallback', async () => {
    configureSupabaseResponses((table) => ({
      intake_reports: { data: [reportRecord] },
      intake_report_companions: { data: [companionRecord] },
      reviewer_moderation_records: { data: [moderationRecord] },
      publication_candidates: { data: [publicationCandidate] },
    }[table] ?? { data: [], error: null }));

    const queue = await service.loadQueue();
    const caseView = await service.loadCase(reportRecord.case_token);

    expect(queue).toEqual([
      jasmine.objectContaining({
        reportId: reportRecord.id,
        caseToken: reportRecord.case_token,
        status: 'under-review',
        publicationReady: true,
      }),
    ]);

    expect(caseView.companions?.confidentialContact).toEqual(companionRecord.confidential_contact);
    expect(caseView.publicationCandidate?.actorDisplayName).toBe('Patrulla MX-41');
    expect(service.telemetry()).toEqual(jasmine.objectContaining({
      queuePhase: 'success',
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
      selectedCaseToken: reportRecord.case_token,
      currentStatus: 'under-review',
      publicationReady: true,
      lastAction: 'load-case',
    }));

    expect(localStorage.getItem(ReviewerModerationService.DEMO_MODERATION_STORAGE_KEY)).toBeNull();
  });

  it('fails explicitly when live reviewer config is missing instead of serving demo/local reviewer data', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        ReviewerModerationService,
        {
          provide: SupabaseService,
          useValue: {
            supabaseClient: null,
          },
        },
      ],
    });

    localStorage.clear();
    localStorage.setItem(IntakeService.DEMO_REPORT_STORAGE_KEY, JSON.stringify([reportRecord]));
    localStorage.setItem(IntakeService.DEMO_COMPANION_STORAGE_KEY, JSON.stringify([companionRecord]));
    service = TestBed.inject(ReviewerModerationService);

    await expectAsync(service.loadQueue()).toBeRejected();

    expect(service.queue()).toEqual([]);
    expect(service.telemetry()).toEqual(jasmine.objectContaining({
      queuePhase: 'error',
      liveReadStatus: 'blocked',
      source: 'supabase',
      fallbackDisabled: true,
      completedPhases: [],
      blockingPhase: 'supabase-readiness',
      publicationReady: false,
      lastAction: 'load-queue',
      operatorDiagnosticMetadata: jasmine.objectContaining({
        redactedCause: 'Reviewer live-read was blocked before dependency attribution completed.',
      }),
    }));
    expect(service.telemetry().message).toContain('requiere Supabase');
    expect(service.telemetry().operatorDiagnostic).toContain('Demo/local fallback disabled');
  });

  it('attributes blocked reviewer reads to the failing live dependency phase with structural diagnostics', async () => {
    configureSupabaseResponses((table) => ({
      intake_reports: { data: [reportRecord] },
      intake_report_companions: { data: [companionRecord] },
      reviewer_moderation_records: { error: { message: 'violates row-level security policy' } },
      publication_candidates: { data: [publicationCandidate] },
    }[table] ?? { data: [], error: null }));

    await expectAsync(service.loadCase(reportRecord.case_token)).toBeRejected();

    expect(service.selectedCase()).toBeNull();
    expect(service.telemetry()).toEqual(jasmine.objectContaining({
      detailPhase: 'error',
      liveReadStatus: 'blocked',
      source: 'supabase',
      fallbackDisabled: true,
      completedPhases: ['supabase-readiness', 'intake-reports-read', 'intake-report-companions-read'],
      blockingPhase: 'reviewer-moderation-records-read',
      selectedCaseToken: reportRecord.case_token,
      publicationReady: false,
      lastAction: 'load-case',
      operatorDiagnosticMetadata: jasmine.objectContaining({
        dependency: 'reviewer_moderation_records',
        redactedCause: 'Dependency reviewer_moderation_records blocked reviewer live-read.',
      }),
    }));
    expect(service.telemetry().message).toContain('dependencia de lectura quedó bloqueada');
    expect(service.telemetry().operatorDiagnostic).toContain('reviewer_moderation_records');
    expect(service.telemetry().operatorDiagnostic).not.toContain('+52 55');
    expect(service.telemetry().operatorDiagnostic).not.toContain('maria@example.test');
    expect(service.telemetry().operatorDiagnostic).not.toContain('Calle Magnolia 45');
  });

  it('blocks public-facing moderation statuses until a publication candidate exists', async () => {
    const initialModerationRow = {
      ...moderationRecord,
      publication_candidate_id: null,
      status: 'under-review' as const,
    };

    configureSupabaseResponses((table, callIndex) => {
      if (table === 'intake_reports') {
        return { data: [reportRecord] };
      }

      if (table === 'intake_report_companions') {
        return { data: [companionRecord] };
      }

      if (table === 'reviewer_moderation_records') {
        return { data: [initialModerationRow] };
      }

      if (table === 'publication_candidates') {
        return { data: [] };
      }

      return { data: [], error: null };
    });

    await service.loadCase(reportRecord.case_token);

    await expectAsync(
      service.updateModerationStatus(reportRecord.case_token, 'ready-for-publication', {
        reviewerNotes: 'Lista para publicación.',
      })
    ).toBeRejectedWithError(
      `Reviewer cannot set case ${reportRecord.case_token} to ready-for-publication without a publication candidate.`
    );

    expect(service.telemetry()).toEqual(jasmine.objectContaining({
      liveWriteStatus: 'blocked',
      writeSource: 'supabase',
      fallbackDisabled: true,
      completedWritePhases: ['supabase-readiness'],
      blockingPhase: 'reviewer-moderation-records-write',
      currentStatus: 'under-review',
      publicationReady: false,
      lastAction: 'update-status',
      operatorDiagnosticMetadata: jasmine.objectContaining({
        dependency: 'publication_candidates',
        redactedCause: 'A publication candidate must exist before a case can be marked ready-for-publication or published.',
        status: 'blocked',
        action: 'update-status',
        selectedCaseToken: reportRecord.case_token,
      }),
    }));
    expect(service.telemetry().message).toContain('No pudimos guardar el estado de moderación');
    expect(service.telemetry().operatorDiagnostic).toContain('publication candidate');
    expect(service.selectedCase()?.moderation.status).toBe('under-review');
  });

  it('persists moderation status through the live Supabase write path and proves the saved state through reload-driven readback', async () => {
    const updatedModerationRecord = {
      ...moderationRecord,
      status: 'ready-for-publication' as const,
      reviewer_notes: 'Lista para publicación.',
      last_action_at: '2026-03-18T11:00:00.000Z',
      updated_at: '2026-03-18T11:00:00.000Z',
    };

    configureSupabaseResponses((table, callIndex) => {
      if (table === 'intake_reports') {
        return { data: [reportRecord] };
      }

      if (table === 'intake_report_companions') {
        return { data: [companionRecord] };
      }

      if (table === 'reviewer_moderation_records') {
        if (callIndex === 1 || callIndex === 2) {
          return { data: [moderationRecord] };
        }

        if (callIndex === 3) {
          return { data: updatedModerationRecord };
        }

        return { data: [updatedModerationRecord] };
      }

      if (table === 'publication_candidates') {
        return { data: [publicationCandidate] };
      }

      return { data: [], error: null };
    });

    await service.loadCase(reportRecord.case_token);
    const persisted = await service.updateModerationStatus(reportRecord.case_token, 'ready-for-publication', {
      reviewerNotes: 'Lista para publicación.',
    });

    expect(persisted.status).toBe('ready-for-publication');
    expect(service.selectedCase()?.moderation.status).toBe('ready-for-publication');
    expect(service.queue()[0]?.status).toBe('ready-for-publication');
    expect(service.telemetry()).toEqual(jasmine.objectContaining({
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
      currentStatus: 'ready-for-publication',
      publicationReady: true,
      lastAction: 'update-status',
      operatorDiagnosticMetadata: jasmine.objectContaining({
        status: 'success',
        action: 'update-status',
        selectedCaseToken: reportRecord.case_token,
      }),
    }));
    expect(service.telemetry().operatorDiagnostic).toContain('reviewer-moderation-records-write');
  });

  it('persists publication candidate data through the live Supabase path and preserves reload-visible row shape', async () => {
    const initialModerationRow = {
      ...moderationRecord,
      publication_candidate_id: null,
      status: 'under-review' as const,
    };
    const persistedPublication = {
      ...publicationCandidate,
      actor_display_name: 'Comandancia Norte',
      actor_role: 'Jefatura policial',
      incident_summary: 'Patrón documentado de revisiones arbitrarias.',
      city_region: 'Monterrey, Nuevo León',
      tags: ['revisión arbitraria', 'jefatura'],
      source_report_ids: [reportRecord.id],
      source_case_tokens: [reportRecord.case_token],
      review_status: 'ready-for-publication' as const,
      updated_at: '2026-03-18T12:00:00.000Z',
    };
    const linkedModeration = {
      ...initialModerationRow,
      status: 'ready-for-publication' as const,
      publication_candidate_id: persistedPublication.id,
      updated_at: '2026-03-18T12:00:00.000Z',
      last_action_at: '2026-03-18T12:00:00.000Z',
    };

    configureSupabaseResponses((table, callIndex) => {
      if (table === 'intake_reports') {
        return { data: [reportRecord] };
      }

      if (table === 'intake_report_companions') {
        return { data: [companionRecord] };
      }

      if (table === 'reviewer_moderation_records') {
        if (callIndex <= 2) {
          return { data: [initialModerationRow] };
        }

        if (callIndex === 3) {
          return { data: linkedModeration };
        }

        return { data: [linkedModeration] };
      }

      if (table === 'publication_candidates') {
        if (callIndex <= 2) {
          return { data: [] };
        }

        if (callIndex === 3) {
          return { data: persistedPublication };
        }

        return { data: [persistedPublication] };
      }

      return { data: [], error: null };
    });

    await service.loadCase(reportRecord.case_token);
    const persisted = await service.savePublicationCandidate(reportRecord.case_token, {
      actorDisplayName: 'Comandancia Norte',
      actorRole: 'Jefatura policial',
      incidentSummary: 'Patrón documentado de revisiones arbitrarias.',
      cityRegion: 'Monterrey, Nuevo León',
      tags: ['revisión arbitraria', 'jefatura'],
    });

    expect(persisted).toEqual(jasmine.objectContaining({
      actorDisplayName: 'Comandancia Norte',
      actorRole: 'Jefatura policial',
      incidentSummary: 'Patrón documentado de revisiones arbitrarias.',
      cityRegion: 'Monterrey, Nuevo León',
      sourceReportIds: [reportRecord.id],
      sourceCaseTokens: [reportRecord.case_token],
      reviewStatus: 'ready-for-publication',
    }));
    expect(service.selectedCase()?.publicationCandidate).toEqual(jasmine.objectContaining({
      actorDisplayName: 'Comandancia Norte',
      sourceReportIds: [reportRecord.id],
      sourceCaseTokens: [reportRecord.case_token],
      reviewStatus: 'ready-for-publication',
    }));
    expect(service.selectedCase()?.moderation.publicationCandidateId).toBe(persisted.id);
    expect(service.queue()[0]?.publicationReady).toBeTrue();
    expect(service.telemetry()).toEqual(jasmine.objectContaining({
      liveWriteStatus: 'success',
      writeSource: 'supabase',
      completedWritePhases: [
        'supabase-readiness',
        'publication-candidates-write',
        'publication-candidates-readback',
        'reviewer-moderation-records-write',
        'reviewer-moderation-records-readback',
        'post-write-case-readback',
        'post-write-queue-readback',
      ],
      currentStatus: 'ready-for-publication',
      publicationReady: true,
      lastAction: 'save-publication-candidate',
    }));
  });

  it('blocks live writes when Supabase is unavailable instead of silently persisting moderation locally', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        ReviewerModerationService,
        {
          provide: SupabaseService,
          useValue: {
            supabaseClient: null,
          },
        },
      ],
    });

    localStorage.clear();
    localStorage.setItem(IntakeService.DEMO_REPORT_STORAGE_KEY, JSON.stringify([reportRecord]));
    localStorage.setItem(IntakeService.DEMO_COMPANION_STORAGE_KEY, JSON.stringify([companionRecord]));
    service = TestBed.inject(ReviewerModerationService);

    await expectAsync(service.updateModerationStatus(reportRecord.case_token, 'under-review')).toBeRejected();

    expect(localStorage.getItem(ReviewerModerationService.DEMO_MODERATION_STORAGE_KEY)).toBeNull();
    expect(service.telemetry()).toEqual(jasmine.objectContaining({
      detailPhase: 'loading',
      liveWriteStatus: 'saving',
      writeSource: 'supabase',
      fallbackDisabled: true,
      completedWritePhases: [],
      blockingPhase: undefined,
      lastAction: 'update-status',
      operatorDiagnosticMetadata: undefined,
    }));
    expect(service.telemetry().message).toBeUndefined();
    expect(service.telemetry().operatorDiagnostic).toBeUndefined();
  });

  it('surfaces partial persistence when publication candidate write succeeds but moderation linkage fails afterwards', async () => {
    const initialModerationRow = {
      ...moderationRecord,
      publication_candidate_id: null,
      status: 'under-review' as const,
    };
    const persistedPublication = {
      ...publicationCandidate,
      publication_candidate_id: undefined,
      updated_at: '2026-03-18T12:30:00.000Z',
    };

    configureSupabaseResponses((table, callIndex) => {
      if (table === 'intake_reports') {
        return { data: [reportRecord] };
      }

      if (table === 'intake_report_companions') {
        return { data: [companionRecord] };
      }

      if (table === 'reviewer_moderation_records') {
        if (callIndex <= 2) {
          return { data: [initialModerationRow] };
        }

        if (callIndex === 3) {
          return { data: initialModerationRow };
        }

        return { error: { message: 'duplicate key value violates unique constraint' } };
      }

      if (table === 'publication_candidates') {
        if (callIndex <= 2) {
          return { data: [] };
        }

        return { data: persistedPublication };
      }

      return { data: [], error: null };
    });

    await service.loadCase(reportRecord.case_token);
    await expectAsync(service.savePublicationCandidate(reportRecord.case_token, {
      actorDisplayName: 'Patrulla MX-41',
      incidentSummary: 'Resumen público listo.',
      tags: ['policía'],
    })).toBeRejected();

    expect(service.telemetry()).toEqual(jasmine.objectContaining({
      detailPhase: 'error',
      liveWriteStatus: 'partial',
      writeSource: 'supabase',
      fallbackDisabled: true,
      completedWritePhases: [
        'supabase-readiness',
        'publication-candidates-write',
        'publication-candidates-readback',
        'reviewer-moderation-records-write',
        'reviewer-moderation-records-readback',
      ],
      blockingPhase: 'post-write-case-readback',
      lastAction: 'save-publication-candidate',
      operatorDiagnosticMetadata: jasmine.objectContaining({
        status: 'partial',
        action: 'save-publication-candidate',
        failedPhase: 'post-write-case-readback',
        dependency: 'reviewer-live-read',
      }),
    }));
    expect(service.telemetry().message).toContain('avanzó parcialmente');
    expect(service.telemetry().operatorDiagnostic).toContain('partially succeeded');
    expect(service.telemetry().operatorDiagnostic).not.toContain('+52 55');
    expect(service.telemetry().operatorDiagnostic).not.toContain('maria@example.test');
  });
});
