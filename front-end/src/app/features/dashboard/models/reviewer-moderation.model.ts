import {
    IntakeConfidentialContact,
    IntakeEvidenceDraft,
    IntakeReportCoreFields,
} from '../../../intake/models/intake-report.model';

export const REVIEWER_MODERATION_STATUSES = [
    'new-intake',
    'under-review',
    'corroboration-needed',
    'ready-for-publication',
    'published',
    'withheld',
    'removed',
] as const;

export type ReviewerModerationStatus = typeof REVIEWER_MODERATION_STATUSES[number];

export type ReviewerLiveReadSource = 'supabase';
export type ReviewerLiveWriteSource = 'supabase';

export const REVIEWER_LIVE_READ_PHASES = [
    'supabase-readiness',
    'intake-reports-read',
    'intake-report-companions-read',
    'reviewer-moderation-records-read',
    'publication-candidates-read',
] as const;

export const REVIEWER_LIVE_WRITE_PHASES = [
    'supabase-readiness',
    'reviewer-moderation-records-write',
    'reviewer-moderation-records-readback',
    'publication-candidates-write',
    'publication-candidates-readback',
    'post-write-case-readback',
    'post-write-queue-readback',
] as const;

export type ReviewerLiveReadPhase = typeof REVIEWER_LIVE_READ_PHASES[number];
export type ReviewerLiveWritePhase = typeof REVIEWER_LIVE_WRITE_PHASES[number];

export type ReviewerLiveReadStatus = 'idle' | 'loading' | 'success' | 'blocked';
export type ReviewerLiveWriteStatus = 'idle' | 'saving' | 'success' | 'blocked' | 'partial';
export type ReviewerWriteAction = 'update-status' | 'save-publication-candidate';

export interface ReviewerOperatorDiagnosticMetadata {
    reason?: string;
    dependency?: string;
    redactedCause?: string;
    status?: 'success' | 'blocked' | 'partial';
    action?: ReviewerWriteAction | 'load-queue' | 'load-case';
    failedPhase?: ReviewerLiveReadPhase | ReviewerLiveWritePhase;
    completedWritePhases?: ReviewerLiveWritePhase[];
    selectedCaseToken?: string;
}

export interface ReviewerModerationStatusOption {
    value: ReviewerModerationStatus;
    label: string;
    description: string;
}

export const REVIEWER_MODERATION_STATUS_OPTIONS: ReviewerModerationStatusOption[] = [
    {
        value: 'new-intake',
        label: 'Nueva denuncia',
        description: 'Caso recién recibido, pendiente de revisión inicial.',
    },
    {
        value: 'under-review',
        label: 'En revisión',
        description: 'La persona revisora está evaluando el caso y su evidencia.',
    },
    {
        value: 'corroboration-needed',
        label: 'Corroboración necesaria',
        description: 'Se requiere seguimiento adicional antes de preparar publicación.',
    },
    {
        value: 'ready-for-publication',
        label: 'Listo para publicación',
        description: 'Existe una síntesis pública acotada y aprobada para el siguiente paso.',
    },
    {
        value: 'published',
        label: 'Publicado',
        description: 'El caso ya se reflejó en un actor público derivado.',
    },
    {
        value: 'withheld',
        label: 'Reservado',
        description: 'Se decidió no publicar por ahora, pero se conserva internamente.',
    },
    {
        value: 'removed',
        label: 'Retirado',
        description: 'El caso o su candidato público fueron retirados del flujo activo.',
    },
];

export interface ReviewerModerationRecord {
    id: string;
    reportId: string;
    caseToken: string;
    status: ReviewerModerationStatus;
    reviewerNotes?: string;
    corroborationSummary?: string;
    lastActionAt: string;
    createdAt: string;
    updatedAt: string;
    publicationCandidateId?: string;
}

export interface PublicationCandidateRecord {
    id: string;
    reportId: string;
    caseToken: string;
    actorDisplayName: string;
    actorRole?: string;
    incidentSummary: string;
    cityRegion?: string;
    tags: string[];
    sourceReportIds: string[];
    sourceCaseTokens: string[];
    reviewStatus: Extract<ReviewerModerationStatus, 'ready-for-publication' | 'published' | 'withheld' | 'removed'>;
    createdAt: string;
    updatedAt: string;
}

export interface PublicationCandidateDraft {
    actorDisplayName: string;
    actorRole?: string;
    incidentSummary: string;
    cityRegion?: string;
    tags?: string[];
}

export interface ReviewerModerationQueueItem {
    reportId: string;
    caseToken: string;
    submittedAt: string;
    incidentType: string;
    incidentDate: string;
    incidentLocation: string;
    status: ReviewerModerationStatus;
    statusLabel: string;
    publicationReady: boolean;
}

export interface ReviewerCaseCoreRecord {
    id: string;
    caseToken: string;
    submittedAt: string;
    status: string;
    locale: string;
    report: IntakeReportCoreFields;
}

export interface ReviewerCaseCompanionRecord {
    id: string;
    reportId: string;
    caseToken: string;
    submittedAt: string;
    confidentialContact?: IntakeConfidentialContact;
    evidence: IntakeEvidenceDraft[];
}

export interface ReviewerCaseView {
    reportId: string;
    caseToken: string;
    core: ReviewerCaseCoreRecord;
    companions?: ReviewerCaseCompanionRecord;
    moderation: ReviewerModerationRecord;
    publicationCandidate?: PublicationCandidateRecord;
}

export interface ReviewerModerationTelemetry {
    queuePhase: 'idle' | 'loading' | 'success' | 'error';
    detailPhase: 'idle' | 'loading' | 'success' | 'error';
    liveReadStatus: ReviewerLiveReadStatus;
    liveWriteStatus: ReviewerLiveWriteStatus;
    source?: ReviewerLiveReadSource;
    writeSource?: ReviewerLiveWriteSource;
    fallbackDisabled: boolean;
    completedPhases: ReviewerLiveReadPhase[];
    completedWritePhases: ReviewerLiveWritePhase[];
    blockingPhase?: ReviewerLiveReadPhase | ReviewerLiveWritePhase;
    selectedCaseToken?: string;
    currentStatus?: ReviewerModerationStatus;
    publicationReady: boolean;
    lastAction?: 'load-queue' | 'load-case' | ReviewerWriteAction;
    message?: string;
    operatorDiagnostic?: string;
    operatorDiagnosticMetadata?: ReviewerOperatorDiagnosticMetadata;
}
