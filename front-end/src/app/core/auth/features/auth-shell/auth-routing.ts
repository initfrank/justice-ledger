import { Routes } from "@angular/router";

export default [
    {
        path: 'sign-in',
        loadComponent: () => import('../auth-sign-in/auth-sign-in.component').then((m) => m.AuthSignInComponent)
    },
    {
        path: 'sign-up',
        loadComponent: () => import('../auth-sign-up/auth-sign-up.component').then((m) => m.AuthSignUpComponent)
    },
    {
        path: '**',
        redirectTo: 'sign-in'
    }
] as Routes