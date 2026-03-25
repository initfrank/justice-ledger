import { TestBed } from '@angular/core/testing';
import { IntakeService } from './intake.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { environment } from '../../../environments/environment';

describe('IntakeService', () => {
  let service: IntakeService;
  let fromSpy: jasmine.Spy;
  let insertSpy: jasmine.Spy;
  let selectSpy: jasmine.Spy;
  let singleSpy: jasmine.Spy;
  let confidentialContactInsertSpy: jasmine.Spy;
  let evidenceInsertSpy: jasmine.Spy;

  const formValue = {
    incidentDate: '2026-03-16',
    incidentLocation: 'Terminal del norte',
    incidentType: 'Detención o amenaza policial',
    peopleInvolved: 'Tres agentes y una familiar',
    contactPreference: 'Quiero instrucciones para dar seguimiento con mi token',
    narrative: 'Me detuvieron sin explicación durante una revisión y necesito dejar constancia para seguimiento.',
    confidentialContact: {
      name: 'Daniela R.',
      phone: '+52 55 0101 0202',
      email: 'daniela@example.test',
      safeContactWindow: 'Después de las 18:00',
      preferredChannel: 'Signal',
      notes: 'No llamar entre semana por la mañana.',
    },
    evidence: [
      {
        clientId: 'evidence-1',
        kind: 'document' as const,
        name: 'Captura del oficio',
        description: 'Foto del documento que mostraron.',
        fileName: 'oficio.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 128000,
      },
      {
        clientId: 'evidence-2',
        kind: 'link' as const,
        name: 'Video del incidente',
        sourceUrl: 'https://example.test/video',
      },
    ],
  };

  beforeEach(() => {
    singleSpy = jasmine.createSpy('single').and.resolveTo({
      data: {
        id: 'report-123',
        case_token: 'JL-ABCD-EFGH-IJKL',
        submitted_at: '2026-03-17T16:00:00.000Z'
      },
      error: null,
    });

    selectSpy = jasmine.createSpy('select').and.returnValue({
      single: singleSpy,
    });

    insertSpy = jasmine.createSpy('insert').and.returnValue({
      select: selectSpy,
    });

    confidentialContactInsertSpy = jasmine.createSpy('confidentialContactInsert').and.resolveTo({
      data: null,
      error: null,
    });

    evidenceInsertSpy = jasmine.createSpy('evidenceInsert').and.resolveTo({
      data: null,
      error: null,
    });

    fromSpy = jasmine.createSpy('from').and.callFake((table: string) => {
      if (table === 'intake_reports') {
        return {
          insert: insertSpy,
        };
      }

      if (table === 'intake_report_confidential_contacts') {
        return {
          insert: confidentialContactInsertSpy,
        };
      }

      if (table === 'intake_report_evidence') {
        return {
          insert: evidenceInsertSpy,
        };
      }

      throw new Error(`Unexpected table ${table}`);
    });

    TestBed.configureTestingModule({
      providers: [
        IntakeService,
        {
          provide: SupabaseService,
          useValue: {
            supabaseClient: {
              from: fromSpy,
            },
          },
        },
      ],
    });

    localStorage.clear();
    service = TestBed.inject(IntakeService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should build a structured payload with separated core and companions plus a private token', () => {
    const payload = service.buildCreatePayload(formValue);

    expect(payload.core.status).toBe('new-intake');
    expect(payload.core.locale).toBe('es');
    expect(payload.core.caseToken).toMatch(/^JL-[A-Z0-9]{4}(?:-[A-Z0-9]{4}){3}$/);
    expect(payload.core.submittedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(payload.core.report).toEqual({
      incidentDate: formValue.incidentDate,
      incidentLocation: formValue.incidentLocation,
      incidentType: formValue.incidentType,
      peopleInvolved: formValue.peopleInvolved,
      contactPreference: formValue.contactPreference,
      narrative: formValue.narrative,
    });
    expect(payload.companions.caseToken).toBe(payload.core.caseToken);
    expect(payload.companions.confidentialContact).toEqual(formValue.confidentialContact);
    expect(payload.companions.evidence).toEqual(formValue.evidence);
    const reportShape = payload.core.report as unknown as Record<string, unknown>;
    expect(reportShape['confidentialContact']).toBeUndefined();
    expect(reportShape['evidence']).toBeUndefined();
  });

  it('fails visibly when live Supabase is not configured instead of silently falling back to demo storage', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        IntakeService,
        {
          provide: SupabaseService,
          useValue: {
            supabaseClient: null,
          },
        },
      ],
    });

    service = TestBed.inject(IntakeService);

    await expectAsync(service.submitReport(formValue)).toBeRejected();
    expect(fromSpy).not.toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem('justice-ledger.intake-reports') ?? '[]')).toEqual([]);
    expect(JSON.parse(localStorage.getItem('justice-ledger.intake-report-companions') ?? '[]')).toEqual([]);
    expect(service.telemetry()).toEqual(jasmine.objectContaining({
      phase: 'error',
      tokenIssued: false,
      storage: 'supabase',
      writeStatus: 'failed',
      blockingPhase: 'supabase-readiness',
      completedPhases: [],
      fallbackDisabled: true,
    }));
    expect(service.telemetry().message).toContain('ruta de demostración está deshabilitada');
    expect(service.telemetry().operatorDiagnostic).toContain('Demo/local fallback disabled');
  });

  it('supabase persistence should map report core, confidential contact, and evidence through distinct write paths', async () => {
    const originalUrl = environment.SUPABASE.SUPABASE_URL;
    const originalKey = environment.SUPABASE.SUPABASE_KEY;
    environment.SUPABASE.SUPABASE_URL = 'https://project.supabase.co';
    environment.SUPABASE.SUPABASE_KEY = 'service-role-test-key';

    try {
      const result = await service.submitReport(formValue);

      expect(result).toEqual({
        id: 'report-123',
        caseToken: 'JL-ABCD-EFGH-IJKL',
        submittedAt: '2026-03-17T16:00:00.000Z',
        storage: 'supabase',
        writeStatus: 'succeeded',
        readbackStatus: 'confirmed',
        completedPhases: ['supabase-readiness', 'report-insert', 'confidential-contact-insert', 'evidence-insert'],
      });
      expect(fromSpy.calls.allArgs().map(([table]) => table)).toEqual([
        'intake_reports',
        'intake_report_confidential_contacts',
        'intake_report_evidence',
      ]);
      expect(fromSpy).not.toHaveBeenCalledWith('reviewer_moderation_records');
      expect(insertSpy).toHaveBeenCalledWith(jasmine.objectContaining({
        incident_date: formValue.incidentDate,
        incident_location: formValue.incidentLocation,
        incident_type: formValue.incidentType,
        people_involved: formValue.peopleInvolved,
        contact_preference: formValue.contactPreference,
        narrative: formValue.narrative,
        case_token: jasmine.stringMatching(/^JL-/),
        submitted_at: jasmine.any(String),
        status: 'new-intake',
        locale: 'es',
      }));

      const coreInsertPayload = insertSpy.calls.mostRecent().args[0] as Record<string, unknown>;
      expect(coreInsertPayload['name']).toBeUndefined('supabase core report insert leaked confidential contact name');
      expect(coreInsertPayload['phone']).toBeUndefined('supabase core report insert leaked confidential contact phone');
      expect(coreInsertPayload['evidence']).toBeUndefined('supabase core report insert leaked evidence metadata');

      expect(confidentialContactInsertSpy).toHaveBeenCalledWith(jasmine.objectContaining({
        intake_report_id: 'report-123',
        case_token: jasmine.stringMatching(/^JL-/),
        name: formValue.confidentialContact.name,
        phone: formValue.confidentialContact.phone,
        email: formValue.confidentialContact.email,
        safe_contact_window: formValue.confidentialContact.safeContactWindow,
        preferred_channel: formValue.confidentialContact.preferredChannel,
        notes: formValue.confidentialContact.notes,
      }));
      expect(evidenceInsertSpy).toHaveBeenCalledWith([
        jasmine.objectContaining({
          intake_report_id: 'report-123',
          client_id: 'evidence-1',
          ordinal: 0,
          kind: 'document',
          name: 'Captura del oficio',
          file_name: 'oficio.jpg',
          mime_type: 'image/jpeg',
          size_bytes: 128000,
        }),
        jasmine.objectContaining({
          intake_report_id: 'report-123',
          client_id: 'evidence-2',
          ordinal: 1,
          kind: 'link',
          name: 'Video del incidente',
          source_url: 'https://example.test/video',
        }),
      ]);
      expect(service.telemetry()).toEqual(jasmine.objectContaining({
        phase: 'success',
        storage: 'supabase',
        writeStatus: 'succeeded',
        readbackStatus: 'confirmed',
        fallbackDisabled: true,
      }));
      expect(service.telemetry().message).toBe('Reporte recibido correctamente.');
    } finally {
      environment.SUPABASE.SUPABASE_URL = originalUrl;
      environment.SUPABASE.SUPABASE_KEY = originalKey;
    }
  });

  it('treats readback-denied metadata as a successful live write when required writes completed', async () => {
    const originalUrl = environment.SUPABASE.SUPABASE_URL;
    const originalKey = environment.SUPABASE.SUPABASE_KEY;
    environment.SUPABASE.SUPABASE_URL = 'https://project.supabase.co';
    environment.SUPABASE.SUPABASE_KEY = 'service-role-test-key';

    singleSpy.and.resolveTo({
      data: {
        id: 'report-123',
        case_token: null,
        submitted_at: null,
      },
      error: null,
    });

    try {
      const result = await service.submitReport(formValue);

      expect(result).toEqual({
        id: 'report-123',
        caseToken: jasmine.stringMatching(/^JL-/) as never,
        submittedAt: jasmine.any(String) as never,
        storage: 'supabase',
        writeStatus: 'succeeded',
        readbackStatus: 'unavailable',
        completedPhases: ['supabase-readiness', 'report-insert', 'confidential-contact-insert', 'evidence-insert'],
      });
      expect(service.telemetry()).toEqual(jasmine.objectContaining({
        phase: 'success',
        writeStatus: 'succeeded',
        readbackStatus: 'unavailable',
      }));
      expect(service.telemetry().message).toContain('confirmación de lectura quedó limitada');
    } finally {
      environment.SUPABASE.SUPABASE_URL = originalUrl;
      environment.SUPABASE.SUPABASE_KEY = originalKey;
    }
  });

  it('maps Supabase RLS failures to an explicit intake policy message and blocking phase', async () => {
    const originalUrl = environment.SUPABASE.SUPABASE_URL;
    const originalKey = environment.SUPABASE.SUPABASE_KEY;
    environment.SUPABASE.SUPABASE_URL = 'https://project.supabase.co';
    environment.SUPABASE.SUPABASE_KEY = 'service-role-test-key';

    singleSpy.and.resolveTo({
      data: null,
      error: new Error('new row violates row-level security policy for table "intake_reports"'),
    });

    try {
      await expectAsync(service.submitReport(formValue)).toBeRejected();
      expect(service.telemetry()).toEqual(jasmine.objectContaining({
        phase: 'error',
        tokenIssued: false,
        message: 'No pudimos registrar tu reporte en la ruta en vivo. El equipo operador debe revisar la política RLS que protege intake_reports.',
        blockingPhase: 'report-insert',
        completedPhases: ['supabase-readiness'],
      }));
    } finally {
      environment.SUPABASE.SUPABASE_URL = originalUrl;
      environment.SUPABASE.SUPABASE_KEY = originalKey;
    }
  });

  it('fails hard when a required companion write is blocked and preserves completed phase telemetry', async () => {
    const originalUrl = environment.SUPABASE.SUPABASE_URL;
    const originalKey = environment.SUPABASE.SUPABASE_KEY;
    environment.SUPABASE.SUPABASE_URL = 'https://project.supabase.co';
    environment.SUPABASE.SUPABASE_KEY = 'service-role-test-key';

    evidenceInsertSpy.and.resolveTo({
      data: null,
      error: new Error('new row violates row-level security policy for table "intake_report_evidence"'),
    });

    try {
      await expectAsync(service.submitReport(formValue)).toBeRejected();
      expect(service.telemetry()).toEqual(jasmine.objectContaining({
        phase: 'error',
        tokenIssued: false,
        blockingPhase: 'evidence-insert',
        completedPhases: ['supabase-readiness', 'report-insert', 'confidential-contact-insert'],
        writeStatus: 'failed',
      }));
      expect(service.telemetry().message).toContain('evidencia');
      expect(service.telemetry().operatorDiagnostic).toContain('evidence-insert');
    } finally {
      environment.SUPABASE.SUPABASE_URL = originalUrl;
      environment.SUPABASE.SUPABASE_KEY = originalKey;
    }
  });
});
