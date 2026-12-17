import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import {
  IonButton, IonInput, IonSearchbar, IonSelect, IonSelectOption, IonSpinner
} from '@ionic/angular';
import { Character, CharacterFilters, RickAndMortyApiService } from '../../services/rick-and-morty-api.service';

@Component({
  standalone: true,
  selector: 'app-characters-page',
  imports: [
    CommonModule, FormsModule, IonButton, IonInput, IonSearchbar,
    IonSelect, IonSelectOption, IonSpinner
  ],
  template: `
    <main class="page-wrap">
      <section class="page-intro">
        <div>
          <p class="eyebrow">● ARQUIVO 001 / FORMAS DE VIDA</p>
          <h1>Personagens<span>.</span></h1>
          <p class="intro-copy">Explore o multiverso e consulte os registros dos personagens.</p>
        </div>
        <div class="record-count" *ngIf="!loading && totalCount">
          <strong>{{ totalCount }}</strong><span>REGISTROS ENCONTRADOS</span>
        </div>
      </section>

      <section class="filter-panel">
        <div class="filter-heading">
          <strong>01 / LOCALIZAR REGISTRO</strong>
          <button class="clear-button" type="button" (click)="clearFilters()">LIMPAR FILTROS ×</button>
        </div>
        <div class="filter-grid">
          <label class="search-field">
            <span>NOME</span>
            <ion-searchbar [(ngModel)]="filters.name" [debounce]="350" (ionInput)="applyFilters()" placeholder="Ex.: Rick Sanchez"></ion-searchbar>
          </label>
          <label>
            <span>STATUS</span>
            <ion-select [(ngModel)]="filters.status" (ionChange)="applyFilters()" placeholder="Todos">
              <ion-select-option value="">Todos</ion-select-option>
              <ion-select-option value="alive">Vivo</ion-select-option>
              <ion-select-option value="dead">Morto</ion-select-option>
              <ion-select-option value="unknown">Desconhecido</ion-select-option>
            </ion-select>
          </label>
          <label>
            <span>ESPÉCIE</span>
            <ion-input [(ngModel)]="filters.species" [debounce]="350" (ionInput)="applyFilters()" placeholder="Ex.: Human"></ion-input>
          </label>
          <label>
            <span>GÊNERO</span>
            <ion-select [(ngModel)]="filters.gender" (ionChange)="applyFilters()" placeholder="Todos">
              <ion-select-option value="">Todos</ion-select-option>
              <ion-select-option value="female">Feminino</ion-select-option>
              <ion-select-option value="male">Masculino</ion-select-option>
              <ion-select-option value="genderless">Sem gênero</ion-select-option>
              <ion-select-option value="unknown">Desconhecido</ion-select-option>
            </ion-select>
          </label>
        </div>
        <p class="filter-footnote">Os resultados são consultados diretamente na API oficial.</p>
      </section>

      <section class="results-section">
        <div class="results-heading">
          <strong>02 / RESULTADOS</strong>
          <span *ngIf="totalPages">PÁGINA {{ currentPage }} / {{ totalPages }}</span>
        </div>
        <div class="status-panel" *ngIf="loading && !characters.length">
          <ion-spinner></ion-spinner><strong>Consultando o multiverso...</strong>
        </div>
        <div class="status-panel error-panel" *ngIf="errorMessage && !characters.length">
          <strong>Falha na consulta</strong><span>{{ errorMessage }}</span>
          <ion-button fill="outline" (click)="loadCharacters(false)">Tentar novamente</ion-button>
        </div>
        <div class="status-panel" *ngIf="!loading && !errorMessage && !characters.length">
          <strong>Nenhum personagem encontrado.</strong><span>Altere os filtros e tente novamente.</span>
        </div>
        <div class="character-grid">
          <article class="character-card" *ngFor="let c of characters; trackBy: trackCharacter">
            <img [src]="c.image" [alt]="'Imagem de ' + c.name" loading="lazy">
            <div class="character-info">
              <h2>{{ c.name }}</h2>
              <p>{{ translateStatus(c.status) }} · {{ c.species }}</p>
              <small>GÊNERO</small><strong>{{ translateGender(c.gender) }}</strong>
              <small>ORIGEM</small><strong>{{ c.origin?.name || 'Desconhecida' }}</strong>
              <small>LOCALIZAÇÃO ATUAL</small><strong>{{ c.location?.name || 'Desconhecida' }}</strong>
            </div>
          </article>
        </div>
        <div class="inline-loading" *ngIf="loading && characters.length"><ion-spinner></ion-spinner> Carregando...</div>
        <ion-button class="load-more" expand="block" fill="outline" *ngIf="characters.length && hasMore" [disabled]="loading" (click)="loadMore()">CARREGAR MAIS PERSONAGENS</ion-button>
        <p class="end-message" *ngIf="characters.length && !hasMore && !loading">FIM DOS REGISTROS DESTA CONSULTA.</p>
        <p class="inline-error" *ngIf="errorMessage && characters.length">{{ errorMessage }} <button type="button" (click)="retryMore()">Tentar novamente</button></p>
      </section>
    </main>
  `
})
export class CharactersPage implements OnInit, OnDestroy {
  private readonly api = inject(RickAndMortyApiService);
  private request?: Subscription;

  characters: Character[] = [];
  filters: CharacterFilters = { page: 1, name: '', status: '', species: '', gender: '' };
  loading = false;
  errorMessage = '';
  hasMore = false;
  currentPage = 1;
  totalPages = 0;
  totalCount = 0;

  ngOnInit(): void { this.loadCharacters(false); }
  ngOnDestroy(): void { this.request?.unsubscribe(); }

  applyFilters(): void {
    this.filters.page = 1;
    this.characters = [];
    this.errorMessage = '';
    this.loadCharacters(false);
  }

  clearFilters(): void {
    this.filters = { page: 1, name: '', status: '', species: '', gender: '' };
    this.applyFilters();
  }

  loadMore(): void {
    if (this.loading || !this.hasMore) return;
    this.filters.page++;
    this.loadCharacters(true);
  }

  retryMore(): void {
    if (!this.loading && this.errorMessage && this.hasMore) this.loadMore();
  }

  loadCharacters(append: boolean): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.errorMessage = '';

    this.request = this.api.getCharacters({ ...this.filters }).subscribe({
      next: response => {
        this.characters = append ? [...this.characters, ...response.results] : response.results;
        this.currentPage = this.filters.page;
        this.totalPages = response.info.pages;
        this.totalCount = response.info.count;
        this.hasMore = response.info.next !== null;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        if (error.status === 404) {
          this.characters = [];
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

  translateStatus(value: string): string {
    return ({ Alive: 'Vivo', Dead: 'Morto', unknown: 'Desconhecido' } as Record<string, string>)[value] ?? value;
  }

  translateGender(value: string): string {
    return ({ Female: 'Feminino', Male: 'Masculino', Genderless: 'Sem gênero', unknown: 'Desconhecido' } as Record<string, string>)[value] ?? value;
  }

  trackCharacter(_index: number, character: Character): number { return character.id; }
}
