import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ProfileService } from '../profile/services/profile.service';
import { ProfilePostsComponent } from '../profile/components/profile-posts/profile-posts.component';

@Component({
  selector: 'app-saved',
  imports: [ProfilePostsComponent],
  templateUrl: './saved.component.html',
  styleUrl: './saved.component.css',
})
export class SavedComponent implements OnInit {
  private readonly profileService = inject(ProfileService);
  private readonly platformId = inject(PLATFORM_ID);

  savedPosts = signal<any[]>([]);
  userProfile = signal<any>(null);
  isLoading = signal<boolean>(true);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('user');
      if (user) {
        this.userProfile.set(JSON.parse(user));
      }

      this.profileService.getBookmarks().subscribe({
        next: (res: any) => {
          this.savedPosts.set(res.data.posts || res.data.bookmarks || res.data || []);
          this.isLoading.set(false);
        },
        error: (err: any) => {
          console.error('Error fetching saved posts:', err);
          this.isLoading.set(false);
        }
      });
    }
  }
}