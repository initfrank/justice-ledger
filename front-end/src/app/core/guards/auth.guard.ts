import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../auth/data-access/auth.service";

/**
 * Authentication Guards
 * 
 * These guards protect routes based on authentication state.
 * - privateGuard: Allows access only to authenticated users
 * - publicGuard: Allows access only to non-authenticated users
 */

const routerInjection = () => inject(Router);
const authServiceInjection = () => inject(AuthService);

/**
 * Private Route Guard
 * 
 * Protects routes that require authentication.
 * Redirects to sign-in page if user is not authenticated.
 * 
 * @example
 * ```typescript
 * {
 *   path: 'dashboard',
 *   canActivate: [privateGuard],
 *   loadChildren: () => import('./dashboard/dashboard.routes')
 * }
 * ```
 */
export const privateGuard: CanActivateFn = async () => {

    const router = routerInjection();

    const {data} = await authServiceInjection().session();

    // Redirect to sign-in if no active session
    if(!data.session) {
        router.navigateByUrl('/auth/sign-in');
    }

    return !!data.session;

}

/**
 * Public Route Guard
 * 
 * Protects routes that should only be accessible to non-authenticated users
 * (like sign-in and sign-up pages). Redirects to dashboard if user is already authenticated.
 * 
 * @example
 * ```typescript
 * {
 *   path: 'auth',
 *   canActivate: [publicGuard],
 *   loadChildren: () => import('./auth/auth.routes')
 * }
 * ```
 */
export const publicGuard: CanActivateFn = async () => {

    const router = routerInjection();

    const {data} = await authServiceInjection().session();

    // Redirect to dashboard if already authenticated
    if(data.session) {
        router.navigateByUrl('/dashboard/home');
    }

    return !data.session;

}