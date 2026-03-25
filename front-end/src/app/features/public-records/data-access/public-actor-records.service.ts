import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { SupabaseService } from '../../../core/services/supabase.service';
import { REVIEWER_MODERATION_STATUS_OPTIONS } from '../../dashboard/models/reviewer-moderation.model';
import {
    PublicActorAccusationRollupEntry,
    PublicActorIdentity,
    PublicActorRecordDetail,
    PublicActorRecordsLiveReadPhase,
    PublicActorRecordsSnapshot,
    PublicActorRecordsTelemetry,
    PublicActorRecordVisibilityStatus,
    PublicActorStatusDisplay,
} from '../models/public-actor-record.model';

interface PublicationCandidateRow {
    id: string;
    report_id: string;
    case_token: string;
    actor_display_name: string;
    actor_role?: string | null;
    incident_summary: string;
    city_region?: string | null;
    tags: string[];
    source_report_ids: string[];
    source_case_tokens: string[];
    review_status: PublicActorRecordVisibilityStatus;
    created_at: string;
    updated_at: string;
}

interface PublicEventRow {
    reportId: string;
    caseToken: string;
    actorDisplayName: string;
    actorRole?: string;
    incidentSummary: string;
    cityRegion?: string;
    tags: string[];
    reviewStatus: PublicActorRecordVisibilityStatus;
    createdAt: string;
    updatedAt: string;
    publicationCandidateId: string;
}

interface PublicActorLiveReadPayload {
    publicationRows: PublicationCandidateRow[];
    completedPhases: PublicActorRecordsLiveReadPhase[];
}

@Injectable({
    providedIn: 'root'
})
export class PublicActorRecordsService {
    private static readonly PUBLIC_VISIBLE_STATUSES: PublicActorRecordVisibilityStatus[] = [
        'ready-for-publication',
        'published',
    ];

    private readonly supabase = inject(SupabaseService).supabaseClient;

    readonly telemetry = signal<PublicActorRecordsTelemetry>({
        phase: 'idle',
        liveReadStatus: 'idle',
        source: 'supabase',
        fallbackDisabled: true,
        completedPhases: [],
        visibleCandidateCount: 0,
        actorCount: 0,
    });
    readonly records = signal<PublicActorRecordDetail[]>([]);
    readonly snapshot = computed<PublicActorRecordsSnapshot>(() => {
        const records = this.records();
        return {
            records,
            totalRecords: records.length,
            totalAccusations: records.reduce((total, record) => total + record.accusationRollup.length, 0),
        };
    });

    async loadRecords(): Promise<PublicActorRecordDetail[]> {
        this.telemetry.update((state) => ({
            ...state,
            phase: 'loading',
            liveReadStatus: 'loading',
            source: 'supabase',
            fallbackDisabled: true,
            completedPhases: [],
            blockingPhase: undefined,
            selectedSlug: undefined,
            message: undefined,
            operatorDiagnostic: undefined,
            operatorDiagnosticMetadata: undefined,
        }));

        try {
            const payload = await this.readPublicationDatasetFromSupabase();
            const visibleRows = this.composePublicEventRows(payload)
                .filter((candidate) => this.isVisible(candidate.reviewStatus));
            const groupedRecords = this.groupCandidatesByActor(visibleRows);

            this.records.set(groupedRecords);
            this.telemetry.update((state) => ({
                ...state,
                phase: 'success',
                liveReadStatus: 'success',
                source: 'supabase',
                fallbackDisabled: true,
                completedPhases: [...payload.completedPhases],
                blockingPhase: undefined,
                visibleCandidateCount: visibleRows.length,
                actorCount: groupedRecords.length,
                message: groupedRecords.length ? undefined : 'No hay registros públicos disponibles todavía.',
                operatorDiagnostic: groupedRecords.length
                    ? 'Public live-read completed from Supabase publication_candidates.'
                    : 'Public live-read completed, but no rows were eligible for the public event surface.',
                operatorDiagnosticMetadata: {
                    dependency: 'publication_candidates',
                    reason: groupedRecords.length ? 'live-read-succeeded' : 'live-read-empty',
                    redactedCause: groupedRecords.length
                        ? 'Public records were derived from publication_candidates through the live Supabase path.'
                        : 'Live Supabase read completed, but no rows were eligible for the public event surface.',
                    status: 'success',
                    action: 'load-records',
                },
            }));

            return groupedRecords;
        } catch (error) {
            this.records.set([]);
            this.telemetry.update((state) => ({
                ...state,
                phase: 'error',
                liveReadStatus: 'blocked',
                source: 'supabase',
                fallbackDisabled: true,
                completedPhases: this.extractCompletedPhases(error),
                blockingPhase: this.extractBlockingPhase(error),
                visibleCandidateCount: 0,
                actorCount: 0,
                message: this.messageForReadError(error, 'list'),
                operatorDiagnostic: this.operatorDiagnosticForReadError(error),
                operatorDiagnosticMetadata: this.operatorDiagnosticMetadataForReadError(error, 'load-records'),
            }));
            throw error;
        }
    }

