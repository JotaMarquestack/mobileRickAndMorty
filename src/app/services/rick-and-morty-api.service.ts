import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ApiPage<T> {
  info: { count: number; pages: number; next: string | null; prev: string | null };
  results: T[];
}
export interface ApiLocation { name: string; url: string; }
export interface Character {
  id: number; name: string; status: string; species: string; type: string; gender: string;
  origin: ApiLocation; location: ApiLocation; image: string; episode: string[]; url: string; created: string;
}
export interface Episode {
  id: number; name: string; air_date: string; episode: string; characters: string[]; url: string; created: string;
}
export interface CharacterFilters { page: number; name: string; status: string; species: string; gender: string; }
export interface EpisodeFilters { page: number; name: string; episode: string; }

@Injectable({ providedIn: 'root' })
export class RickAndMortyApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://rickandmortyapi.com/api';

  getCharacters(filters: CharacterFilters): Observable<ApiPage<Character>> {
    let params = new HttpParams().set('page', filters.page);
    for (const key of ['name', 'status', 'species', 'gender'] as const) {
      const value = filters[key].trim();
      if (value) params = params.set(key, value);
    }
    return this.http.get<ApiPage<Character>>(`${this.baseUrl}/character`, { params });
  }

  getEpisodes(filters: EpisodeFilters): Observable<ApiPage<Episode>> {
    let params = new HttpParams().set('page', filters.page);
    if (filters.name.trim()) params = params.set('name', filters.name.trim());
    if (filters.episode.trim()) params = params.set('episode', filters.episode.trim());
    return this.http.get<ApiPage<Episode>>(`${this.baseUrl}/episode`, { params });
  }
}
