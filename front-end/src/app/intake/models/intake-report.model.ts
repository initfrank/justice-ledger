export interface IntakeReportCoreFields {
    incidentDate: string;
    incidentLocation: string;
    incidentType: string;
    peopleInvolved: string;
    contactPreference: string;
    narrative: string;
}

export interface IntakeConfidentialContact {
    name?: string;
    phone?: string;
    email?: string;
    safeContactWindow?: string;
    preferredChannel?: string;
    notes?: string;
}

export interface IntakeEvidenceDraft {
    clientId: string;
    kind: 'file' | 'link' | 'note' | 'photo' | 'video' | 'audio' | 'document' | 'other';
    name: string;
    description?: string;
    sourceUrl?: string;
    fileName?: string;
    mimeType?: string;
    sizeBytes?: number;
}

export interface IntakeSensitiveCompanions {
    confidentialContact?: IntakeConfidentialContact;
    evidence?: IntakeEvidenceDraft[];
}

export interface IntakeReportFormValue extends IntakeReportCoreFields, IntakeSensitiveCompanions {}

export interface IntakeReportCoreCreatePayload {
    caseToken: string;
    status: 'new-intake';
    submittedAt: string;
    locale: 'es';
    report: IntakeReportCoreFields;
}

export interface IntakeSensitiveCreatePayload extends IntakeSensitiveCompanions {
    caseToken: string;
    submittedAt: string;
}

export interface IntakeReportCreatePayload {
    core: IntakeReportCoreCreatePayload;
    companions: IntakeSensitiveCreatePayload;
}

export type IntakePersistenceStorage = 'supabase' | 'demo-local';
export type IntakeWriteStatus = 'pending' | 'succeeded' | 'failed';
export type IntakeReadbackStatus = 'confirmed' | 'unavailable' | 'skipped';
export type IntakeSubmissionPhase =
    | 'idle'
    | 'validation'
    | 'supabase-readiness'
    | 'report-insert'
    | 'confidential-contact-insert'
    | 'evidence-insert'
    | 'success'
    | 'error'
    | 'submitting';

export interface IntakeSubmissionResult {
    id: string;
    caseToken: string;
    submittedAt: string;
    storage: IntakePersistenceStorage;
    writeStatus: Exclude<IntakeWriteStatus, 'pending'>;
    readbackStatus: IntakeReadbackStatus;
    completedPhases: Exclude<IntakeSubmissionPhase, 'idle' | 'validation' | 'error' | 'success' | 'submitting'>[];
    blockingPhase?: Exclude<IntakeSubmissionPhase, 'idle' | 'validation' | 'success' | 'submitting'>;
}

export interface IntakeTelemetryState {
    phase: IntakeSubmissionPhase;
    validationErrors: string[];
    tokenIssued: boolean;
    message?: string;
    storage?: IntakePersistenceStorage;
    writeStatus?: IntakeWriteStatus;
    readbackStatus?: IntakeReadbackStatus;
    completedPhases?: Exclude<IntakeSubmissionPhase, 'idle' | 'validation' | 'error' | 'success' | 'submitting'>[];
    blockingPhase?: Exclude<IntakeSubmissionPhase, 'idle' | 'validation' | 'success' | 'submitting'>;
    fallbackDisabled?: boolean;
    operatorDiagnostic?: string;
}
