import { inject, Injectable, signal } from '@angular/core';
import { SupabaseService } from '../../core/services/supabase.service';
import {
    IntakeConfidentialContact,
    IntakeEvidenceDraft,
    IntakeReportCoreFields,
    IntakeReportCreatePayload,
    IntakeReportFormValue,
    IntakeSubmissionResult,
    IntakeTelemetryState,
} from '../models/intake-report.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class IntakeService {
    static readonly DEMO_REPORT_STORAGE_KEY = 'justice-ledger.intake-reports';
    static readonly DEMO_COMPANION_STORAGE_KEY = 'justice-ledger.intake-report-companions';
    static readonly DEMO_STORAGE_SHAPE = {
        reportRecord: [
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
        ],
        companionRecord: [
            'id',
            'report_id',
            'case_token',
            'submitted_at',
            'confidential_contact',
            'evidence',
        ],
    } as const;

    private readonly supabase = inject(SupabaseService).supabaseClient;
    private readonly reportStorageKey = IntakeService.DEMO_REPORT_STORAGE_KEY;
    private readonly companionStorageKey = IntakeService.DEMO_COMPANION_STORAGE_KEY;

    readonly telemetry = signal<IntakeTelemetryState>({
        phase: 'idle',
        validationErrors: [],
        tokenIssued: false,
        fallbackDisabled: true,
    });

    buildCreatePayload(formValue: IntakeReportFormValue): IntakeReportCreatePayload {
        const submittedAt = new Date().toISOString();
        const caseToken = this.generateCaseToken();
        const report = this.extractCoreFields(formValue);
        const companions = {
            caseToken,
            submittedAt,
            confidentialContact: this.normalizeConfidentialContact(formValue.confidentialContact),
            evidence: this.normalizeEvidence(formValue.evidence),
        };

        return {
            core: {
                caseToken,
                submittedAt,
                status: 'new-intake',
                locale: 'es',
                report,
            },
            companions,
        };
    }

    async submitReport(formValue: IntakeReportFormValue): Promise<IntakeSubmissionResult> {
        this.telemetry.set({
            phase: 'submitting',
            validationErrors: [],
            tokenIssued: false,
            fallbackDisabled: true,
            storage: this.hasConfiguredSupabase() ? 'supabase' : undefined,
            writeStatus: this.hasConfiguredSupabase() ? 'pending' : undefined,
            readbackStatus: this.hasConfiguredSupabase() ? 'skipped' : undefined,
            completedPhases: [],
        });

        const payload = this.buildCreatePayload(formValue);

        try {
            if (!this.hasConfiguredSupabase()) {
                throw this.createSubmissionError(
                    'supabase-readiness',
                    [],
                    'missing-config',
                    'Supabase no está configurado para la ruta principal de intake; la demo/local fallback está deshabilitada.'
                );
            }

            const result = await this.persistWithSupabase(payload);

            this.telemetry.set({
                phase: 'success',
                validationErrors: [],
                tokenIssued: true,
                message: result.readbackStatus === 'confirmed'
                    ? 'Reporte recibido correctamente.'
                    : 'Reporte recibido correctamente. La escritura principal se completó, aunque la confirmación de lectura quedó limitada.',
                storage: result.storage,
                writeStatus: result.writeStatus,
                readbackStatus: result.readbackStatus,
                completedPhases: result.completedPhases,
                blockingPhase: result.blockingPhase,
                fallbackDisabled: true,
                operatorDiagnostic: result.readbackStatus === 'confirmed'
                    ? 'Live Supabase write completed across intake_reports and companion tables.'
                    : 'Live Supabase write completed, but anonymous readback confirmation fields were unavailable after insert.',
            });

            return result;
        } catch (error) {
            const message = this.messageForSubmissionError(error);
            this.telemetry.set({
                phase: 'error',
                validationErrors: [],
                tokenIssued: false,
                message,
                storage: this.extractStorage(error),
                writeStatus: 'failed',
                readbackStatus: this.extractReadbackStatus(error),
                completedPhases: this.extractCompletedPhases(error),
                blockingPhase: this.extractBlockingPhase(error),
                fallbackDisabled: true,
                operatorDiagnostic: this.operatorDiagnosticForSubmissionError(error),
            });

            throw error;
        }
    }

    setValidationErrors(errors: string[]) {
        this.telemetry.set({
            phase: 'idle',
            validationErrors: errors,
            tokenIssued: false,
            fallbackDisabled: true,
        });
    }

    resetTelemetry() {
        this.telemetry.set({
            phase: 'idle',
            validationErrors: [],
            tokenIssued: false,
            fallbackDisabled: true,
        });
    }

    private async persistWithSupabase(payload: IntakeReportCreatePayload): Promise<IntakeSubmissionResult> {
        if (!this.supabase) {
            throw this.createSubmissionError(
                'supabase-readiness',
                [],
                'missing-client',
                'Supabase client is unavailable even though live intake is expected.'
            );
        }

        const completedPhases: IntakeSubmissionResult['completedPhases'] = ['supabase-readiness'];
        const coreInsert = {
            incident_date: payload.core.report.incidentDate,
            incident_location: payload.core.report.incidentLocation,
            incident_type: payload.core.report.incidentType,
            people_involved: payload.core.report.peopleInvolved,
            contact_preference: payload.core.report.contactPreference,
            narrative: payload.core.report.narrative,
            case_token: payload.core.caseToken,
            submitted_at: payload.core.submittedAt,
            status: payload.core.status,
            locale: payload.core.locale,
        };

        const { data, error } = await this.supabase
            .from('intake_reports')
            .insert(coreInsert)
            .select('id, case_token, submitted_at')
            .single();

        if (error || !data?.id) {
            throw this.createSubmissionError(
                'report-insert',
                completedPhases,
                error?.message ?? 'missing-report-id',
                'Supabase rejected the intake_reports insert or did not return a report id.',
                error
            );
        }

        completedPhases.push('report-insert');
        const reportId = data.id;

        if (payload.companions.confidentialContact) {
            const { error: contactError } = await this.supabase
                .from('intake_report_confidential_contacts')
                .insert({
                    intake_report_id: reportId,
                    case_token: payload.core.caseToken,
                    submitted_at: payload.companions.submittedAt,
                    name: payload.companions.confidentialContact.name ?? null,
                    phone: payload.companions.confidentialContact.phone ?? null,
                    email: payload.companions.confidentialContact.email ?? null,
                    safe_contact_window: payload.companions.confidentialContact.safeContactWindow ?? null,
                    preferred_channel: payload.companions.confidentialContact.preferredChannel ?? null,
                    notes: payload.companions.confidentialContact.notes ?? null,
                });

            if (contactError) {
                throw this.createSubmissionError(
                    'confidential-contact-insert',
                    completedPhases,
                    contactError.message,
                    'Supabase rejected the intake_report_confidential_contacts write.',
                    contactError
                );
            }

            completedPhases.push('confidential-contact-insert');
        }

        if (payload.companions.evidence?.length) {
            const evidenceRows = payload.companions.evidence.map((item, index) => ({
                intake_report_id: reportId,
                case_token: payload.core.caseToken,
                submitted_at: payload.companions.submittedAt,
                client_id: item.clientId,
                ordinal: index,
                kind: item.kind,
                name: item.name,
                description: item.description ?? null,
                source_url: item.sourceUrl ?? null,
                file_name: item.fileName ?? null,
                mime_type: item.mimeType ?? null,
                size_bytes: item.sizeBytes ?? null,
            }));

            const { error: evidenceError } = await this.supabase
                .from('intake_report_evidence')
                .insert(evidenceRows);

            if (evidenceError) {
                throw this.createSubmissionError(
                    'evidence-insert',
                    completedPhases,
                    evidenceError.message,
                    'Supabase rejected the intake_report_evidence write.',
                    evidenceError
                );
            }

            completedPhases.push('evidence-insert');
        }

        const readbackStatus = data.case_token && data.submitted_at ? 'confirmed' : 'unavailable';

        return {
            id: reportId,
            caseToken: data.case_token ?? payload.core.caseToken,
            submittedAt: data.submitted_at ?? payload.core.submittedAt,
            storage: 'supabase',
            writeStatus: 'succeeded',
            readbackStatus,
            completedPhases,
        };
    }

    private persistLocally(payload: IntakeReportCreatePayload): IntakeSubmissionResult {
        const reportRecord = {
            id: `local-${payload.core.caseToken}`,
            incident_date: payload.core.report.incidentDate,
            incident_location: payload.core.report.incidentLocation,
            incident_type: payload.core.report.incidentType,
            people_involved: payload.core.report.peopleInvolved,
            contact_preference: payload.core.report.contactPreference,
            narrative: payload.core.report.narrative,
            case_token: payload.core.caseToken,
            submitted_at: payload.core.submittedAt,
            status: payload.core.status,
            locale: payload.core.locale,
        };

        const companionRecord = {
            id: `local-companions-${payload.core.caseToken}`,
            report_id: reportRecord.id,
            case_token: payload.core.caseToken,
            submitted_at: payload.companions.submittedAt,
            confidential_contact: payload.companions.confidentialContact ?? null,
            evidence: payload.companions.evidence ?? [],
        };

        const existingReports = typeof localStorage === 'undefined'
            ? []
            : JSON.parse(localStorage.getItem(this.reportStorageKey) ?? '[]');
        const existingCompanions = typeof localStorage === 'undefined'
            ? []
            : JSON.parse(localStorage.getItem(this.companionStorageKey) ?? '[]');

        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(this.reportStorageKey, JSON.stringify([reportRecord, ...existingReports]));
            localStorage.setItem(this.companionStorageKey, JSON.stringify([companionRecord, ...existingCompanions]));
        }

        return {
            id: reportRecord.id,
            caseToken: reportRecord.case_token,
            submittedAt: reportRecord.submitted_at,
            storage: 'demo-local',
            writeStatus: 'succeeded',
            readbackStatus: 'skipped',
            completedPhases: ['report-insert'],
        };
    }

    private extractCoreFields(formValue: IntakeReportFormValue): IntakeReportCoreFields {
        return {
            incidentDate: formValue.incidentDate,
            incidentLocation: formValue.incidentLocation,
            incidentType: formValue.incidentType,
            peopleInvolved: formValue.peopleInvolved,
            contactPreference: formValue.contactPreference,
            narrative: formValue.narrative,
        };
    }

    private normalizeConfidentialContact(contact?: IntakeConfidentialContact): IntakeConfidentialContact | undefined {
        if (!contact) {
            return undefined;
        }

        const normalized = Object.fromEntries(
            Object.entries(contact).filter(([, value]) => value !== undefined && value !== null && value !== '')
        ) as IntakeConfidentialContact;

        return Object.keys(normalized).length ? normalized : undefined;
    }

    private normalizeEvidence(evidence?: IntakeEvidenceDraft[]): IntakeEvidenceDraft[] | undefined {
        const normalized = (evidence ?? []).map((item) => ({ ...item }));
        return normalized.length ? normalized : undefined;
    }

    private hasConfiguredSupabase(): boolean {
        return ![environment.SUPABASE.SUPABASE_URL, environment.SUPABASE.SUPABASE_KEY].some((value) =>
            !value || value.startsWith('YOUR-')
        );
    }

    private messageForSubmissionError(error: unknown): string {
        if (!this.hasConfiguredSupabase()) {
            return 'No pudimos registrar tu reporte en el canal en vivo. La ruta principal requiere una configuración válida de Supabase y no usa almacenamiento de demostración como reemplazo silencioso.';
        }

        if (!(error instanceof Error)) {
            return 'No pudimos registrar tu reporte. Inténtalo de nuevo en unos minutos.';
        }

        const message = error.message.toLowerCase();
        const blockingPhase = this.extractBlockingPhase(error);

        if (message.includes('row-level security') || message.includes('violates row-level security policy')) {
            if (blockingPhase === 'confidential-contact-insert') {
                return 'No pudimos registrar el canal confidencial del reporte en la ruta en vivo. El equipo operador debe revisar la política RLS de intake_report_confidential_contacts.';
            }

            if (blockingPhase === 'evidence-insert') {
                return 'No pudimos registrar la evidencia del reporte en la ruta en vivo. El equipo operador debe revisar la política RLS de intake_report_evidence.';
            }

            return 'No pudimos registrar tu reporte en la ruta en vivo. El equipo operador debe revisar la política RLS que protege intake_reports.';
        }

        if (blockingPhase === 'supabase-readiness') {
            return 'No pudimos registrar tu reporte en el canal en vivo. La configuración principal de Supabase no está lista y la ruta de demostración está deshabilitada para evitar falsos positivos.';
        }

        if (blockingPhase === 'confidential-contact-insert') {
            return 'No pudimos completar el registro en vivo porque el canal confidencial no se pudo guardar.';
        }

        if (blockingPhase === 'evidence-insert') {
            return 'No pudimos completar el registro en vivo porque la evidencia no se pudo guardar.';
        }

        return 'No pudimos registrar tu reporte. Inténtalo de nuevo en unos minutos.';
    }

    private operatorDiagnosticForSubmissionError(error: unknown): string {
        const blockingPhase = this.extractBlockingPhase(error) ?? 'unknown';
        const completed = this.extractCompletedPhases(error);
        const suffix = error instanceof Error ? ` Root cause: ${error.message}` : '';

        return `Intake live-write blocked at ${blockingPhase}. Completed phases: ${completed.length ? completed.join(', ') : 'none'}. Demo/local fallback disabled.${suffix}`;
    }

    private extractBlockingPhase(error: unknown): IntakeTelemetryState['blockingPhase'] {
        return error instanceof Error
            ? (error as Error & { blockingPhase?: IntakeTelemetryState['blockingPhase'] }).blockingPhase
            : undefined;
    }

    private extractCompletedPhases(error: unknown): NonNullable<IntakeTelemetryState['completedPhases']> {
        return error instanceof Error && Array.isArray((error as Error & { completedPhases?: string[] }).completedPhases)
            ? ((error as Error & { completedPhases: NonNullable<IntakeTelemetryState['completedPhases']> }).completedPhases)
            : [];
    }

    private extractStorage(error: unknown): IntakeTelemetryState['storage'] {
        return error instanceof Error
            ? (error as Error & { storage?: IntakeTelemetryState['storage'] }).storage ?? 'supabase'
            : 'supabase';
    }

    private extractReadbackStatus(error: unknown): IntakeTelemetryState['readbackStatus'] {
        return error instanceof Error
            ? (error as Error & { readbackStatus?: IntakeTelemetryState['readbackStatus'] }).readbackStatus ?? 'skipped'
            : 'skipped';
    }

    private createSubmissionError(
        blockingPhase: NonNullable<IntakeTelemetryState['blockingPhase']>,
        completedPhases: NonNullable<IntakeTelemetryState['completedPhases']>,
        reason: string,
        operatorDiagnostic: string,
        cause?: unknown
    ): Error {
        const error = new Error(reason);
        (error as Error & {
            blockingPhase: NonNullable<IntakeTelemetryState['blockingPhase']>;
            completedPhases: NonNullable<IntakeTelemetryState['completedPhases']>;
            storage: 'supabase';
            readbackStatus: 'skipped';
            operatorDiagnostic: string;
            cause?: unknown;
        }).blockingPhase = blockingPhase;
        (error as Error & { completedPhases: NonNullable<IntakeTelemetryState['completedPhases']> }).completedPhases = [...completedPhases];
        (error as Error & { storage: 'supabase' }).storage = 'supabase';
        (error as Error & { readbackStatus: 'skipped' }).readbackStatus = 'skipped';
        (error as Error & { operatorDiagnostic: string }).operatorDiagnostic = operatorDiagnostic;
        if (cause) {
            (error as Error & { cause: unknown }).cause = cause;
        }
        return error;
    }

    private generateCaseToken(): string {
        const randomChunk = crypto.getRandomValues(new Uint32Array(3))
            .reduce((token, value) => token + value.toString(36).toUpperCase().padStart(7, '0'), '')
            .slice(0, 16);

        return `JL-${randomChunk.match(/.{1,4}/g)?.join('-') ?? randomChunk}`;
    }
}
