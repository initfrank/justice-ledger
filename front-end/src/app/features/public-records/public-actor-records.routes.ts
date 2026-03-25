import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./pages/actor-records-list/actor-records-list.component').then((m) => m.ActorRecordsListComponent),
  },
  {
    path: ':slug',
    loadComponent: () => import('./pages/actor-record-detail/actor-record-detail.component').then((m) => m.ActorRecordDetailComponent),
  },
] as Routes;
