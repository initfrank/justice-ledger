import { computed, inject, Injectable, signal } from '@angular/core';
import { SupabaseService } from '../../../core/services/supabase.service';
import { IntakeService } from '../../../intake/data-access/intake.service';
import {
    PublicationCandidateDraft,
    PublicationCandidateRecord,
    ReviewerCaseCompanionRecord,
    ReviewerCaseCoreRecord,
    ReviewerCaseView,
    ReviewerLiveReadPhase,
    ReviewerLiveWritePhase,
    ReviewerModerationQueueItem,
    ReviewerModerationRecord,
    ReviewerModerationStatus,
    ReviewerModerationTelemetry,
    ReviewerWriteAction,
    REVIEWER_MODERATION_STATUS_OPTIONS,
} from '../models/reviewer-moderation.model';
import { environment } from '../../../../environments/environment';

interface DemoIntakeReportRow {
    id: string;
    incident_date: string;
    incident_location: string;
    incident_type: string;
    people_involved: string;
    contact_preference: string;
    narrative: string;
    case_token: string;
    submitted_at: string;
    status: string;
    locale: string;
}

interface DemoIntakeCompanionRow {
    id: string;
    report_id: string;
    case_token: string;
    submitted_at: string;
    confidential_contact?: ReviewerCaseCompanionRecord['confidentialContact'] | null;
    evidence?: ReviewerCaseCompanionRecord['evidence'] | null;
}

interface DemoModerationRow {
    id: string;
    report_id: string;
    case_token: string;
    status: ReviewerModerationStatus;
    reviewer_notes?: string | null;
    corroboration_summary?: string | null;
    last_action_at: string;
    created_at: string;
    updated_at: string;
    publication_candidate_id?: string | null;
}

interface DemoPublicationCandidateRow {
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
    review_status: Extract<ReviewerModerationStatus, 'ready-for-publication' | 'published' | 'withheld' | 'removed'>;
    created_at: string;
    updated_at: string;
}

interface ReviewerLiveReadPayload {
    reports: DemoIntakeReportRow[];
    companions: DemoIntakeCompanionRow[];
    moderationRows: DemoModerationRow[];
    publicationRows: DemoPublicationCandidateRow[];
    completedPhases: ReviewerLiveReadPhase[];
}

interface ReviewerWriteContext {
    caseView: ReviewerCaseView;
    action: ReviewerWriteAction;
}

interface ReviewerWriteTelemetrySuccess {
    writeStatus: 'success';
    completedWritePhases: ReviewerLiveWritePhase[];
    operatorDiagnostic: string;
    operatorDiagnosticMetadata: ReviewerModerationTelemetry['operatorDiagnosticMetadata'];
}

interface ReviewerWriteError extends Error {
    blockingPhase?: ReviewerLiveWritePhase;
    completedWritePhases?: ReviewerLiveWritePhase[];
    dependency?: string;
    operatorDiagnostic?: string;
    redactedCause?: string;
    writeStatus?: 'blocked' | 'partial';
    selectedCaseToken?: string;
}

@Injectable({
    providedIn: 'root'
})
export class ReviewerModerationService {
    static readonly DEMO_MODERATION_STORAGE_KEY = 'justice-ledger.reviewer-moderation';
    static readonly DEMO_PUBLICATION_CANDIDATE_STORAGE_KEY = 'justice-ledger.publication-candidates';

    private readonly supabase = inject(SupabaseService).supabaseClient;
    private readonly reportStorageKey = IntakeService.DEMO_REPORT_STORAGE_KEY;
    private readonly companionStorageKey = IntakeService.DEMO_COMPANION_STORAGE_KEY;

    readonly telemetry = signal<ReviewerModerationTelemetry>({
        queuePhase: 'idle',
        detailPhase: 'idle',
        liveReadStatus: 'idle',
        liveWriteStatus: 'idle',
        fallbackDisabled: true,
        completedPhases: [],
        completedWritePhases: [],
        publicationReady: false,
    });
    readonly queue = signal<ReviewerModerationQueueItem[]>([]);
    readonly selectedCase = signal<ReviewerCaseView | null>(null);
    readonly currentStatus = computed(() => this.selectedCase()?.moderation.status);
    readonly publicationReady = computed(() => !!this.selectedCase()?.publicationCandidate);

