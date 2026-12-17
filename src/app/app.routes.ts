import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'characters', loadComponent: () => import('./pages/characters/characters.page').then(m => m.CharactersPage) },
  { path: 'episodes', loadComponent: () => import('./pages/episodes/episodes.page').then(m => m.EpisodesPage) },
  { path: '', pathMatch: 'full', redirectTo: 'characters' },
  { path: '**', redirectTo: 'characters' }
];
