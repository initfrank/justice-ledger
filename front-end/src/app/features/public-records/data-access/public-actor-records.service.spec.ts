import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { SupabaseService } from '../../../core/services/supabase.service';
import { PublicActorRecordsService } from './public-actor-records.service';

interface SupabaseQueryResult<T> {
  data: T | null;
  error: { message: string } | null;
}

describe('PublicActorRecordsService', () => {
  let service: PublicActorRecordsService;
  let supabaseClient: {
    from: jasmine.Spy;
  };
  let publicationQuery: {
    select: jasmine.Spy;
    order: jasmine.Spy;
  };

  const originalUrl = environment.SUPABASE.SUPABASE_URL;
  const originalKey = environment.SUPABASE.SUPABASE_KEY;

  const publicationCandidates = [
    {
      id: 'publication-report-1',
      report_id: 'report-1',
      case_token: 'JL-1111-AAAA-BBBB-0001',
      actor_display_name: 'Agente José Núñez',
      actor_role: 'Policía municipal',
      incident_summary: 'Uso excesivo de fuerza durante una detención en vía pública.',
      city_region: 'San Pedro',
      tags: ['fuerza excesiva', 'detención'],
      source_report_ids: ['report-1'],
      source_case_tokens: ['JL-1111-AAAA-BBBB-0001'],
      review_status: 'published' as const,
      created_at: '2026-03-16T10:00:00.000Z',
      updated_at: '2026-03-18T08:00:00.000Z',
      phone: '+52 55 0000 1111',
      address: 'Calle Secreta 12',
      family_details: 'Su hermana estuvo presente.',
      contact: { email: 'reportante@example.test' },
      evidence: [{ kind: 'photo' }],
      raw_narrative: 'Narrativa completa y confidencial.',
    },
    {
      id: 'publication-report-2',
      report_id: 'report-2',
      case_token: 'JL-1111-AAAA-BBBB-0002',
      actor_display_name: '  agente jose nunez ',
      actor_role: 'POLICÍA MUNICIPAL',
      incident_summary: 'Amenazas durante revisión en la colonia centro.',
      city_region: 'San Pedro',
      tags: ['amenazas', 'hostigamiento', 'amenazas'],
      source_report_ids: ['report-2'],
      source_case_tokens: ['JL-1111-AAAA-BBBB-0002'],
      review_status: 'ready-for-publication' as const,
      created_at: '2026-03-15T09:00:00.000Z',
      updated_at: '2026-03-17T07:00:00.000Z',
      reporter_clues: ['vive cerca del mercado'],
      witness_identity: 'Testigo reservada',
    },
    {
      id: 'publication-report-3',
      report_id: 'report-3',
      case_token: 'JL-1111-AAAA-BBBB-0003',
      actor_display_name: 'Oficial Laura Pérez',
      actor_role: 'Guardia estatal',
      incident_summary: 'Inspección sin orden durante operativo nocturno.',
      city_region: 'Monterrey',
      tags: ['cateo', 'operativo'],
      source_report_ids: ['report-3'],
      source_case_tokens: ['JL-1111-AAAA-BBBB-0003'],
      review_status: 'withheld' as const,
      created_at: '2026-03-14T09:00:00.000Z',
      updated_at: '2026-03-19T07:00:00.000Z',
      confidential_contact: { phone: '+52 81 9999 0000' },
    },
  ];

  function configureService(publicationResult: SupabaseQueryResult<unknown[]>, clientOverride?: unknown) {
    publicationQuery = {
      select: jasmine.createSpy('select').and.returnValue(undefined),
      order: jasmine.createSpy('order').and.returnValue(Promise.resolve(publicationResult)),
    };
    publicationQuery.select.and.returnValue(publicationQuery);

    supabaseClient = {
      from: jasmine.createSpy('from').and.callFake((table: string) => {
        expect(table).toBe('publication_candidates');
        return publicationQuery;
      }),
    };

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        PublicActorRecordsService,
        {
          provide: SupabaseService,
          useValue: {
            supabaseClient: clientOverride === undefined ? supabaseClient : clientOverride,
          },
        },
      ],
    });

    service = TestBed.inject(PublicActorRecordsService);
  }

  beforeEach(() => {
    environment.SUPABASE.SUPABASE_URL = 'https://justice-ledger.test.supabase.co';
    environment.SUPABASE.SUPABASE_KEY = 'public-anon-test-key';
    configureService({ data: publicationCandidates, error: null });
  });

  afterEach(() => {
    environment.SUPABASE.SUPABASE_URL = originalUrl;
    environment.SUPABASE.SUPABASE_KEY = originalKey;
    TestBed.resetTestingModule();
  });

  it('reads publication_candidates from the live Supabase path, groups visible actor rows, and reports success telemetry', async () => {
    const records = await service.loadRecords();

    expect(supabaseClient.from).toHaveBeenCalledWith('publication_candidates');
    expect(publicationQuery.select).toHaveBeenCalledWith('*');
    expect(publicationQuery.order).toHaveBeenCalledWith('updated_at', { ascending: false });
    expect(records.length).toBe(1, 'only published and ready-for-publication candidates should be public');
    expect(records[0]).toEqual({
      slug: 'agente-jose-nunez-policia-municipal-san-pedro',
      actorDisplayName: 'Agente José Núñez',
      actorRole: 'Policía municipal',
      cityRegion: 'San Pedro',
      accusationCount: 2,
      statuses: [
        {
          value: 'published',
          label: 'Publicado',
          description: 'El caso ya se reflejó en un actor público derivado.',
        },
        {
          value: 'ready-for-publication',
          label: 'Listo para publicación',
          description: 'Existe una síntesis pública acotada y aprobada para el siguiente paso.',
        },
      ],
      latestAccusationAt: '2026-03-18T08:00:00.000Z',
      accusationRollup: [
        {
          id: 'publication-report-1-rollup',
          candidateId: 'publication-report-1',
          reportId: 'report-1',
          caseToken: 'JL-1111-AAAA-BBBB-0001',
          actorRole: 'Policía municipal',
          incidentSummary: 'Uso excesivo de fuerza durante una detención en vía pública.',
          cityRegion: 'San Pedro',
          tags: ['fuerza excesiva', 'detención'],
          status: {
            value: 'published',
            label: 'Publicado',
            description: 'El caso ya se reflejó en un actor público derivado.',
          },
          createdAt: '2026-03-16T10:00:00.000Z',
          updatedAt: '2026-03-18T08:00:00.000Z',
        },
        {
          id: 'publication-report-2-rollup',
          candidateId: 'publication-report-2',
          reportId: 'report-2',
          caseToken: 'JL-1111-AAAA-BBBB-0002',
          actorRole: 'POLICÍA MUNICIPAL',
          incidentSummary: 'Amenazas durante revisión en la colonia centro.',
          cityRegion: 'San Pedro',
          tags: ['amenazas', 'hostigamiento'],
          status: {
            value: 'ready-for-publication',
            label: 'Listo para publicación',
            description: 'Existe una síntesis pública acotada y aprobada para el siguiente paso.',
          },
          createdAt: '2026-03-15T09:00:00.000Z',
          updatedAt: '2026-03-17T07:00:00.000Z',
        },
      ],
      sourceCaseTokens: ['JL-1111-AAAA-BBBB-0001', 'JL-1111-AAAA-BBBB-0002'],
    });

    expect(service.snapshot()).toEqual({
      records,
      totalRecords: 1,
      totalAccusations: 2,
    });
    expect(service.telemetry()).toEqual({
      phase: 'success',
      liveReadStatus: 'success',
      source: 'supabase',
      fallbackDisabled: true,
      completedPhases: ['supabase-readiness', 'publication-candidates-read'],
      blockingPhase: undefined,
      visibleCandidateCount: 2,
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
  });

  it('keeps banned details out of the public model and any serialized payload fixture', async () => {
    const [record] = await service.loadRecords();
    const serialized = JSON.stringify(record);
    const publicObject = record as unknown as Record<string, unknown>;
    const rollupObject = record.accusationRollup[0] as unknown as Record<string, unknown>;

    expect(publicObject['phone']).toBeUndefined();
    expect(publicObject['address']).toBeUndefined();
    expect(publicObject['family_details']).toBeUndefined();
    expect(publicObject['contact']).toBeUndefined();
    expect(publicObject['confidential_contact']).toBeUndefined();
    expect(publicObject['evidence']).toBeUndefined();
    expect(publicObject['raw_narrative']).toBeUndefined();
    expect(publicObject['reporter_clues']).toBeUndefined();
    expect(publicObject['witness_identity']).toBeUndefined();

    expect(rollupObject['phone']).toBeUndefined();
    expect(rollupObject['address']).toBeUndefined();
    expect(rollupObject['family_details']).toBeUndefined();
    expect(rollupObject['contact']).toBeUndefined();
    expect(rollupObject['confidential_contact']).toBeUndefined();
    expect(rollupObject['evidence']).toBeUndefined();
    expect(rollupObject['raw_narrative']).toBeUndefined();
    expect(rollupObject['reporter_clues']).toBeUndefined();
    expect(rollupObject['witness_identity']).toBeUndefined();

    expect(serialized).not.toContain('+52 55 0000 1111');
    expect(serialized).not.toContain('Calle Secreta 12');
    expect(serialized).not.toContain('familia');
    expect(serialized).not.toContain('reportante@example.test');
    expect(serialized).not.toContain('confidencial');
    expect(serialized).not.toContain('Testigo reservada');
    expect(serialized).not.toContain('vive cerca del mercado');
  });

  it('loads an existing actor record by stable slug after grouping and records the selected slug in telemetry', async () => {
    await service.loadRecords();

    await expectAsync(
      service.loadRecordBySlug('agente-jose-nunez-policia-municipal-san-pedro')
    ).toBeResolvedTo(jasmine.objectContaining({
      actorDisplayName: 'Agente José Núñez',
      accusationCount: 2,
    }));

    expect(service.telemetry().selectedSlug).toBe('agente-jose-nunez-policia-municipal-san-pedro');

    await expectAsync(
      service.loadRecordBySlug('oficial-laura-perez-guardia-estatal-monterrey')
    ).toBeRejectedWithError('No public actor record found for slug oficial-laura-perez-guardia-estatal-monterrey.');
  });

  it('blocks live reads when Supabase config is missing and does not silently fall back to demo/local storage', async () => {
    environment.SUPABASE.SUPABASE_URL = 'YOUR-SUPABASE-URL';
    environment.SUPABASE.SUPABASE_KEY = 'YOUR-SUPABASE-KEY';
    configureService({ data: publicationCandidates, error: null });

    await expectAsync(service.loadRecords()).toBeRejectedWithError('missing-config');

    expect(service.records()).toEqual([]);
    expect(supabaseClient.from).not.toHaveBeenCalled();
    expect(service.telemetry()).toEqual({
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
        selectedSlug: undefined,
      },
    });
  });

  it('blocks live reads when the Supabase client is unavailable and does not silently fall back to demo/local storage', async () => {
    configureService({ data: publicationCandidates, error: null }, null);

    await expectAsync(service.loadRecords()).toBeRejectedWithError('missing-client');

    expect(service.records()).toEqual([]);
    expect(service.telemetry().fallbackDisabled).toBeTrue();
    expect(service.telemetry().blockingPhase).toBe('supabase-readiness');
    expect(service.telemetry().operatorDiagnostic).toContain('Demo/local fallback disabled');
    expect(service.telemetry().message).toContain('no usa datos demo/local');
  });

  it('blocks live reads when publication_candidates cannot be read and exposes redacted failure telemetry', async () => {
    configureService({
      data: null,
      error: { message: 'violates row-level security policy for table publication_candidates using token maria@example.test' },
    });

    await expectAsync(service.loadRecords()).toBeRejectedWithError(
      'violates row-level security policy for table publication_candidates using token maria@example.test'
    );

    expect(service.records()).toEqual([]);
    expect(service.telemetry()).toEqual({
      phase: 'error',
      liveReadStatus: 'blocked',
      source: 'supabase',
      fallbackDisabled: true,
      completedPhases: ['supabase-readiness'],
      blockingPhase: 'publication-candidates-read',
      visibleCandidateCount: 0,
      actorCount: 0,
      selectedSlug: undefined,
      message: 'No pudimos cargar los actores públicos porque una dependencia de lectura en vivo quedó bloqueada.',
      operatorDiagnostic: 'Public live-read blocked at publication-candidates-read (publication_candidates). Completed phases: supabase-readiness. Demo/local fallback disabled. Root cause: violates row-level security policy for table publication_candidates using token maria@example.test',
      operatorDiagnosticMetadata: {
        dependency: 'publication_candidates',
        reason: 'violates row-level security policy for table publication_candidates using token maria@example.test',
        redactedCause: 'Dependency publication_candidates blocked public live-read.',
        status: 'blocked',
        action: 'load-records',
        failedPhase: 'publication-candidates-read',
        selectedSlug: undefined,
      },
    });
    expect(service.telemetry().operatorDiagnostic).toContain('publication_candidates');
    expect(service.telemetry().operatorDiagnostic).not.toContain('+52 55');
    expect(service.telemetry().operatorDiagnostic).not.toContain('Calle Secreta 12');
  });
});
