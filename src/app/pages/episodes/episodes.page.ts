import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { IonButton, IonInput, IonSearchbar, IonSpinner } from '@ionic/angular';
import { Episode, EpisodeFilters, RickAndMortyApiService } from '../../services/rick-and-morty-api.service';

@Component({
  standalone: true,
  selector: 'app-episodes-page',
  imports: [CommonModule, FormsModule, IonButton, IonInput, IonSearchbar, IonSpinner],
  template: `
    <main class="page-wrap">
      <section class="page-intro">
        <div>
          <p class="eyebrow">● ARQUIVO 002 / LINHAS DO TEMPO</p>
          <h1>Episódios<span>.</span></h1>
          <p class="intro-copy">Pesquise os episódios e explore os registros de exibição da série.</p>
        </div>
        <div class="record-count" *ngIf="!loading && totalCount">
          <strong>{{ totalCount }}</strong><span>REGISTROS ENCONTRADOS</span>
        </div>
      </section>

      <section class="filter-panel">
        <div class="filter-heading">
          <strong>01 / LOCALIZAR EPISÓDIO</strong>
          <button class="clear-button" type="button" (click)="clearFilters()">LIMPAR FILTROS ×</button>
        </div>
        <div class="episode-filter-grid">
          <label>
            <span>NOME DO EPISÓDIO</span>
            <ion-searchbar [(ngModel)]="filters.name" [debounce]="350" (ionInput)="applyFilters()" placeholder="Ex.: Pilot"></ion-searchbar>
          </label>
          <label>
            <span>CÓDIGO DO EPISÓDIO</span>
            <ion-input [(ngModel)]="filters.episode" [debounce]="350" (ionInput)="applyFilters()" placeholder="Ex.: S01E01"></ion-input>
          </label>
        </div>
        <p class="filter-footnote">Pesquise pelo título ou pelo código de temporada e episódio.</p>
      </section>

      <section class="results-section">
        <div class="results-heading">
          <strong>02 / RESULTADOS</strong>
          <span *ngIf="totalPages">PÁGINA {{ currentPage }} / {{ totalPages }}</span>
        </div>
        <div class="status-panel" *ngIf="loading && !episodes.length">
          <ion-spinner></ion-spinner><strong>Rastreando linhas do tempo...</strong>
        </div>
        <div class="status-panel error-panel" *ngIf="errorMessage && !episodes.length">
          <strong>Falha na consulta</strong><span>{{ errorMessage }}</span>
          <ion-button fill="outline" (click)="loadEpisodes(false)">Tentar novamente</ion-button>
        </div>
        <div class="status-panel" *ngIf="!loading && !errorMessage && !episodes.length">
          <strong>Nenhum episódio encontrado.</strong><span>Altere o título ou código da busca.</span>
        </div>
        <div class="episode-list">
          <article class="episode-card" *ngFor="let episode of episodes; trackBy: trackEpisode">
            <div class="episode-code">
              <span>{{ splitCode(episode.episode).season }}</span>
              <strong>{{ splitCode(episode.episode).number }}</strong>
            </div>
            <div class="episode-info">
              <h2>{{ episode.name }}</h2>
              <p>{{ episode.episode }} · {{ episode.air_date }}</p>
              <small>{{ episode.characters.length }} personagens vinculados</small>
            </div>
            <div class="episode-id">#{{ episode.id }}</div>
          </article>
        </div>
        <div class="inline-loading" *ngIf="loading && episodes.length"><ion-spinner></ion-spinner> Carregando...</div>
        <ion-button class="load-more" expand="block" fill="outline" *ngIf="episodes.length && hasMore" [disabled]="loading" (click)="loadMore()">CARREGAR MAIS EPISÓDIOS</ion-button>
        <p class="end-message" *ngIf="episodes.length && !hasMore && !loading">FIM DOS REGISTROS DESTA CONSULTA.</p>
        <p class="inline-error" *ngIf="errorMessage && episodes.length">{{ errorMessage }} <button type="button" (click)="retryMore()">Tentar novamente</button></p>
      </section>
    </main>
  `
})
export class EpisodesPage implements OnInit, OnDestroy {
  private readonly api = inject(RickAndMortyApiService);
  private request?: Subscription;

  episodes: Episode[] = [];
  filters: EpisodeFilters = { page: 1, name: '', episode: '' };
  loading = false;
  errorMessage = '';
  hasMore = false;
  currentPage = 1;
  totalPages = 0;
  totalCount = 0;

  ngOnInit(): void { this.loadEpisodes(false); }
  ngOnDestroy(): void { this.request?.unsubscribe(); }

  applyFilters(): void {
    this.filters.page = 1;
    this.episodes = [];
    this.errorMessage = '';
    this.loadEpisodes(false);
  }

  clearFilters(): void {
    this.filters = { page: 1, name: '', episode: '' };
    this.applyFilters();
  }

  loadMore(): void {
    if (this.loading || !this.hasMore) return;
    this.filters.page++;
    this.loadEpisodes(true);
  }

  retryMore(): void {
    if (!this.loading && this.errorMessage && this.hasMore) this.loadMore();
  }

  loadEpisodes(append: boolean): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.errorMessage = '';

    this.request = this.api.getEpisodes({ ...this.filters }).subscribe({
      next: response => {
        this.episodes = append ? [...this.episodes, ...response.results] : response.results;
        this.currentPage = this.filters.page;
        this.totalPages = response.info.pages;
        this.totalCount = response.info.count;
        this.hasMore = response.info.next !== null;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        if (error.status === 404) {
          this.episodes = [];
          this.totalCount = 0;
          this.totalPages = 0;
          this.currentPage = 1;
          this.hasMore = false;
          return;
        }
        if (append) {
          this.filters.page = Math.max(1, this.filters.page - 1);
          this.hasMore = true;
        }
        this.errorMessage = error.status === 0
          ? 'Verifique sua conexão com a internet.'
          : `A API respondeu com o código ${error.status}.`;
      }
    });
  }

  splitCode(code: string): { season: string; number: string } {
    const match = /^S(\d+)E(\d+)$/i.exec(code);
    return match
      ? { season: `TEMPORADA ${Number(match[1])}`, number: `EP. ${Number(match[2]).toString().padStart(2, '0')}` }
      : { season: 'EPISÓDIO', number: code };
  }

  trackEpisode(_index: number, episode: Episode): number { return episode.id; }
}
