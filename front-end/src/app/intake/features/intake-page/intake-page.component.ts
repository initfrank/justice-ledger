import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IntakeService } from '../../data-access/intake.service';
import {
  IntakeConfidentialContact,
  IntakeEvidenceDraft,
  IntakeSubmissionResult,
} from '../../models/intake-report.model';

@Component({
  selector: 'app-intake-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './intake-page.component.html',
  styleUrl: './intake-page.component.css'
})
export default class IntakePageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly intakeService = inject(IntakeService);

  protected readonly incidentTypes = [
    'Detención o amenaza policial',
    'Violencia física',
    'Acoso o intimidación',
    'Desalojo o desplazamiento',
    'Otra violación de derechos'
  ];

  protected readonly contactPreferences = [
    'No deseo contacto adicional por ahora',
    'Quiero instrucciones para dar seguimiento con mi token',
    'Quiero compartir un canal seguro más adelante'
  ];

  protected readonly confidentialChannelOptions = [
    'Llamada segura',
    'Mensaje de Signal o WhatsApp',
    'Correo electrónico',
    'Solo por medio del token',
    'Otro canal acordado después'
  ];

  protected readonly evidenceKindOptions: IntakeEvidenceDraft['kind'][] = [
    'file',
    'photo',
    'video',
    'audio',
    'document',
    'link',
    'note',
    'other'
  ];

  protected readonly telemetry = this.intakeService.telemetry;
  protected readonly submissionResult = signal<IntakeSubmissionResult | null>(null);
  protected readonly isSubmitting = computed(() => this.telemetry().phase === 'submitting');
  protected readonly contactSectionOpen = signal(false);
  protected readonly evidenceSectionOpen = signal(false);
  protected readonly selectedEvidenceFiles = signal<File[]>([]);
  protected readonly evidenceDrafts = signal<IntakeEvidenceDraft[]>([]);
  protected readonly evidenceError = signal<string | null>(null);

  protected readonly intakeForm = this.fb.nonNullable.group({
    incidentDate: ['', Validators.required],
    incidentLocation: ['', [Validators.required, Validators.minLength(4)]],
    incidentType: ['', Validators.required],
    peopleInvolved: ['', [Validators.required, Validators.minLength(4)]],
    contactPreference: ['', Validators.required],
    narrative: ['', [Validators.required, Validators.minLength(40)]],
    confidentialName: [''],
    confidentialPhone: [''],
    confidentialEmail: ['', Validators.email],
    confidentialSafeContactWindow: [''],
    confidentialPreferredChannel: [''],
    confidentialNotes: [''],
    evidenceLinkUrl: [''],
    evidenceLinkDescription: [''],
    evidenceNoteDescription: [''],
  });

  async submit() {
    if (this.intakeForm.invalid || !!this.evidenceError()) {
      this.intakeForm.markAllAsTouched();
      this.intakeService.setValidationErrors(this.collectValidationErrors());
      return;
    }

    try {
      const result = await this.intakeService.submitReport({
        incidentDate: this.intakeForm.controls.incidentDate.getRawValue(),
        incidentLocation: this.intakeForm.controls.incidentLocation.getRawValue(),
        incidentType: this.intakeForm.controls.incidentType.getRawValue(),
        peopleInvolved: this.intakeForm.controls.peopleInvolved.getRawValue(),
        contactPreference: this.intakeForm.controls.contactPreference.getRawValue(),
        narrative: this.intakeForm.controls.narrative.getRawValue(),
        confidentialContact: this.buildConfidentialContact(),
        evidence: this.evidenceDrafts(),
      });
      this.submissionResult.set(result);
      this.intakeForm.disable();

    } catch (error) {
      console.error('Error submitting intake report:', error);
    }
  }

  protected handleEvidenceFiles(event: Event) {
    const input = event.target as HTMLInputElement | null;
    const files = Array.from(input?.files ?? []);

    if (!files.length) {
      return;
    }

    const nextFiles = [...this.selectedEvidenceFiles(), ...files];
    const fileDrafts = files.map((file) => this.mapFileToDraft(file));

    this.selectedEvidenceFiles.set(nextFiles);
    this.evidenceDrafts.set([...this.evidenceDrafts(), ...fileDrafts]);
    this.evidenceError.set(null);

    if (input) {
      input.value = '';
    }
  }

  protected addEvidenceLink() {
    const sourceUrl = this.intakeForm.controls.evidenceLinkUrl.getRawValue().trim();
    const description = this.intakeForm.controls.evidenceLinkDescription.getRawValue().trim();

    if (!sourceUrl) {
      this.evidenceError.set('Agrega un enlace válido antes de incorporarlo al reporte.');
      return;
    }

    let normalizedUrl: string;

    try {
      normalizedUrl = new URL(sourceUrl).toString();
    } catch {
      this.evidenceError.set('Revisa el enlace compartido. Debe incluir http:// o https://.');
      return;
    }

    this.evidenceDrafts.set([
      ...this.evidenceDrafts(),
      {
        clientId: this.generateClientId('link'),
        kind: 'link',
        name: this.humanizeUrl(normalizedUrl),
        sourceUrl: normalizedUrl,
        description: description || undefined,
      },
    ]);

    this.evidenceError.set(null);
    this.intakeForm.patchValue({
      evidenceLinkUrl: '',
      evidenceLinkDescription: '',
    });
  }

  protected addEvidenceNote() {
    const description = this.intakeForm.controls.evidenceNoteDescription.getRawValue().trim();

    if (!description) {
      this.evidenceError.set('Describe la referencia o material que el equipo revisor debería solicitar.');
      return;
    }

    this.evidenceDrafts.set([
      ...this.evidenceDrafts(),
      {
        clientId: this.generateClientId('note'),
        kind: 'note',
        name: 'Referencia aportada para revisión',
        description,
      },
    ]);

    this.evidenceError.set(null);
    this.intakeForm.patchValue({ evidenceNoteDescription: '' });
  }

  protected removeEvidence(clientId: string) {
    const currentEvidence = this.evidenceDrafts();
    const removedItem = currentEvidence.find((item) => item.clientId === clientId);

    if (!removedItem) {
      return;
    }

    this.evidenceDrafts.set(currentEvidence.filter((item) => item.clientId !== clientId));

    if (removedItem.kind === 'file' || this.isFileLikeKind(removedItem.kind)) {
      this.selectedEvidenceFiles.set(
        this.selectedEvidenceFiles().filter(
          (file) => !(file.name === removedItem.fileName && file.size === removedItem.sizeBytes)
        )
      );
    }

    if (!this.evidenceDrafts().length) {
      this.evidenceError.set(null);
    }
  }

  protected evidenceKindLabel(kind: IntakeEvidenceDraft['kind']): string {
    switch (kind) {
      case 'file':
        return 'Archivo';
      case 'photo':
        return 'Foto';
      case 'video':
        return 'Video';
      case 'audio':
        return 'Audio';
      case 'document':
        return 'Documento';
      case 'link':
        return 'Enlace';
      case 'note':
        return 'Referencia';
      default:
        return 'Otro material';
    }
  }

  protected formatBytes(sizeBytes?: number): string | null {
    if (!sizeBytes || sizeBytes <= 0) {
      return null;
    }

    if (sizeBytes < 1024) {
      return `${sizeBytes} B`;
    }

    const units = ['KB', 'MB', 'GB'];
    let value = sizeBytes / 1024;
    let unitIndex = 0;

    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex += 1;
    }

    return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`;
  }

  protected fieldError(fieldName: keyof typeof this.intakeForm.controls, fallback: string): string | null {
    const field = this.intakeForm.controls[fieldName];

    if (!field.touched || !field.invalid) {
      return null;
    }

    if (field.hasError('required')) {
      return 'Este campo es obligatorio.';
    }

    if (field.hasError('email')) {
      return 'Escribe un correo válido o deja este campo vacío.';
    }

    if (field.hasError('minlength')) {
      return fallback;
    }

    return 'Revisa este campo antes de continuar.';
  }

  protected toggleContactSection() {
    this.contactSectionOpen.update((value) => !value);
  }

  protected toggleEvidenceSection() {
    this.evidenceSectionOpen.update((value) => !value);
  }

  private collectValidationErrors(): string[] {
    const errors: string[] = [];

    if (this.intakeForm.controls.incidentDate.invalid) {
      errors.push('La fecha del incidente es obligatoria.');
    }

    if (this.intakeForm.controls.incidentLocation.invalid) {
      errors.push('Indica el lugar o la referencia del incidente.');
    }

    if (this.intakeForm.controls.incidentType.invalid) {
      errors.push('Selecciona el tipo de incidente.');
    }

    if (this.intakeForm.controls.peopleInvolved.invalid) {
      errors.push('Describe quién estuvo involucrado.');
    }

    if (this.intakeForm.controls.contactPreference.invalid) {
      errors.push('Indica cómo prefieres dar seguimiento.');
    }

    if (this.intakeForm.controls.narrative.invalid) {
      errors.push('Comparte un relato con suficiente contexto para entender lo ocurrido.');
    }

    if (this.intakeForm.controls.confidentialEmail.invalid) {
      errors.push('Si compartes un correo confidencial, debe tener un formato válido.');
    }

    if (this.evidenceError()) {
      errors.push(this.evidenceError() as string);
    }

    return errors;
  }

  private buildConfidentialContact(): IntakeConfidentialContact | undefined {
    const confidentialContact: IntakeConfidentialContact = {
      name: this.emptyToUndefined(this.intakeForm.controls.confidentialName.getRawValue()),
      phone: this.emptyToUndefined(this.intakeForm.controls.confidentialPhone.getRawValue()),
      email: this.emptyToUndefined(this.intakeForm.controls.confidentialEmail.getRawValue()),
      safeContactWindow: this.emptyToUndefined(this.intakeForm.controls.confidentialSafeContactWindow.getRawValue()),
      preferredChannel: this.emptyToUndefined(this.intakeForm.controls.confidentialPreferredChannel.getRawValue()),
      notes: this.emptyToUndefined(this.intakeForm.controls.confidentialNotes.getRawValue()),
    };

    return Object.values(confidentialContact).some((value) => !!value) ? confidentialContact : undefined;
  }

  private emptyToUndefined(value: string): string | undefined {
    const normalized = value.trim();
    return normalized ? normalized : undefined;
  }

  private mapFileToDraft(file: File): IntakeEvidenceDraft {
    const fileKind = this.detectFileKind(file);

    return {
      clientId: this.generateClientId('file'),
      kind: fileKind,
      name: file.name,
      fileName: file.name,
      mimeType: file.type || undefined,
      sizeBytes: file.size,
      description: `Archivo seleccionado desde este dispositivo (${this.evidenceKindLabel(fileKind).toLowerCase()}).`,
    };
  }

  private detectFileKind(file: File): IntakeEvidenceDraft['kind'] {
    if (file.type.startsWith('image/')) {
      return 'photo';
    }

    if (file.type.startsWith('video/')) {
      return 'video';
    }

    if (file.type.startsWith('audio/')) {
      return 'audio';
    }

    if (file.type === 'application/pdf' || file.type.includes('document') || file.type.includes('text')) {
      return 'document';
    }

    return 'file';
  }

  private humanizeUrl(url: string): string {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  }

  private isFileLikeKind(kind: IntakeEvidenceDraft['kind']): boolean {
    return ['file', 'photo', 'video', 'audio', 'document'].includes(kind);
  }

  private generateClientId(prefix: string): string {
    return `${prefix}-${crypto.randomUUID()}`;
  }
}