    async loadQueue(): Promise<ReviewerModerationQueueItem[]> {
        this.telemetry.update((state) => ({
            ...state,
            queuePhase: 'loading',
            lastAction: 'load-queue',
            message: undefined,
            operatorDiagnostic: undefined,
            operatorDiagnosticMetadata: undefined,
            blockingPhase: undefined,
            completedPhases: [],
            source: 'supabase',
            fallbackDisabled: true,
            liveReadStatus: 'loading',
        }));

        try {
            const payload = await this.readReviewerDatasetFromSupabase();
            const cases = payload.reports.map((report) => this.composeCaseView(
                report,
                payload.companions,
                payload.moderationRows,
                payload.publicationRows,
            ));
            const queueItems = cases.map((caseView) => this.toQueueItem(caseView));

            this.queue.set(queueItems);
            this.telemetry.update((state) => ({
                ...state,
                queuePhase: 'success',
                liveReadStatus: 'success',
                source: 'supabase',
                fallbackDisabled: true,
                completedPhases: [...payload.completedPhases],
                blockingPhase: undefined,
                publicationReady: state.publicationReady,
                message: queueItems.length ? undefined : 'No hay casos en la cola de moderación.',
                operatorDiagnostic: queueItems.length
                    ? 'Reviewer live read completed from Supabase across intake reports, companions, moderation records, and publication candidates.'
                    : 'Reviewer live read completed from Supabase but returned no moderation cases.',
                operatorDiagnosticMetadata: {
                    dependency: 'reviewer-live-read',
                    reason: queueItems.length ? 'live-read-succeeded' : 'live-read-empty',
                    status: 'success',
                    action: 'load-queue',
                },
            }));

            return queueItems;
        } catch (error) {
            this.queue.set([]);
            this.telemetry.update((state) => ({
                ...state,
                queuePhase: 'error',
                liveReadStatus: 'blocked',
                source: 'supabase',
                fallbackDisabled: true,
                currentStatus: undefined,
                publicationReady: false,
                message: this.messageForReadError(error, 'queue'),
                operatorDiagnostic: this.operatorDiagnosticForReadError(error),
                operatorDiagnosticMetadata: this.operatorDiagnosticMetadataForReadError(error, 'load-queue'),
                completedPhases: this.extractCompletedPhases(error),
                blockingPhase: this.extractBlockingPhase(error),
            }));
            throw error;
        }
    }

    async loadCase(caseToken: string): Promise<ReviewerCaseView> {
        this.telemetry.update((state) => ({
            ...state,
            detailPhase: 'loading',
            selectedCaseToken: caseToken,
            lastAction: 'load-case',
            message: undefined,
            operatorDiagnostic: undefined,
            operatorDiagnosticMetadata: undefined,
            blockingPhase: undefined,
            completedPhases: [],
            source: 'supabase',
            fallbackDisabled: true,
            liveReadStatus: 'loading',
        }));

        try {
            const caseView = await this.readCaseViewFromSupabase(caseToken);
            this.selectedCase.set(caseView);
            this.telemetry.update((state) => ({
                ...state,
                detailPhase: 'success',
                liveReadStatus: 'success',
                source: 'supabase',
                fallbackDisabled: true,
                currentStatus: caseView.moderation.status,
                publicationReady: !!caseView.publicationCandidate,
                operatorDiagnostic: `Reviewer live read completed for case ${caseToken}.`,
                operatorDiagnosticMetadata: {
                    dependency: 'reviewer-live-read',
                    reason: 'live-read-succeeded',
                    status: 'success',
                    action: 'load-case',
                    selectedCaseToken: caseToken,
                },
            }));

            return caseView;
        } catch (error) {
            this.selectedCase.set(null);
            this.telemetry.update((state) => ({
                ...state,
                detailPhase: 'error',
                liveReadStatus: 'blocked',
                source: 'supabase',
                fallbackDisabled: true,
                currentStatus: undefined,
                publicationReady: false,
                message: this.messageForReadError(error, 'detail'),
                operatorDiagnostic: this.operatorDiagnosticForReadError(error),
                operatorDiagnosticMetadata: this.operatorDiagnosticMetadataForReadError(error, 'load-case'),
                completedPhases: this.extractCompletedPhases(error),
                blockingPhase: this.extractBlockingPhase(error),
            }));
            throw error;
        }
    }

    async updateModerationStatus(
        caseToken: string,
        status: ReviewerModerationStatus,
        options: { reviewerNotes?: string; corroborationSummary?: string } = {},
    ): Promise<ReviewerModerationRecord> {
        const context = await this.requireWriteContext(caseToken, 'update-status');
        const now = new Date().toISOString();
        const nextRecord: ReviewerModerationRecord = {
            ...context.caseView.moderation,
            status,
            reviewerNotes: options.reviewerNotes ?? context.caseView.moderation.reviewerNotes,
            corroborationSummary: options.corroborationSummary ?? context.caseView.moderation.corroborationSummary,
            lastActionAt: now,
            updatedAt: now,
        };

        try {
            const writeResult = await this.persistModerationLive(context.caseView.caseToken, nextRecord);
            await this.refreshReviewerStateAfterWrite(context.caseView.caseToken, context.action, writeResult);
            return writeResult.record;
        } catch (error) {
            this.applyWriteFailureTelemetry(error, context.action, caseToken);
            throw error;
        }
    }

