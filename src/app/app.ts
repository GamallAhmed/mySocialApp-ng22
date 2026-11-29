import { afterNextRender, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { FlowbiteServiceService } from './core/services/flowbite/flowbite-service.service';
import { NgxSpinnerComponent, ngxSpinnerInterceptor } from 'ngx-spinner';
import { loadingInterceptor } from './core/interceptors/loading-interceptor';
import { NotiflowContainer, NotiflowService } from 'ngx-notiflow';

@Component({
  imports: [RouterOutlet,NgxSpinnerComponent,NotiflowContainer],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('socialAPP');
  private readonly flowbiteService = inject(FlowbiteServiceService);
  private readonly router = inject(Router);
  private notiflow = inject(NotiflowService);
  
  constructor() {
    afterNextRender(() => {
      this.initFlowbite();
      this.router.events
        .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
        .subscribe(() => this.initFlowbite());
    });
  }

  private initFlowbite(): void {
    this.flowbiteService.loadFlowbite((flowbite) => {
      flowbite.initFlowbite();
    });
  }
}
