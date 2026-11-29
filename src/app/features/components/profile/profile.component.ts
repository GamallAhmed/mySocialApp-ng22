import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ProfileService } from './services/profile.service';
import { ProfileHeaderComponent } from './components/profile-header/profile-header.component';
import { ProfileTabsComponent } from './components/profile-tabs/profile-tabs.component';
import { ProfilePostsComponent } from './components/profile-posts/profile-posts.component';

@Component({
  imports: [ProfilePostsComponent, ProfileTabsComponent, ProfileHeaderComponent],
  selector: 'app-profile',
  styleUrl: './profile.component.css',
  templateUrl: './profile.component.html',
})
export class ProfileComponent implements OnInit {
  private readonly profileService = inject(ProfileService);
  private readonly platformId = inject(PLATFORM_ID);

  userProfile = signal<any>(null);
  userPosts = signal<any[]>([]);
  savedPosts = signal<any[]>([]);
  isLoading = signal<boolean>(true);
  
  activeTab = signal<string>('posts');

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.getProfileData();
    }
  }

  getProfileData() {
    this.profileService.getMyProfile().subscribe({
      next: (res: any) => {
        this.userProfile.set(res.data.user);
        this.getUserPostsData(res.data.user._id);
      },
      error: (err: any) => this.isLoading.set(false)
    });
  }

  getUserPostsData(userId: string) {
    this.profileService.getUserPosts(userId).subscribe({
      next: (res: any) => {
        this.userPosts.set(res.data.posts);
        this.isLoading.set(false);
      },
      error: (err: any) => this.isLoading.set(false)
    });
  }

  onTabChange(tab: string) {
    this.activeTab.set(tab);
    if (tab === 'saved' && this.savedPosts().length === 0) {
      this.profileService.getBookmarks().subscribe({
        next: (res: any) => this.savedPosts.set(res.data.posts || res.data.bookmarks),
        error: (err: any) => console.error(err)
      });
    }
  }

  onPhotoUpdated(newPhotoUrl: string) {
    // 1. تحديث الصورة في الواجهة
    this.userProfile.update((profile: any) => ({ ...profile, photo: newPhotoUrl }));

    // 2. تحديث الـ localStorage
    const localUser = localStorage.getItem('user');
    if (localUser) {
      const userObj = JSON.parse(localUser);
      userObj.photo = newPhotoUrl;
      localStorage.setItem('user', JSON.stringify(userObj));
      
      // 3. عمل ريفريش عشان كارت البوستات والناف بار يقرأوا الصورة الجديدة
      window.location.reload();
    }
  }
}