    async savePublicationCandidate(caseToken: string, draft: PublicationCandidateDraft): Promise<PublicationCandidateRecord> {
        const context = await this.requireWriteContext(caseToken, 'save-publication-candidate');
        const now = new Date().toISOString();
        const current = context.caseView.publicationCandidate;
        const nextCandidate: PublicationCandidateRecord = {
            id: current?.id ?? `publication-${context.caseView.reportId}`,
            reportId: context.caseView.reportId,
            caseToken: context.caseView.caseToken,
            actorDisplayName: draft.actorDisplayName.trim(),
            actorRole: draft.actorRole?.trim() || undefined,
            incidentSummary: draft.incidentSummary.trim(),
            cityRegion: draft.cityRegion?.trim() || undefined,
            tags: [...new Set((draft.tags ?? []).map((tag) => tag.trim()).filter(Boolean))],
            sourceReportIds: current?.sourceReportIds?.length ? [...current.sourceReportIds] : [context.caseView.reportId],
            sourceCaseTokens: current?.sourceCaseTokens?.length ? [...current.sourceCaseTokens] : [context.caseView.caseToken],
            reviewStatus: this.reviewStatusForModeration(context.caseView.moderation.status),
            createdAt: current?.createdAt ?? now,
            updatedAt: now,
        };

        const moderationStatus = this.moderationStatusForPublication(nextCandidate.reviewStatus);
        const nextModeration: ReviewerModerationRecord = {
            ...context.caseView.moderation,
            status: moderationStatus,
            publicationCandidateId: nextCandidate.id,
            lastActionAt: now,
            updatedAt: now,
        };

        try {
            const writeResult = await this.persistPublicationCandidateLive(context.caseView.caseToken, nextCandidate, nextModeration);
            await this.refreshReviewerStateAfterWrite(context.caseView.caseToken, context.action, writeResult);
            return writeResult.publicationCandidate;
        } catch (error) {
            this.applyWriteFailureTelemetry(error, context.action, caseToken);
            throw error;
        }
    }

    private async requireWriteContext(caseToken: string, action: ReviewerWriteAction): Promise<ReviewerWriteContext> {
        this.telemetry.update((state) => ({
            ...state,
            detailPhase: 'loading',
            selectedCaseToken: caseToken,
            lastAction: action,
            liveWriteStatus: 'saving',
            writeSource: 'supabase',
            fallbackDisabled: true,
            completedWritePhases: [],
            blockingPhase: undefined,
            message: undefined,
            operatorDiagnostic: undefined,
            operatorDiagnosticMetadata: undefined,
        }));

        this.ensureLiveWriteReady(caseToken);

        const existingCase = this.selectedCase()?.caseToken === caseToken
            ? this.selectedCase()
            : await this.loadCase(caseToken);

        if (!existingCase) {
            throw new Error(`No moderation case found for token ${caseToken}.`);
        }

        return {
            caseView: existingCase,
            action,
        };
    }

    private async refreshReviewerStateAfterWrite(
        caseToken: string,
        action: ReviewerWriteAction,
        writeResult: ReviewerWriteTelemetrySuccess & { record?: ReviewerModerationRecord; publicationCandidate?: PublicationCandidateRecord },
    ) {
        const completedWritePhases = [...writeResult.completedWritePhases];

        try {
            const refreshedCase = await this.readCaseViewFromSupabase(caseToken);
            completedWritePhases.push('post-write-case-readback');
            this.selectedCase.set(refreshedCase);

            const refreshedQueue = await this.readQueueItemsFromSupabase();
            completedWritePhases.push('post-write-queue-readback');
            this.queue.set(refreshedQueue);

            this.telemetry.update((state) => ({
                ...state,
                detailPhase: 'success',
                queuePhase: refreshedQueue.length ? 'success' : state.queuePhase,
                liveReadStatus: 'success',
                liveWriteStatus: 'success',
                source: 'supabase',
                writeSource: 'supabase',
                fallbackDisabled: true,
                completedWritePhases,
                blockingPhase: undefined,
                currentStatus: refreshedCase.moderation.status,
                publicationReady: !!refreshedCase.publicationCandidate,
                lastAction: action,
                message: undefined,
                operatorDiagnostic: writeResult.operatorDiagnostic,
                operatorDiagnosticMetadata: {
                    ...writeResult.operatorDiagnosticMetadata,
                    completedWritePhases,
                    action,
                    selectedCaseToken: caseToken,
                },
            }));
        } catch (error) {
            throw this.createWriteError(
                'post-write-case-readback',
                completedWritePhases,
                error instanceof Error ? error.message : 'post-write-readback-failed',
                `Reviewer live write partially succeeded for case ${caseToken}, but post-write readback could not confirm persisted state through the reviewer live-read seam.`,
                'reviewer-live-read',
                'Reviewer live write succeeded before post-write readback was blocked.',
                'partial',
                caseToken,
                error,
            );
        }
    }

