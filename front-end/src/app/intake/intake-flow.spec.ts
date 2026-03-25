import { LOCALE_ID, signal } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { AuthService } from '../core/auth/data-access/auth.service';
import { SupabaseService } from '../core/services/supabase.service';
import { IntakeService } from './data-access/intake.service';

registerLocaleData(localeEs);

describe('intake-flow', () => {
  let intakeService: jasmine.SpyObj<IntakeService>;
  let authService: jasmine.SpyObj<AuthService>;
  const expectedDemoStorageShape = IntakeService.DEMO_STORAGE_SHAPE;

  beforeEach(async () => {
    intakeService = jasmine.createSpyObj<IntakeService>('IntakeService', ['submitReport', 'setValidationErrors'], {
      telemetry: signal({
        phase: 'idle',
        validationErrors: [],
        tokenIssued: false,
      }),
    });

    authService = jasmine.createSpyObj<AuthService>('AuthService', ['session'], {
      reviewerAuthDiagnostics: signal({
        readiness: 'missing-config',
        outcome: 'missing-config',
        message: 'La autenticación de revisor está deshabilitada en este entorno hasta configurar Supabase.',
        recoverable: true,
      }),
    });
    authService.session.and.resolveTo({
      data: { session: null },
      error: null,
    });

    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: LOCALE_ID, useValue: 'es' },
        {
          provide: IntakeService,
          useValue: intakeService,
        },
        {
          provide: AuthService,
          useValue: authService,
        },
        {
          provide: SupabaseService,
          useValue: { supabaseClient: null },
        },
      ],
    }).compileComponents();
  });

  it('allows anonymous visitors to open /intake and submit reviewer-only contact plus evidence without breaking the token success state', async () => {
    intakeService.submitReport.and.resolveTo({
      id: 'report-123',
      caseToken: 'JL-ABCD-EFGH-IJKL-MNOP',
      submittedAt: '2026-03-17T16:00:00.000Z',
      storage: 'supabase',
      writeStatus: 'succeeded',
      readbackStatus: 'confirmed',
      completedPhases: ['supabase-readiness', 'report-insert', 'confidential-contact-insert', 'evidence-insert'],
    });

    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/intake');
    harness.detectChanges();

    expect(TestBed.inject(LOCALE_ID)).toBe('es');
    expect(TestBed.inject(IntakeService)).toBe(intakeService);
    expect(IntakeService.DEMO_REPORT_STORAGE_KEY).toBe('justice-ledger.intake-reports');
    expect(IntakeService.DEMO_COMPANION_STORAGE_KEY).toBe('justice-ledger.intake-report-companions');
    expect(expectedDemoStorageShape.reportRecord).toEqual([
      'id',
      'incident_date',
      'incident_location',
      'incident_type',
      'people_involved',
      'contact_preference',
      'narrative',
      'case_token',
      'submitted_at',
      'status',
      'locale',
    ]);
    expect(expectedDemoStorageShape.companionRecord).toEqual([
      'id',
      'report_id',
      'case_token',
      'submitted_at',
      'confidential_contact',
      'evidence',
    ]);
    expect(harness.routeNativeElement?.textContent).toContain('Comparte tu reporte de forma segura y en tus propios términos.');
    expect(harness.routeNativeElement?.textContent).toContain('Contacto confidencial para seguimiento seguro');
    expect(harness.routeNativeElement?.textContent).toContain('Evidencia y referencias para el equipo revisor');

    const typedComponent = component as {
      intakeForm: { patchValue: (value: Record<string, string>) => void };
      addEvidenceLink: () => void;
      addEvidenceNote: () => void;
      evidenceDrafts: () => unknown[];
      submit: () => Promise<void>;
    };

    typedComponent.intakeForm.patchValue({
      incidentDate: '2026-03-16',
      incidentLocation: 'Colonia Centro, cerca del mercado',
      incidentType: 'Acoso o intimidación',
      peopleInvolved: 'Dos agentes y una vecina testigo',
      contactPreference: 'Quiero instrucciones para dar seguimiento con mi token',
      narrative: 'Varias patrullas rodearon la calle, me intimidaron al salir y necesito registrar los hechos con contexto suficiente.',
      confidentialName: 'Mar',
      confidentialPhone: '+52 555 010 0202',
      confidentialEmail: 'mar@seguro.test',
      confidentialSafeContactWindow: 'Después de las 18:00',
      confidentialPreferredChannel: 'Mensaje de Signal o WhatsApp',
      confidentialNotes: 'Escribe primero por mensaje y evita llamadas directas.',
      evidenceLinkUrl: 'https://ejemplo.test/evidencia/video-1',
      evidenceLinkDescription: 'Video captado desde la azotea vecina',
      evidenceNoteDescription: 'Una vecina conserva fotografías y puede compartirlas solo con acompañamiento seguro.',
    });

    typedComponent.addEvidenceLink();
    typedComponent.addEvidenceNote();
    expect(typedComponent.evidenceDrafts().length).toBe(2);

    await typedComponent.submit();
    harness.detectChanges();

    expect(intakeService.submitReport).toHaveBeenCalledWith({
      incidentDate: '2026-03-16',
      incidentLocation: 'Colonia Centro, cerca del mercado',
      incidentType: 'Acoso o intimidación',
      peopleInvolved: 'Dos agentes y una vecina testigo',
      contactPreference: 'Quiero instrucciones para dar seguimiento con mi token',
      narrative: 'Varias patrullas rodearon la calle, me intimidaron al salir y necesito registrar los hechos con contexto suficiente.',
      confidentialContact: {
        name: 'Mar',
        phone: '+52 555 010 0202',
        email: 'mar@seguro.test',
        safeContactWindow: 'Después de las 18:00',
        preferredChannel: 'Mensaje de Signal o WhatsApp',
        notes: 'Escribe primero por mensaje y evita llamadas directas.',
      },
      evidence: [
        jasmine.objectContaining({
          kind: 'link',
          sourceUrl: 'https://ejemplo.test/evidencia/video-1',
          description: 'Video captado desde la azotea vecina',
        }),
        jasmine.objectContaining({
          kind: 'note',
          description: 'Una vecina conserva fotografías y puede compartirlas solo con acompañamiento seguro.',
        }),
      ],
    });

    expect(harness.routeNativeElement?.querySelector('.token-card strong')?.textContent).toContain('JL-ABCD-EFGH-IJKL-MNOP');
    expect(harness.routeNativeElement?.textContent).toContain('Guarda tu token privado en un lugar seguro.');
    expect(harness.routeNativeElement?.textContent).toContain('17 mar 2026');
  });

  it('keeps restricted routes auth-gated for anonymous visitors', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/dashboard');
    harness.detectChanges();

    expect(authService.session).toHaveBeenCalled();
    expect(TestBed.inject(IntakeService)).toBe(intakeService);
    expect(TestBed.inject(LOCALE_ID)).toBe('es');
    expect(TestBed.inject((await import('@angular/router')).Router).url).toBe('/auth/sign-in');
  });
});
