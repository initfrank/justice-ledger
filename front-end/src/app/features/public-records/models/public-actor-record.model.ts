import {
    ReviewerModerationStatus,
    ReviewerModerationStatusOption,
} from '../../dashboard/models/reviewer-moderation.model';

export type PublicActorRecordVisibilityStatus = Exclude<ReviewerModerationStatus, 'removed'>;
export type PublicActorRecordsLiveReadSource = 'supabase';
export type PublicActorRecordsLiveReadStatus = 'idle' | 'loading' | 'success' | 'blocked';

export const PUBLIC_ACTOR_RECORDS_LIVE_READ_PHASES = [
    'supabase-readiness',
    'publication-candidates-read',
] as const;

export type PublicActorRecordsLiveReadPhase = typeof PUBLIC_ACTOR_RECORDS_LIVE_READ_PHASES[number];

export interface PublicActorRecordsOperatorDiagnosticMetadata {
    reason?: string;
    dependency?: string;
    redactedCause?: string;
    status?: 'success' | 'blocked';
    action?: 'load-records' | 'load-record-by-slug';
    failedPhase?: PublicActorRecordsLiveReadPhase;
    selectedSlug?: string;
}

export interface PublicActorRecordsTelemetry {
    phase: 'idle' | 'loading' | 'success' | 'error';
    liveReadStatus: PublicActorRecordsLiveReadStatus;
    source?: PublicActorRecordsLiveReadSource;
    fallbackDisabled: boolean;
    completedPhases: PublicActorRecordsLiveReadPhase[];
    blockingPhase?: PublicActorRecordsLiveReadPhase;
    visibleCandidateCount: number;
    actorCount: number;
    selectedSlug?: string;
    message?: string;
    operatorDiagnostic?: string;
    operatorDiagnosticMetadata?: PublicActorRecordsOperatorDiagnosticMetadata;
}

export interface PublicActorStatusDisplay {
    value: PublicActorRecordVisibilityStatus;
    label: ReviewerModerationStatusOption['label'];
    description: ReviewerModerationStatusOption['description'];
}

export interface PublicActorAccusationRollupEntry {
    id: string;
    candidateId?: string;
    reportId: string;
    caseToken: string;
    actorRole?: string;
    incidentSummary: string;
    cityRegion?: string;
    tags: string[];
    status: PublicActorStatusDisplay;
    createdAt: string;
    updatedAt: string;
}

export interface PublicActorRecordListItem {
    slug: string;
    actorDisplayName: string;
    actorRole?: string;
    cityRegion?: string;
    accusationCount: number;
    statuses: PublicActorStatusDisplay[];
    latestAccusationAt: string;
}

export interface PublicActorRecordDetail extends PublicActorRecordListItem {
    accusationRollup: PublicActorAccusationRollupEntry[];
    sourceCaseTokens: string[];
}

export interface PublicActorRecordsSnapshot {
    records: PublicActorRecordDetail[];
    totalRecords: number;
    totalAccusations: number;
}

export interface PublicActorIdentity {
    slugBase: string;
    normalizedName: string;
    normalizedRole?: string;
    normalizedCityRegion?: string;
}
