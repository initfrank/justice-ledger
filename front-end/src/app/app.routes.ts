import { Routes } from '@angular/router';
import { privateGuard, publicGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./features/landing/features/landing-page/landing-page.component')
    },
    {
        path: 'intake',
        loadComponent: () => import('./intake/features/intake-page/intake-page.component')
    },
    {
        path: 'eventos',
        loadChildren: () => import('./features/public-records/public-actor-records.routes')
    },
    {
        path: 'auth',
        canActivate: [publicGuard],
        loadChildren: () => import('./core/auth/features/auth-shell/auth-routing')
    },
    {
        path: 'dashboard',
        canActivate: [privateGuard],
        loadChildren: () => import('./features/dashboard/data-access/dashboard-routing')
    },
    {
        path: '**',
        redirectTo: 'intake'
    }
];