    private async persistModerationLive(caseToken: string, record: ReviewerModerationRecord): Promise<ReviewerWriteTelemetrySuccess & { record: ReviewerModerationRecord }> {
        const completedWritePhases: ReviewerLiveWritePhase[] = ['supabase-readiness'];
        const persistedRecord = await this.writeModerationRecord(record, completedWritePhases, caseToken);

        return {
            writeStatus: 'success',
            record: persistedRecord,
            completedWritePhases,
            operatorDiagnostic: `Reviewer live write succeeded for moderation status on case ${caseToken}. Completed phases: ${completedWritePhases.join(', ')}. Demo/local fallback disabled.`,
            operatorDiagnosticMetadata: {
                dependency: 'reviewer_moderation_records',
                reason: 'live-write-succeeded',
                redactedCause: 'Reviewer moderation status persisted through the live Supabase path.',
                status: 'success',
                failedPhase: undefined,
            },
        };
    }

    private async persistPublicationCandidateLive(
        caseToken: string,
        candidate: PublicationCandidateRecord,
        moderation: ReviewerModerationRecord,
    ): Promise<ReviewerWriteTelemetrySuccess & { publicationCandidate: PublicationCandidateRecord; record: ReviewerModerationRecord }> {
        const completedWritePhases: ReviewerLiveWritePhase[] = ['supabase-readiness'];
        const persistedCandidate = await this.writePublicationCandidate(candidate, completedWritePhases, caseToken);
        const persistedModeration = await this.writeModerationRecord(
            {
                ...moderation,
                publicationCandidateId: persistedCandidate.id,
            },
            completedWritePhases,
            caseToken,
        );

        return {
            writeStatus: 'success',
            publicationCandidate: persistedCandidate,
            record: persistedModeration,
            completedWritePhases,
            operatorDiagnostic: `Reviewer live write succeeded for publication candidate on case ${caseToken}. Completed phases: ${completedWritePhases.join(', ')}. Demo/local fallback disabled.`,
            operatorDiagnosticMetadata: {
                dependency: 'publication_candidates',
                reason: 'live-write-succeeded',
                redactedCause: 'Reviewer publication candidate and linked moderation state persisted through the live Supabase path.',
                status: 'success',
                failedPhase: undefined,
            },
        };
    }

    private ensureLiveWriteReady(caseToken: string) {
        if (!this.hasConfiguredSupabase()) {
            throw this.createWriteError(
                'supabase-readiness',
                [],
                'missing-config',
                `Reviewer live write for case ${caseToken} requires valid Supabase configuration and does not fall back to demo/local storage.`,
                'supabase',
                'Reviewer live write is blocked because Supabase configuration is missing.',
                'blocked',
                caseToken,
            );
        }

        if (!this.supabase) {
            throw this.createWriteError(
                'supabase-readiness',
                [],
                'missing-client',
                `Reviewer live write for case ${caseToken} requires an available Supabase client and does not fall back to demo/local storage.`,
                'supabase',
                'Reviewer live write is blocked because the Supabase client is unavailable.',
                'blocked',
                caseToken,
            );
        }
    }

    private async writeModerationRecord(
        record: ReviewerModerationRecord,
        completedWritePhases: ReviewerLiveWritePhase[],
        caseToken: string,
    ): Promise<ReviewerModerationRecord> {
        const row = this.toModerationRow(record);
        const writeResult = await this.supabase!
            .from('reviewer_moderation_records')
            .upsert(row, { onConflict: 'report_id' })
            .select('*')
            .single();

        if (writeResult.error || !writeResult.data) {
            throw this.createWriteError(
                'reviewer-moderation-records-write',
                completedWritePhases,
                writeResult.error?.message ?? 'reviewer-moderation-write-failed',
                `Reviewer live write could not persist reviewer_moderation_records for case ${caseToken}.`,
                'reviewer_moderation_records',
                'Reviewer moderation status did not persist to the live reviewer_moderation_records table.',
                completedWritePhases.length > 1 ? 'partial' : 'blocked',
                caseToken,
                writeResult.error,
            );
        }

        completedWritePhases.push('reviewer-moderation-records-write');
        const persisted = this.fromModerationRow(writeResult.data as DemoModerationRow);
        const readbackResult = await this.supabase!
            .from('reviewer_moderation_records')
            .select('*')
            .eq('report_id', record.reportId)
            .single();

        if (readbackResult.error || !readbackResult.data) {
            throw this.createWriteError(
                'reviewer-moderation-records-readback',
                completedWritePhases,
                readbackResult.error?.message ?? 'reviewer-moderation-readback-failed',
                `Reviewer live write persisted reviewer_moderation_records for case ${caseToken}, but moderation readback could not confirm the saved row.`,
                'reviewer_moderation_records',
                'Reviewer moderation status write completed before live readback confirmation failed.',
                'partial',
                caseToken,
                readbackResult.error,
            );
        }

        completedWritePhases.push('reviewer-moderation-records-readback');
        return this.fromModerationRow(readbackResult.data as DemoModerationRow) ?? persisted;
    }

