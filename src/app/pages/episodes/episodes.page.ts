import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { IonicModule } from '@ionic/angular';
import { Episode, EpisodeFilters, RickAndMortyApiService } from '../../services/rick-and-morty-api.service';

@Component({
  standalone: true, selector: 'app-episodes-page', imports: [CommonModule, FormsModule, IonicModule],
  template: `
    <main class="page-wrap">
      <section class="page-intro"><div><p class="eyebrow">● ARQUIVO 002 / LINHAS DO TEMPO</p><h1>Episódios<span>.</span></h1><p class="intro-copy">Pesquise os episódios e explore os registros de exibição da série.</p></div>
        <div class="record-count" *ngIf="!loading && totalCount"><strong>{{ totalCount }}</strong><span>REGISTROS ENCONTRADOS</span></div>
      </section>
      <section class="filter-panel"><div class="filter-heading"><strong>01 / LOCALIZAR EPISÓDIO</strong><button class="clear-button" (click)="clearFilters()">LIMPAR FILTROS ×</button></div>
        <div class="episode-filter-grid">
          <label><span>NOME DO EPISÓDIO</span><ion-searchbar [(ngModel)]="filters.name" [debounce]="350" (ionChange)="applyFilters()" placeholder="Ex.: Pilot"></ion-searchbar></label>
          <label><span>CÓDIGO DO EPISÓDIO</span><ion-input [(ngModel)]="filters.episode" (ionChange)="applyFilters()" placeholder="Ex.: S01E01"></ion-input></label>
        </div><p class="filter-footnote">Pesquise pelo título ou pelo código de temporada e episódio.</p>
      </section>
      <section class="results-section"><div class="results-heading"><strong>02 / RESULTADOS</strong><span *ngIf="totalPages">PÁGINA {{ currentPage }} / {{ totalPages }}</span></div>
        <div class="status-panel" *ngIf="loading && !episodes.length"><ion-spinner></ion-spinner><strong>Rastreando linhas do tempo...</strong></div>
        <div class="status-panel error-panel" *ngIf="errorMessage && !episodes.length"><strong>Falha na consulta</strong><span>{{ errorMessage }}</span><ion-button fill="outline" (click)="loadEpisodes(false)">Tentar novamente</ion-button></div>
        <div class="status-panel" *ngIf="!loading && !errorMessage && !episodes.length"><strong>Nenhum episódio encontrado.</strong><span>Altere o título ou código da busca.</span></div>
        <div class="episode-list">
          <article class="episode-card" *ngFor="let ep of episodes; trackBy: trackEpisode">
            <div class="episode-code"><span>{{ splitCode(ep.episode).season }}</span><strong>{{ splitCode(ep.episode).number }}</strong></div>
            <div class="episode-info"><h2>{{ ep.name }}</h2><p>{{ ep.episode }} · {{ ep.air_date }}</p><small>{{ ep.characters.length }} personagens vinculados</small></div>
            <div class="episode-id">#{{ ep.id }}</div>
          </article>
        </div>
        <div class="inline-loading" *ngIf="loading && episodes.length"><ion-spinner></ion-spinner> Carregando...</div>
        <ion-button class="load-more" expand="block" fill="outline" *ngIf="episodes.length && hasMore" [disabled]="loading" (click)="loadMore()">CARREGAR MAIS EPISÓDIOS</ion-button>
        <p class="end-message" *ngIf="episodes.length && !hasMore && !loading">FIM DOS REGISTROS DESTA CONSULTA.</p>
        <p class="inline-error" *ngIf="errorMessage && episodes.length">{{ errorMessage }} <button (click)="loadMore()">Tentar novamente</button></p>
      </section>
    </main>
  `
})
export class EpisodesPage implements OnInit {
  private readonly api = inject(RickAndMortyApiService);
  episodes: Episode[] = [];
  filters: EpisodeFilters = { page: 1, name: '', episode: '' };
  loading = false; errorMessage = ''; hasMore = false; currentPage = 1; totalPages = 0; totalCount = 0;
  ngOnInit(): void { this.loadEpisodes(false); }
  applyFilters(): void { this.filters.page = 1; this.episodes = []; this.errorMessage = ''; this.loadEpisodes(false); }
  clearFilters(): void { this.filters = { page: 1, name: '', episode: '' }; this.applyFilters(); }
  loadMore(): void { if (this.loading || !this.hasMore) return; this.filters.page++; this.loadEpisodes(true); }
  loadEpisodes(append: boolean): void {
    this.loading = true; this.errorMessage = '';
    this.api.getEpisodes({ ...this.filters }).subscribe({
      next: r => { this.episodes = append ? [...this.episodes, ...r.results] : r.results; this.currentPage = this.filters.page; this.totalPages = r.info.pages; this.totalCount = r.info.count; this.hasMore = r.info.next !== null; this.loading = false; },
      error: (e: HttpErrorResponse) => {
        this.loading = false;
        if (e.status === 404) { this.episodes = []; this.totalCount = 0; this.totalPages = 0; this.hasMore = false; }
        else { if (append) { this.filters.page--; this.hasMore = true; } else this.hasMore = false; this.errorMessage = e.status === 0 ? 'Verifique sua conexão com a internet.' : `A API respondeu com o código ${e.status}.`; }
      }
    });
  }
  splitCode(code: string): { season: string; number: string } {
    const m = /^S(\d+)E(\d+)$/i.exec(code);
    return m ? { season: `TEMPORADA ${Number(m[1])}`, number: `EP. ${Number(m[2]).toString().padStart(2, '0')}` } : { season: 'EPISÓDIO', number: code };
  }
  trackEpisode(_i: number, ep: Episode): number { return ep.id; }
}
