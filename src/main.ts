import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { filmOutline, peopleOutline } from 'ionicons/icons';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

addIcons({
  'people-outline': peopleOutline,
  'film-outline': filmOutline
});

bootstrapApplication(AppComponent, {
  providers: [
    provideIonicAngular({ mode: 'md' }),
    provideHttpClient(),
    provideRouter(routes)
  ]
}).catch((error: unknown) => console.error('Falha ao iniciar a aplicação:', error));
