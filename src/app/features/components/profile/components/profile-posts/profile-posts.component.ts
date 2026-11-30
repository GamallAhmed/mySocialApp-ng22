import { Component, inject, Input, PLATFORM_ID, signal } from '@angular/core';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { CommentsComponent } from '../../../timeline/components/posts/comments/comments.component';

@Component({
  selector: 'app-profile-posts',
  imports: [DatePipe, CommentsComponent],
  templateUrl: './profile-posts.component.html',
  styleUrl: './profile-posts.component.css',
})
export class ProfilePostsComponent {
  private readonly platformId = inject(PLATFORM_ID);

  @Input() posts: any[] = [];
  @Input() userProfile: any;
  @Input() isLoading: boolean = false;

  openCommentsPostIds = signal<Set<string>>(new Set());

  getCurrentUserId(): string {
    if (this.userProfile?._id) return this.userProfile._id;
    if (isPlatformBrowser(this.platformId)) {
      const localUser = localStorage.getItem('user');
      if (localUser) {
        return JSON.parse(localUser)?._id || '';
      }
    }
    return '';
  }

  getCurrentUserName(): string {
    if (this.userProfile?.name) return this.userProfile.name;
    if (isPlatformBrowser(this.platformId)) {
      const localUser = localStorage.getItem('user');
      if (localUser) {
        return JSON.parse(localUser)?.name || 'User';
      }
    }
    return 'User';
  }

  getCurrentUserPhoto(): string {
    if (this.userProfile?.photo) return this.userProfile.photo;
    if (isPlatformBrowser(this.platformId)) {
      const localUser = localStorage.getItem('user');
      if (localUser) {
        return JSON.parse(localUser)?.photo || 'https://i.pravatar.cc/150?img=11';
      }
    }
    return 'https://i.pravatar.cc/150?img=11';
  }

  toggleComments(postId: string, event?: Event): void {
    event?.stopPropagation();
    this.openCommentsPostIds.update((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return next;
    });
  }

  onCommentCountChange(postId: string, delta: number): void {
    this.posts = this.posts.map((post) =>
      post._id === postId
        ? { ...post, commentsCount: Math.max(0, (post.commentsCount || 0) + delta) }
        : post
    );
  }
}