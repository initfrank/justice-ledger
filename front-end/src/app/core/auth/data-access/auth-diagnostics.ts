import { AuthError } from '@supabase/supabase-js';

export type ReviewerAuthReadiness = 'configured' | 'missing-config' | 'client-error';
export type ReviewerAuthOutcome = 'idle' | 'success' | 'missing-config' | 'client-error' | 'invalid-credentials';

export interface ReviewerAuthDiagnostics {
  readiness: ReviewerAuthReadiness;
  outcome: ReviewerAuthOutcome;
  message: string;
  recoverable: boolean;
}

export function createMissingConfigAuthError(): AuthError {
  return new AuthError(
    'La autenticación de revisor no está configurada. Define JL_SUPABASE_URL y JL_SUPABASE_ANON_KEY fuera del código fuente para habilitar el acceso.',
  );
}

export function createClientInitializationAuthError(): AuthError {
  return new AuthError(
    'No se pudo inicializar el cliente de autenticación del revisor. Verifica la configuración local de Supabase e inténtalo de nuevo.',
  );
}

export function createInvalidCredentialsDiagnostics(): ReviewerAuthDiagnostics {
  return {
    readiness: 'configured',
    outcome: 'invalid-credentials',
    message: 'No pudimos iniciar sesión con esas credenciales. Revisa el correo y la contraseña del revisor.',
    recoverable: true,
  };
}

export function createSuccessDiagnostics(): ReviewerAuthDiagnostics {
  return {
    readiness: 'configured',
    outcome: 'success',
    message: 'Sesión de revisor iniciada correctamente.',
    recoverable: false,
  };
}

export function createMissingConfigDiagnostics(): ReviewerAuthDiagnostics {
  return {
    readiness: 'missing-config',
    outcome: 'missing-config',
    message: 'La autenticación de revisor está deshabilitada en este entorno hasta configurar Supabase.',
    recoverable: true,
  };
}

export function createClientErrorDiagnostics(): ReviewerAuthDiagnostics {
  return {
    readiness: 'client-error',
    outcome: 'client-error',
    message: 'La autenticación de revisor no pudo inicializarse correctamente. Revisa la configuración local de Supabase.',
    recoverable: true,
  };
}
