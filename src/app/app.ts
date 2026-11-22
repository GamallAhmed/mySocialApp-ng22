import { afterNextRender, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { FlowbiteServiceService } from './core/services/flowbite/flowbite-service.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('socialAPP');
  private readonly flowbiteService = inject(FlowbiteServiceService);
  private readonly router = inject(Router);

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
