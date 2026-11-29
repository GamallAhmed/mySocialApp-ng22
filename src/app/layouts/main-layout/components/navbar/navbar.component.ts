import { Component, inject, signal, PLATFORM_ID, OnInit, HostListener } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.component.css',
  templateUrl: './navbar.component.html',
})
export class NavbarComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  isDropdownOpen = signal<boolean>(false);
  
  userName = signal<string>('');
  userUsername = signal<string>('');
  userPhoto = signal<string>('');

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadUserData();
    }
  }

  @HostListener('window:focus')
  onFocus() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadUserData();
    }
  }

  loadUserData() {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      this.userName.set(userData.name);
      this.userUsername.set(userData.username);
      this.userPhoto.set(userData.photo || 'https://i.pravatar.cc/150?img=11');
    }
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.isDropdownOpen.set(false);
    this.router.navigate(['/login']);
  }
}