    async loadRecordBySlug(slug: string): Promise<PublicActorRecordDetail> {
        const existing = this.records().find((record) => record.slug === slug);
        if (existing) {
            this.telemetry.update((state) => ({
                ...state,
                selectedSlug: slug,
            }));
            return existing;
        }

        this.telemetry.update((state) => ({
            ...state,
            selectedSlug: slug,
        }));

        const records = await this.loadRecords();
        const matched = records.find((record) => record.slug === slug);

        if (!matched) {
            throw new Error(`No public event record found for slug ${slug}.`);
        }

        this.telemetry.update((state) => ({
            ...state,
            selectedSlug: slug,
            operatorDiagnosticMetadata: state.operatorDiagnosticMetadata
                ? {
                    ...state.operatorDiagnosticMetadata,
                    action: 'load-record-by-slug',
                    selectedSlug: slug,
                }
                : state.operatorDiagnosticMetadata,
        }));

        return matched;
    }

    private async readPublicationDatasetFromSupabase(): Promise<PublicActorLiveReadPayload> {
        if (!this.hasConfiguredSupabase()) {
            throw this.createReadError(
                'supabase-readiness',
                [],
                'missing-config',
                'Public live-read requires valid Supabase configuration and does not fall back to demo/local storage.',
            );
        }

        if (!this.supabase) {
            throw this.createReadError(
                'supabase-readiness',
                [],
                'missing-client',
                'Supabase client is unavailable even though public live-read is expected.',
            );
        }

        const completedPhases: PublicActorRecordsLiveReadPhase[] = ['supabase-readiness'];

        const publicationResult = await this.supabase
            .from('publication_candidates')
            .select('*')
            .order('updated_at', { ascending: false });

        if (publicationResult.error) {
            throw this.createReadError(
                'publication-candidates-read',
                completedPhases,
                publicationResult.error.message,
                'Public live-read could not read publication_candidates from Supabase.',
                'publication_candidates',
                publicationResult.error,
            );
        }
        completedPhases.push('publication-candidates-read');

        return {
            publicationRows: (publicationResult.data ?? []) as PublicationCandidateRow[],
            completedPhases,
        };
    }

    private composePublicEventRows(payload: PublicActorLiveReadPayload): PublicEventRow[] {
        return payload.publicationRows
            .filter((publication) => publication.review_status !== 'withheld')
            .map((publication) => ({
                reportId: publication.report_id,
                caseToken: publication.case_token,
                actorDisplayName: publication.actor_display_name.trim(),
                actorRole: publication.actor_role?.trim() || undefined,
                incidentSummary: publication.incident_summary.trim(),
                cityRegion: publication.city_region?.trim() || undefined,
                tags: (publication.tags ?? []).filter(Boolean),
                reviewStatus: publication.review_status,
                createdAt: publication.created_at,
                updatedAt: publication.updated_at,
                publicationCandidateId: publication.id,
            }));
    }