    private async writePublicationCandidate(
        record: PublicationCandidateRecord,
        completedWritePhases: ReviewerLiveWritePhase[],
        caseToken: string,
    ): Promise<PublicationCandidateRecord> {
        const row = this.toPublicationRow(record);
        const writeResult = await this.supabase!
            .from('publication_candidates')
            .upsert(row, { onConflict: 'report_id' })
            .select('*')
            .single();

        if (writeResult.error || !writeResult.data) {
            throw this.createWriteError(
                'publication-candidates-write',
                completedWritePhases,
                writeResult.error?.message ?? 'publication-candidate-write-failed',
                `Reviewer live write could not persist publication_candidates for case ${caseToken}.`,
                'publication_candidates',
                'Reviewer publication candidate did not persist to the live publication_candidates table.',
                completedWritePhases.length > 1 ? 'partial' : 'blocked',
                caseToken,
                writeResult.error,
            );
        }

        completedWritePhases.push('publication-candidates-write');
        const persisted = this.fromPublicationRow(writeResult.data as DemoPublicationCandidateRow);
        const readbackResult = await this.supabase!
            .from('publication_candidates')
            .select('*')
            .eq('report_id', record.reportId)
            .single();

        if (readbackResult.error || !readbackResult.data) {
            throw this.createWriteError(
                'publication-candidates-readback',
                completedWritePhases,
                readbackResult.error?.message ?? 'publication-candidate-readback-failed',
                `Reviewer live write persisted publication_candidates for case ${caseToken}, but publication readback could not confirm the saved row.`,
                'publication_candidates',
                'Reviewer publication candidate write completed before live readback confirmation failed.',
                'partial',
                caseToken,
                readbackResult.error,
            );
        }

        completedWritePhases.push('publication-candidates-readback');
        return this.fromPublicationRow(readbackResult.data as DemoPublicationCandidateRow) ?? persisted;
    }

    private applyWriteFailureTelemetry(error: unknown, action: ReviewerWriteAction, caseToken: string) {
        const writeError = error as ReviewerWriteError;
        const status = writeError.writeStatus ?? 'blocked';
        const blockingPhase = writeError.blockingPhase;
        const completedWritePhases = Array.isArray(writeError.completedWritePhases) ? [...writeError.completedWritePhases] : [];
        const hasPartialPersistence = status === 'partial';

        this.telemetry.update((state) => ({
            ...state,
            detailPhase: 'error',
            liveWriteStatus: status,
            writeSource: 'supabase',
            fallbackDisabled: true,
            completedWritePhases,
            blockingPhase,
            selectedCaseToken: caseToken,
            message: this.messageForWriteError(writeError, action),
            operatorDiagnostic: this.operatorDiagnosticForWriteError(writeError, action),
            operatorDiagnosticMetadata: {
                dependency: writeError.dependency,
                reason: writeError.message,
                redactedCause: writeError.redactedCause,
                status,
                action,
                failedPhase: blockingPhase,
                completedWritePhases,
                selectedCaseToken: caseToken,
            },
            publicationReady: hasPartialPersistence ? state.publicationReady : false,
            currentStatus: hasPartialPersistence ? state.currentStatus : undefined,
            lastAction: action,
        }));
    }

    private async readReviewerDatasetFromSupabase(): Promise<ReviewerLiveReadPayload> {
        if (!this.hasConfiguredSupabase()) {
            throw this.createReadError(
                'supabase-readiness',
                [],
                'missing-config',
                'Reviewer live-read requires valid Supabase configuration and does not fall back to demo/local storage.',
            );
        }

        if (!this.supabase) {
            throw this.createReadError(
                'supabase-readiness',
                [],
                'missing-client',
                'Supabase client is unavailable even though reviewer live-read is expected.',
            );
        }

        const completedPhases: ReviewerLiveReadPhase[] = ['supabase-readiness'];
        const reportsResult = await this.supabase.from('intake_reports').select('*').order('submitted_at', { ascending: false });
        if (reportsResult.error) {
            throw this.createReadError(
                'intake-reports-read',
                completedPhases,
                reportsResult.error.message,
                'Reviewer live-read could not read intake_reports from Supabase.',
                'intake_reports',
                reportsResult.error,
            );
        }
        completedPhases.push('intake-reports-read');

        const companionsResult = await this.supabase.from('intake_report_companions').select('*');
        if (companionsResult.error) {
            throw this.createReadError(
                'intake-report-companions-read',
                completedPhases,
                companionsResult.error.message,
                'Reviewer live-read could not read intake_report_companions from Supabase.',
                'intake_report_companions',
                companionsResult.error,
            );
        }
        completedPhases.push('intake-report-companions-read');

        const moderationResult = await this.supabase.from('reviewer_moderation_records').select('*');
        if (moderationResult.error) {
            throw this.createReadError(
                'reviewer-moderation-records-read',
                completedPhases,
                moderationResult.error.message,
                'Reviewer live-read could not read reviewer_moderation_records from Supabase.',
                'reviewer_moderation_records',
                moderationResult.error,
            );
        }
        completedPhases.push('reviewer-moderation-records-read');

        const publicationResult = await this.supabase.from('publication_candidates').select('*');
        if (publicationResult.error) {
            throw this.createReadError(
                'publication-candidates-read',
                completedPhases,
                publicationResult.error.message,
                'Reviewer live-read could not read publication_candidates from Supabase.',
                'publication_candidates',
                publicationResult.error,
            );
        }
        completedPhases.push('publication-candidates-read');

        return {
            reports: (reportsResult.data ?? []) as DemoIntakeReportRow[],
            companions: (companionsResult.data ?? []) as DemoIntakeCompanionRow[],
            moderationRows: (moderationResult.data ?? []) as DemoModerationRow[],
            publicationRows: (publicationResult.data ?? []) as DemoPublicationCandidateRow[],
            completedPhases,
        };
    }

