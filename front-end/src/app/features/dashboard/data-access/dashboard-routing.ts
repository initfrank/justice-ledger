import { Routes } from '@angular/router';

export default [
    {
        path: '',
        loadComponent: () => import('../layout/dashboard-layout.component'),
        children: [
            {
                path: '',
                loadComponent: () => import('../pages/home/home.component').then((m) => m.HomeComponent),
            },
            {
                path: 'queue',
                loadComponent: () => import('../pages/home/home.component').then((m) => m.HomeComponent),
            },
            {
                path: 'cases/:caseToken',
                loadComponent: () => import('../pages/case-detail/case-detail.component').then((m) => m.CaseDetailComponent),
            },
            {
                path: '**',
                redirectTo: '',
            },
        ],
    },
] as Routes;
