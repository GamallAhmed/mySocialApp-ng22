import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ProfileService } from '../profile/services/profile.service'; 
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-community',
  imports: [RouterLink],
  templateUrl: './community.component.html',
  styleUrl: './community.component.css',
})
export class CommunityComponent implements OnInit {
  private readonly profileService = inject(ProfileService);
  private readonly platformId = inject(PLATFORM_ID);

  users = signal<any[]>([]);
  isLoading = signal<boolean>(true);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.getUsers();
    }
  }

  getUsers() {
    // بنجيب الاقتراحات (ناس مش متابعهم)
    this.profileService.getFollowSuggestions().subscribe({
      next: (res: any) => {
        this.users.set(res.data.suggestions || res.data.users || []);
        this.isLoading.set(false);
      },
      error: (err: any) => {
        console.error('Error fetching users:', err);
        this.isLoading.set(false);
      }
    });
  }

  followUser(userId: string, event: Event) {
    event.stopPropagation();
    this.profileService.followUser(userId).subscribe({
      next: () => {
        // بنشيله من القائمة بعد المتابعة عشان الشكل يبقى نضيف
        this.users.update(users => users.filter(u => u._id !== userId));
      },
      error: (err: any) => console.error(err)
    });
  }
}