    private async readCaseViewFromSupabase(caseToken: string): Promise<ReviewerCaseView> {
        const payload = await this.readReviewerDatasetFromSupabase();
        const caseView = payload.reports
            .map((report) => this.composeCaseView(report, payload.companions, payload.moderationRows, payload.publicationRows))
            .find((item) => item.caseToken === caseToken);

        if (!caseView) {
            throw this.createReadError(
                'publication-candidates-read',
                payload.completedPhases,
                'missing-case',
                `Reviewer live read returned no case for token ${caseToken}.`,
            );
        }

        this.telemetry.update((state) => ({
            ...state,
            completedPhases: [...payload.completedPhases],
            blockingPhase: undefined,
        }));

        return caseView;
    }

    private async readQueueItemsFromSupabase(): Promise<ReviewerModerationQueueItem[]> {
        const payload = await this.readReviewerDatasetFromSupabase();
        const queueItems = payload.reports
            .map((report) => this.composeCaseView(report, payload.companions, payload.moderationRows, payload.publicationRows))
            .map((caseView) => this.toQueueItem(caseView));

        this.telemetry.update((state) => ({
            ...state,
            completedPhases: [...payload.completedPhases],
            blockingPhase: undefined,
        }));

        return queueItems;
    }

    private composeCaseView(
        report: DemoIntakeReportRow,
        companions: DemoIntakeCompanionRow[],
        moderationRows: DemoModerationRow[],
        publicationRows: DemoPublicationCandidateRow[],
    ): ReviewerCaseView {
        const companion = companions.find((item) => item.report_id === report.id || item.case_token === report.case_token);
        const moderationRow = moderationRows.find((item) => item.report_id === report.id || item.case_token === report.case_token);
        const publicationRow = publicationRows.find((item) => item.report_id === report.id || item.case_token === report.case_token);
        const publicationCandidate = publicationRow ? this.fromPublicationRow(publicationRow) : undefined;
        const moderation = moderationRow
            ? this.fromModerationRow(moderationRow)
            : this.createDefaultModerationRecord(report, publicationCandidate);

        return {
            reportId: report.id,
            caseToken: report.case_token,
            core: this.mapCoreRecord(report),
            companions: companion ? this.mapCompanionRecord(companion) : undefined,
            moderation,
            publicationCandidate,
        };
    }

    private createDefaultModerationRecord(
        report: DemoIntakeReportRow,
        publicationCandidate?: PublicationCandidateRecord,
    ): ReviewerModerationRecord {
        const defaultStatus = publicationCandidate?.reviewStatus ?? 'new-intake';

        return {
            id: `moderation-${report.id}`,
            reportId: report.id,
            caseToken: report.case_token,
            status: defaultStatus,
            lastActionAt: report.submitted_at,
            createdAt: report.submitted_at,
            updatedAt: report.submitted_at,
            publicationCandidateId: publicationCandidate?.id,
        };
    }

    private mapCoreRecord(report: DemoIntakeReportRow): ReviewerCaseCoreRecord {
        return {
            id: report.id,
            caseToken: report.case_token,
            submittedAt: report.submitted_at,
            status: report.status,
            locale: report.locale,
            report: {
                incidentDate: report.incident_date,
                incidentLocation: report.incident_location,
                incidentType: report.incident_type,
                peopleInvolved: report.people_involved,
                contactPreference: report.contact_preference,
                narrative: report.narrative,
            },
        };
    }

    private mapCompanionRecord(companion: DemoIntakeCompanionRow): ReviewerCaseCompanionRecord {
        return {
            id: companion.id,
            reportId: companion.report_id,
            caseToken: companion.case_token,
            submittedAt: companion.submitted_at,
            confidentialContact: companion.confidential_contact ?? undefined,
            evidence: companion.evidence ?? [],
        };
    }

    private toQueueItem(caseView: ReviewerCaseView): ReviewerModerationQueueItem {
        return {
            reportId: caseView.reportId,
            caseToken: caseView.caseToken,
            submittedAt: caseView.core.submittedAt,
            incidentType: caseView.core.report.incidentType,
            incidentDate: caseView.core.report.incidentDate,
            incidentLocation: caseView.core.report.incidentLocation,
            status: caseView.moderation.status,
            statusLabel: this.labelForStatus(caseView.moderation.status),
            publicationReady: !!caseView.publicationCandidate,
        };
    }

