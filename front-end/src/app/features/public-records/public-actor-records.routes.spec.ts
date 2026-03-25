import { LOCALE_ID, signal } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { AuthService } from '../../core/auth/data-access/auth.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { PublicActorRecordsService } from './data-access/public-actor-records.service';
import { PublicActorRecordDetail, PublicActorRecordsTelemetry } from './models/public-actor-record.model';

registerLocaleData(localeEs);

describe('public-actor-records-routes', () => {
  let authService: jasmine.SpyObj<AuthService>;
  let publicActorRecordsService: jasmine.SpyObj<PublicActorRecordsService> & {
    telemetry: ReturnType<typeof signal<PublicActorRecordsTelemetry>>;
    records: ReturnType<typeof signal<PublicActorRecordDetail[]>>;
    snapshot: ReturnType<typeof signal<{ records: PublicActorRecordDetail[]; totalRecords: number; totalAccusations: number }>>;
  };

  const baseTelemetry = (): PublicActorRecordsTelemetry => ({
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
  });

  const publicRecordsFixture: PublicActorRecordDetail[] = [
    {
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
      sourceCaseTokens: ['JL-1111-AAAA-BBBB-0001', 'JL-1111-AAAA-BBBB-0002'],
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
          caseToken: 'JL-1111-AAAA-BBBB-0002',
          actorRole: 'Policía municipal',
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
    },
    {
      slug: 'oficial-elena-rios-guardia-estatal-monterrey',
      actorDisplayName: 'Oficial Elena Ríos',
      actorRole: 'Guardia estatal',
      cityRegion: 'Monterrey',
      accusationCount: 1,
      statuses: [
        {
          value: 'ready-for-publication',
          label: 'Listo para publicación',
          description: 'Existe una síntesis pública acotada y aprobada para el siguiente paso.',
        },
      ],
      latestAccusationAt: '2026-03-16T11:00:00.000Z',
      sourceCaseTokens: ['JL-3333-CCCC-DDDD-0001'],
      accusationRollup: [
        {
          id: 'publication-report-3-rollup',
          candidateId: 'publication-report-3',
          reportId: 'report-3',
          caseToken: 'JL-3333-CCCC-DDDD-0001',
          actorRole: 'Guardia estatal',
          incidentSummary: 'Retención arbitraria durante revisión carretera.',
          cityRegion: 'Monterrey',
          tags: ['retención', 'carretera'],
          status: {
            value: 'ready-for-publication',
            label: 'Listo para publicación',
            description: 'Existe una síntesis pública acotada y aprobada para el siguiente paso.',
          },
          createdAt: '2026-03-15T11:00:00.000Z',
          updatedAt: '2026-03-16T11:00:00.000Z',
        },
      ],
    },
  ];

  beforeEach(async () => {
    authService = jasmine.createSpyObj<AuthService>('AuthService', ['session']);
    publicActorRecordsService = Object.assign(
      jasmine.createSpyObj<PublicActorRecordsService>('PublicActorRecordsService', ['loadRecords', 'loadRecordBySlug']),
      {
        telemetry: signal(baseTelemetry()),
        records: signal<PublicActorRecordDetail[]>([]),
        snapshot: signal({
          records: [] as PublicActorRecordDetail[],
          totalRecords: 0,
          totalAccusations: 0,
        }),
      },
    );

    authService.session.and.resolveTo({
      data: { session: null },
      error: null,
    });

    publicActorRecordsService.loadRecords.and.callFake(async () => {
      publicActorRecordsService.records.set(publicRecordsFixture);
      publicActorRecordsService.snapshot.set({
        records: publicRecordsFixture,
        totalRecords: 2,
        totalAccusations: 3,
      });
      publicActorRecordsService.telemetry.set({
        phase: 'success',
        liveReadStatus: 'success',
        source: 'supabase',
        fallbackDisabled: true,
        completedPhases: ['supabase-readiness', 'publication-candidates-read'],
        blockingPhase: undefined,
        visibleCandidateCount: 3,
        actorCount: 2,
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
      const existing = publicRecordsFixture.find((record) => record.slug === slug);

      publicActorRecordsService.telemetry.set({
        phase: 'success',
        liveReadStatus: 'success',
        source: 'supabase',
        fallbackDisabled: true,
        completedPhases: ['supabase-readiness', 'publication-candidates-read'],
        blockingPhase: undefined,
        visibleCandidateCount: 3,
        actorCount: 2,
        selectedSlug: slug,
        message: existing ? undefined : 'No existe una ficha pública visible para el slug solicitado.',
        operatorDiagnostic: existing
          ? 'Public live-read completed from Supabase publication_candidates.'
          : `Public live-read completed from Supabase publication_candidates but no actor matched slug ${slug}.`,
        operatorDiagnosticMetadata: {
          dependency: 'publication_candidates',
          reason: existing ? 'live-read-succeeded' : 'slug-not-found',
          redactedCause: existing
            ? 'Public records were derived from publication_candidates through the live Supabase path.'
            : 'Live Supabase read completed, but the requested public slug has no visible publication_candidates match.',
          status: existing ? 'success' : 'blocked',
          action: 'load-record-by-slug',
          selectedSlug: slug,
        },
      });

      if (!existing) {
        throw new Error(`No public actor record found for slug ${slug}.`);
      }

      return existing;
    });

    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: LOCALE_ID, useValue: 'es' },
        { provide: AuthService, useValue: authService },
        { provide: PublicActorRecordsService, useValue: publicActorRecordsService },
        { provide: SupabaseService, useValue: { supabaseClient: null } },
      ],
    }).compileComponents();
  });

  it('allows anonymous visitors to open /actores with Spanish-first public rendering and live Supabase telemetry', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/actores');
    harness.detectChanges();

    const routeText = harness.routeNativeElement?.textContent ?? '';
    const observabilityText = harness.routeNativeElement?.querySelector('[data-testid="public-actor-list-observability"]')?.textContent ?? '';

    expect(TestBed.inject(LOCALE_ID)).toBe('es');
    expect(TestBed.inject(Router).url).toBe('/actores');
    expect(authService.session).not.toHaveBeenCalled();
    expect(publicActorRecordsService.loadRecords).toHaveBeenCalled();
    expect(routeText).toContain('Actores señalados en expedientes públicos acotados');
    expect(routeText).toContain('Agente José Núñez');
    expect(routeText).toContain('Oficial Elena Ríos');
    expect(routeText).toContain('San Pedro');
    expect(routeText).toContain('Monterrey');
    expect(routeText).toContain('Publicado');
    expect(routeText).toContain('Listo para publicación');
    expect(routeText).toContain('3 síntesis públicas en circulación');
    expect(observabilityText).toContain('Lectura pública en vivo confirmada');
    expect(observabilityText).toContain('Fuente: supabase');
    expect(observabilityText).toContain('success');
    expect(observabilityText).toContain('Deshabilitado para la ruta pública principal');
    expect(observabilityText).toContain('supabase-readiness → publication-candidates-read');
    expect(observabilityText).toContain('Public records were derived from publication_candidates through the live Supabase path.');
    expect(routeText).not.toContain('almacenamiento de demostración');
    expect(routeText).not.toContain('Abrir caso');
    expect(routeText).not.toContain('Acceso revisor');
    expect(routeText).not.toContain('Sign in');
  });

  it('renders blocked no-fallback telemetry on /actores when the live public read is unavailable', async () => {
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

    await harness.navigateByUrl('/actores');
    harness.detectChanges();

    const routeText = harness.routeNativeElement?.textContent ?? '';
    const observabilityText = harness.routeNativeElement?.querySelector('[data-testid="public-actor-list-observability"]')?.textContent ?? '';

    expect(TestBed.inject(Router).url).toBe('/actores');
    expect(routeText).toContain('No pudimos abrir el registro público');
    expect(routeText).toContain('missing-config');
    expect(routeText).toContain('sin fallback demo/local');
    expect(observabilityText).toContain('Lectura pública en vivo bloqueada');
    expect(observabilityText).toContain('blocked');
    expect(observabilityText).toContain('supabase-readiness');
    expect(observabilityText).toContain('Public live-read was blocked before dependency attribution completed.');
    expect(harness.routeNativeElement?.querySelector('[data-testid="public-actor-list-live-read-failure"]')?.textContent).toContain('no mostró un reemplazo demo/local');
  });

  it('allows anonymous visitors to open /actores/:slug and see bounded rollups with live-read telemetry', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/actores/agente-jose-nunez-policia-municipal-san-pedro');
    harness.detectChanges();

    const routeText = harness.routeNativeElement?.textContent ?? '';
    const observabilityText = harness.routeNativeElement?.querySelector('[data-testid="public-actor-detail-observability"]')?.textContent ?? '';

    expect(TestBed.inject(Router).url).toBe('/actores/agente-jose-nunez-policia-municipal-san-pedro');
    expect(authService.session).not.toHaveBeenCalled();
    expect(publicActorRecordsService.loadRecordBySlug).toHaveBeenCalledWith('agente-jose-nunez-policia-municipal-san-pedro');
    expect(routeText).toContain('Ficha pública acotada');
    expect(routeText).toContain('Agente José Núñez');
    expect(routeText).toContain('Policía municipal');
    expect(routeText).toContain('Señalamientos públicos vinculados');
    expect(routeText).toContain('Uso excesivo de fuerza durante una detención en vía pública.');
    expect(routeText).toContain('Amenazas durante revisión en la colonia centro.');
    expect(routeText).toContain('JL-1111-AAAA-BBBB-0001');
    expect(routeText).toContain('JL-1111-AAAA-BBBB-0002');
    expect(routeText).toContain('Publicado');
    expect(routeText).toContain('Listo para publicación');
    expect(observabilityText).toContain('Ficha pública leída en vivo');
    expect(observabilityText).toContain('success');
    expect(observabilityText).toContain('Deshabilitado para la ruta pública principal');
    expect(observabilityText).toContain('agente-jose-nunez-policia-municipal-san-pedro');
    expect(observabilityText).toContain('Public records were derived from publication_candidates through the live Supabase path.');
    expect(routeText).not.toContain('No publicar');
    expect(routeText).not.toContain('Contacto seguro');
    expect(routeText).not.toContain('Evidencia y referencias');
    expect(routeText).not.toContain('dashboard');
    expect(harness.routeNativeElement?.querySelectorAll('[data-testid="public-actor-rollup-entry"]').length).toBe(2);
  });

  it('renders truthful observability when the live read succeeds but the requested slug is not public', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/actores/slug-inexistente');
    harness.detectChanges();

    const routeText = harness.routeNativeElement?.textContent ?? '';
    const observabilityText = harness.routeNativeElement?.querySelector('[data-testid="public-actor-detail-observability"]')?.textContent ?? '';

    expect(TestBed.inject(Router).url).toBe('/actores/slug-inexistente');
    expect(publicActorRecordsService.loadRecordBySlug).toHaveBeenCalledWith('slug-inexistente');
    expect(routeText).toContain('No pudimos abrir esta ficha pública');
    expect(routeText).toContain('No public actor record found for slug slug-inexistente.');
    expect(routeText).toContain('sin fallback demo/local');
    expect(observabilityText).toContain('Lectura en vivo sin coincidencia pública');
    expect(observabilityText).toContain('slug-inexistente');
    expect(observabilityText).toContain('No public actor record found for slug slug-inexistente.');
    expect(observabilityText).toContain('Live Supabase read completed, but the requested public slug has no visible publication_candidates match.');
    expect(harness.routeNativeElement?.querySelector('[data-testid="public-actor-detail-live-read-badge"]')?.textContent).toContain('Lectura en vivo sin coincidencia pública');
  });
});
