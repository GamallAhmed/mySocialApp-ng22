import { afterNextRender, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FlowbiteServiceService } from '../../../../core/services/flowbite/flowbite-service.service';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.component.css',
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  private readonly router = inject(Router);
  private readonly flowbiteService = inject(FlowbiteServiceService);

  constructor() {
    afterNextRender(() => {
      this.flowbiteService.loadFlowbite((flowbite) => {
        flowbite.initFlowbite();
      });
    });
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}