    private reviewStatusForModeration(status: ReviewerModerationStatus): PublicationCandidateRecord['reviewStatus'] {
        if (status === 'published' || status === 'withheld' || status === 'removed') {
            return status;
        }

        return 'ready-for-publication';
    }

    private requiresPublicationCandidate(status: ReviewerModerationStatus): boolean {
        return status === 'ready-for-publication' || status === 'published';
    }

    private moderationStatusForPublication(status: PublicationCandidateRecord['reviewStatus']): ReviewerModerationStatus {
        return status === 'published' || status === 'withheld' || status === 'removed'
            ? status
            : 'ready-for-publication';
    }

    private labelForStatus(status: ReviewerModerationStatus): string {
        return REVIEWER_MODERATION_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status;
    }

    private toModerationRow(record: ReviewerModerationRecord): DemoModerationRow {
        return {
            id: record.id,
            report_id: record.reportId,
            case_token: record.caseToken,
            status: record.status,
            reviewer_notes: record.reviewerNotes ?? null,
            corroboration_summary: record.corroborationSummary ?? null,
            last_action_at: record.lastActionAt,
            created_at: record.createdAt,
            updated_at: record.updatedAt,
            publication_candidate_id: record.publicationCandidateId ?? null,
        };
    }

    private fromModerationRow(row: DemoModerationRow): ReviewerModerationRecord {
        return {
            id: row.id,
            reportId: row.report_id,
            caseToken: row.case_token,
            status: row.status,
            reviewerNotes: row.reviewer_notes ?? undefined,
            corroborationSummary: row.corroboration_summary ?? undefined,
            lastActionAt: row.last_action_at,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            publicationCandidateId: row.publication_candidate_id ?? undefined,
        };
    }

    private toPublicationRow(record: PublicationCandidateRecord): DemoPublicationCandidateRow {
        return {
            id: record.id,
            report_id: record.reportId,
            case_token: record.caseToken,
            actor_display_name: record.actorDisplayName,
            actor_role: record.actorRole ?? null,
            incident_summary: record.incidentSummary,
            city_region: record.cityRegion ?? null,
            tags: record.tags,
            source_report_ids: record.sourceReportIds,
            source_case_tokens: record.sourceCaseTokens,
            review_status: record.reviewStatus,
            created_at: record.createdAt,
            updated_at: record.updatedAt,
        };
    }

    private fromPublicationRow(row: DemoPublicationCandidateRow): PublicationCandidateRecord {
        return {
            id: row.id,
            reportId: row.report_id,
            caseToken: row.case_token,
            actorDisplayName: row.actor_display_name,
            actorRole: row.actor_role ?? undefined,
            incidentSummary: row.incident_summary,
            cityRegion: row.city_region ?? undefined,
            tags: row.tags ?? [],
            sourceReportIds: row.source_report_ids ?? [row.report_id],
            sourceCaseTokens: row.source_case_tokens ?? [row.case_token],
            reviewStatus: row.review_status,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        };
    }

    private readDemoRows<T>(storageKey: string): T[] {
        if (typeof localStorage === 'undefined') {
            return [];
        }

        return JSON.parse(localStorage.getItem(storageKey) ?? '[]') as T[];
    }

    private hasConfiguredSupabase(): boolean {
        return ![environment.SUPABASE.SUPABASE_URL, environment.SUPABASE.SUPABASE_KEY].some((value) =>
            !value || value.startsWith('YOUR-')
        );
    }

    private messageForReadError(error: unknown, scope: 'queue' | 'detail'): string {
        const blockingPhase = this.extractBlockingPhase(error);

        if (blockingPhase === 'supabase-readiness') {
            return scope === 'queue'
                ? 'No pudimos cargar la cola del canal en vivo. La ruta principal requiere Supabase y no usa almacenamiento demo/local como reemplazo silencioso.'
                : 'No pudimos cargar este caso desde el canal en vivo. La ruta principal requiere Supabase y no usa almacenamiento demo/local como reemplazo silencioso.';
        }

        return scope === 'queue'
            ? 'No pudimos cargar la cola del canal en vivo porque una dependencia de lectura quedó bloqueada.'
            : 'No pudimos cargar este caso desde el canal en vivo porque una dependencia de lectura quedó bloqueada.';
    }

    private messageForWriteError(error: ReviewerWriteError, action: ReviewerWriteAction): string {
        if (error.blockingPhase === 'supabase-readiness') {
            return action === 'update-status'
                ? 'No pudimos guardar el estado de moderación en el canal en vivo. La ruta principal requiere Supabase y no usa almacenamiento demo/local como reemplazo silencioso.'
                : 'No pudimos guardar el candidato de publicación en el canal en vivo. La ruta principal requiere Supabase y no usa almacenamiento demo/local como reemplazo silencioso.';
        }

        if (error.writeStatus === 'partial') {
            return action === 'update-status'
                ? 'La escritura de moderación avanzó parcialmente, pero una fase posterior no pudo confirmar o completar la persistencia en vivo.'
                : 'La escritura del candidato de publicación avanzó parcialmente, pero una fase posterior no pudo confirmar o completar la persistencia en vivo.';
        }

        return action === 'update-status'
            ? 'No pudimos guardar el estado de moderación porque una dependencia de escritura en vivo quedó bloqueada.'
            : 'No pudimos guardar el candidato de publicación porque una dependencia de escritura en vivo quedó bloqueada.';
    }

