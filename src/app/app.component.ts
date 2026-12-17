import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  IonApp, IonHeader, IonToolbar, IonButtons, IonButton, IonIcon, IonContent, IonFooter
} from '@ionic/angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    IonApp, IonHeader, IonToolbar, IonButtons, IonButton, IonIcon, IonContent, IonFooter,
    RouterLink, RouterLinkActive, RouterOutlet
  ],
  template: `
    <ion-app>
      <ion-header class="shell-header">
        <ion-toolbar>
          <div class="brand" slot="start">
            <div class="brand-mark">R<span>&</span>M</div>
            <div class="brand-copy"><strong>DIMENSIONAL ARCHIVE</strong><small>RICK AND MORTY DATABASE</small></div>
          </div>
          <ion-buttons slot="end" class="main-nav">
            <ion-button routerLink="/characters" routerLinkActive="nav-active"><ion-icon name="people-outline" slot="start"></ion-icon>Personagens</ion-button>
            <ion-button routerLink="/episodes" routerLinkActive="nav-active"><ion-icon name="film-outline" slot="start"></ion-icon>Episódios</ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="shell-content"><router-outlet></router-outlet></ion-content>
      <ion-footer class="shell-footer"><div>UM BANCO DE DADOS INTERDIMENSIONAL</div><span>Dados fornecidos pela Rick and Morty API</span></ion-footer>
    </ion-app>
  `
})
export class AppComponent {}