    private groupCandidatesByActor(candidates: PublicEventRow[]): PublicActorRecordDetail[] {
        const groups = new Map<string, { identity: PublicActorIdentity; candidates: PublicEventRow[] }>();

        for (const candidate of candidates) {
            const identity = this.toIdentity(candidate);
            const key = [identity.normalizedName, identity.normalizedRole ?? '', identity.normalizedCityRegion ?? ''].join('|');
            const existing = groups.get(key);

            if (existing) {
                existing.candidates.push(candidate);
                continue;
            }

            groups.set(key, {
                identity,
                candidates: [candidate],
            });
        }

        return [...groups.values()]
            .map(({ identity, candidates }) => this.toActorRecord(identity, candidates))
            .sort((left, right) => right.latestAccusationAt.localeCompare(left.latestAccusationAt) || left.actorDisplayName.localeCompare(right.actorDisplayName, 'es'));
    }

    private toActorRecord(identity: PublicActorIdentity, candidates: PublicEventRow[]): PublicActorRecordDetail {
        const accusationRollup = [...candidates]
            .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt) || right.createdAt.localeCompare(left.createdAt))
            .map((candidate) => this.toRollupEntry(candidate));
        const primary = accusationRollup[0];
        const statuses = this.uniqueStatuses(accusationRollup.map((entry) => entry.status));

        return {
            slug: this.slugForIdentity(identity),
            actorDisplayName: candidates[0].actorDisplayName.trim(),
            actorRole: primary.actorRole,
            cityRegion: primary.cityRegion,
            accusationCount: accusationRollup.length,
            statuses,
            latestAccusationAt: primary.updatedAt,
            accusationRollup,
            sourceCaseTokens: [...new Set(accusationRollup.flatMap((entry) => [entry.caseToken]))],
        };
    }

    private toRollupEntry(candidate: PublicEventRow): PublicActorAccusationRollupEntry {
        return {
            id: `${candidate.publicationCandidateId}-rollup`,
            candidateId: candidate.publicationCandidateId,
            reportId: candidate.reportId,
            caseToken: candidate.caseToken,
            actorRole: candidate.actorRole?.trim() || undefined,
            incidentSummary: candidate.incidentSummary.trim(),
            cityRegion: candidate.cityRegion?.trim() || undefined,
            tags: [...new Set(candidate.tags.map((tag) => tag.trim()).filter(Boolean))],
            status: this.statusDisplay(candidate.reviewStatus),
            createdAt: candidate.createdAt,
            updatedAt: candidate.updatedAt,
        };
    }

    private toIdentity(candidate: PublicEventRow): PublicActorIdentity {
        return {
            slugBase: this.slugify(candidate.actorDisplayName),
            normalizedName: this.normalizeText(candidate.actorDisplayName),
            normalizedRole: candidate.actorRole ? this.normalizeText(candidate.actorRole) : undefined,
            normalizedCityRegion: candidate.cityRegion ? this.normalizeText(candidate.cityRegion) : undefined,
        };
    }

    private slugForIdentity(identity: PublicActorIdentity): string {
        const rolePart = identity.normalizedRole ? `-${this.slugify(identity.normalizedRole)}` : '';
        const cityPart = identity.normalizedCityRegion ? `-${this.slugify(identity.normalizedCityRegion)}` : '';
        return `${identity.slugBase}${rolePart}${cityPart}`;
    }

    private uniqueStatuses(statuses: PublicActorStatusDisplay[]): PublicActorStatusDisplay[] {
        const seen = new Set<string>();
        return statuses.filter((status) => {
            if (seen.has(status.value)) {
                return false;
            }
            seen.add(status.value);
            return true;
        });
    }

    private statusDisplay(status: PublicActorRecordVisibilityStatus): PublicActorStatusDisplay {
        const option = REVIEWER_MODERATION_STATUS_OPTIONS.find((entry) => entry.value === status);

        if (!option) {
            throw new Error(`Unsupported public status ${status}.`);
        }

        return {
            value: status,
            label: option.label,
            description: option.description,
        };
    }

    private isVisible(status: PublicActorRecordVisibilityStatus): boolean {
        return PublicActorRecordsService.PUBLIC_VISIBLE_STATUSES.includes(status);
    }

    private normalizeText(value: string): string {
        return value
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim()
            .replace(/\s+/g, ' ')
            .toLowerCase();
    }

    private slugify(value: string): string {
        const normalized = this.normalizeText(value)
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');

        return normalized || 'evento';
    }

    private hasConfiguredSupabase(): boolean {
        return ![environment.SUPABASE.SUPABASE_URL, environment.SUPABASE.SUPABASE_KEY].some((value) =>
            !value || value.startsWith('YOUR-')
        );
    }

    private messageForReadError(error: unknown, scope: 'list' | 'detail'): string {
        const blockingPhase = this.extractBlockingPhase(error);

        if (blockingPhase === 'supabase-readiness') {
            return scope === 'list'
                ? 'No pudimos cargar los eventos públicos desde el canal en vivo. Esta vista requiere Supabase y no usa datos demo/local como reemplazo silencioso.'
                : 'No pudimos cargar este evento público desde el canal en vivo. Esta vista requiere Supabase y no usa datos demo/local como reemplazo silencioso.';
        }

        return scope === 'list'
            ? 'No pudimos cargar los eventos públicos porque una dependencia de lectura en vivo quedó bloqueada.'
            : 'No pudimos cargar este evento público porque una dependencia de lectura en vivo quedó bloqueada.';
    }

    private operatorDiagnosticForReadError(error: unknown): string {
        const blockingPhase = this.extractBlockingPhase(error) ?? 'unknown';
        const completed = this.extractCompletedPhases(error);
        const dependency = this.extractDependency(error) ?? 'unknown';
        const reason = error instanceof Error ? error.message : 'unknown-error';

        return `Public live-read blocked at ${blockingPhase} (${dependency}). Completed phases: ${completed.length ? completed.join(', ') : 'none'}. Demo/local fallback disabled. Root cause: ${reason}`;
    }

    private operatorDiagnosticMetadataForReadError(
        error: unknown,
        action: 'load-records' | 'load-record-by-slug',
    ): PublicActorRecordsTelemetry['operatorDiagnosticMetadata'] {
        const dependency = this.extractDependency(error);

        return {
            dependency,
            reason: error instanceof Error ? error.message : 'unknown-error',
            redactedCause: dependency
                ? `Dependency ${dependency} blocked public live-read.`
                : 'Public live-read was blocked before dependency attribution completed.',
            status: 'blocked',
            action,
            failedPhase: this.extractBlockingPhase(error),
            selectedSlug: this.telemetry().selectedSlug,
        };
    }

    private extractBlockingPhase(error: unknown): PublicActorRecordsTelemetry['blockingPhase'] {
        return error instanceof Error
            ? (error as Error & { blockingPhase?: PublicActorRecordsTelemetry['blockingPhase'] }).blockingPhase
            : undefined;
    }

    private extractCompletedPhases(error: unknown): PublicActorRecordsLiveReadPhase[] {
        return error instanceof Error && Array.isArray((error as Error & { completedPhases?: PublicActorRecordsLiveReadPhase[] }).completedPhases)
            ? [...(error as Error & { completedPhases: PublicActorRecordsLiveReadPhase[] }).completedPhases]
            : [];
    }

    private extractDependency(error: unknown): string | undefined {
        return error instanceof Error
            ? (error as Error & { dependency?: string }).dependency
            : undefined;
    }

    private createReadError(
        blockingPhase: PublicActorRecordsLiveReadPhase,
        completedPhases: PublicActorRecordsLiveReadPhase[],
        reason: string,
        operatorDiagnostic: string,
        dependency?: string,
        cause?: unknown,
    ): Error {
        const error = new Error(reason);
        (error as Error & { blockingPhase: PublicActorRecordsLiveReadPhase }).blockingPhase = blockingPhase;
        (error as Error & { completedPhases: PublicActorRecordsLiveReadPhase[] }).completedPhases = [...completedPhases];
        (error as Error & { dependency?: string }).dependency = dependency;
        (error as Error & { operatorDiagnostic: string }).operatorDiagnostic = operatorDiagnostic;
        if (cause) {
            (error as Error & { cause: unknown }).cause = cause;
        }
        return error;
    }
}