    private operatorDiagnosticForReadError(error: unknown): string {
        const blockingPhase = this.extractBlockingPhase(error) ?? 'unknown';
        const completed = this.extractCompletedPhases(error);
        const dependency = this.extractDependency(error) ?? 'unknown';
        const reason = error instanceof Error ? error.message : 'unknown-error';

        return `Reviewer live-read blocked at ${blockingPhase} (${dependency}). Completed phases: ${completed.length ? completed.join(', ') : 'none'}. Demo/local fallback disabled. Root cause: ${reason}`;
    }

    private operatorDiagnosticForWriteError(error: ReviewerWriteError, action: ReviewerWriteAction): string {
        const blockingPhase = error.blockingPhase ?? 'unknown';
        const completed = error.completedWritePhases ?? [];
        const dependency = error.dependency ?? 'unknown';
        const reason = error.message ?? 'unknown-error';
        const outcome = error.writeStatus === 'partial' ? 'partially succeeded before blocking' : 'was blocked';

        return `Reviewer live write ${outcome} at ${blockingPhase} (${dependency}) during ${action}. Completed phases: ${completed.length ? completed.join(', ') : 'none'}. Demo/local fallback disabled. Root cause: ${reason}`;
    }

    private operatorDiagnosticMetadataForReadError(
        error: unknown,
        action: 'load-queue' | 'load-case',
    ): ReviewerModerationTelemetry['operatorDiagnosticMetadata'] {
        return {
            dependency: this.extractDependency(error),
            reason: error instanceof Error ? error.message : 'unknown-error',
            redactedCause: this.extractDependency(error)
                ? `Dependency ${this.extractDependency(error)} blocked reviewer live-read.`
                : 'Reviewer live-read was blocked before dependency attribution completed.',
            status: 'blocked',
            action,
            failedPhase: this.extractBlockingPhase(error),
            selectedCaseToken: this.telemetry().selectedCaseToken,
        };
    }

    private extractBlockingPhase(error: unknown): ReviewerModerationTelemetry['blockingPhase'] {
        return error instanceof Error
            ? (error as Error & { blockingPhase?: ReviewerModerationTelemetry['blockingPhase'] }).blockingPhase
            : undefined;
    }

    private extractCompletedPhases(error: unknown): ReviewerLiveReadPhase[] {
        return error instanceof Error && Array.isArray((error as Error & { completedPhases?: ReviewerLiveReadPhase[] }).completedPhases)
            ? [...(error as Error & { completedPhases: ReviewerLiveReadPhase[] }).completedPhases]
            : [];
    }

    private extractDependency(error: unknown): string | undefined {
        return error instanceof Error
            ? (error as Error & { dependency?: string }).dependency
            : undefined;
    }

    private createReadError(
        blockingPhase: ReviewerLiveReadPhase,
        completedPhases: ReviewerLiveReadPhase[],
        reason: string,
        operatorDiagnostic: string,
        dependency?: string,
        cause?: unknown,
    ): Error {
        const error = new Error(reason);
        (error as Error & { blockingPhase: ReviewerLiveReadPhase }).blockingPhase = blockingPhase;
        (error as Error & { completedPhases: ReviewerLiveReadPhase[] }).completedPhases = [...completedPhases];
        (error as Error & { dependency?: string }).dependency = dependency;
        (error as Error & { operatorDiagnostic: string }).operatorDiagnostic = operatorDiagnostic;
        if (cause) {
            (error as Error & { cause: unknown }).cause = cause;
        }
        return error;
    }

    private createWriteError(
        blockingPhase: ReviewerLiveWritePhase,
        completedWritePhases: ReviewerLiveWritePhase[],
        reason: string,
        operatorDiagnostic: string,
        dependency: string,
        redactedCause: string,
        writeStatus: 'blocked' | 'partial',
        selectedCaseToken: string,
        cause?: unknown,
    ): ReviewerWriteError {
        const error = new Error(reason) as ReviewerWriteError;
        error.blockingPhase = blockingPhase;
        error.completedWritePhases = [...completedWritePhases];
        error.dependency = dependency;
        error.operatorDiagnostic = operatorDiagnostic;
        error.redactedCause = redactedCause;
        error.writeStatus = writeStatus;
        error.selectedCaseToken = selectedCaseToken;
        if (cause) {
            (error as ReviewerWriteError & { cause: unknown }).cause = cause;
        }
        return error;
    }
}
