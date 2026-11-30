import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, DatePipe, TitleCasePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PostsService } from './services/posts.service';
import { Post } from './models/post.interface';
import { CommentsComponent } from './comments/comments.component';
import { NotiflowService } from 'ngx-notiflow';
import Swal from 'sweetalert2';

@Component({
  imports: [DatePipe, TitleCasePipe, ReactiveFormsModule, CommentsComponent],
  selector: 'app-posts',
  styleUrl: './posts.component.css',
  templateUrl: './posts.component.html',
})
export class PostsComponent implements OnInit {
  private readonly postsService = inject(PostsService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly fb = inject(FormBuilder);
  private readonly notiflow = inject(NotiflowService);

  allPosts = signal<Post[]>([]);

  userId = signal<string>('');
  currentUserName = signal<string>('');
  currentUserPhoto = signal<string>('');

  postForm: FormGroup = this.fb.group({
    body: [''],
    privacy: ['public', Validators.required]
  });

  selectedImage = signal<File | null>(null);
  imagePreview = signal<string | null>(null);

  editingPostId = signal<string | null>(null);
  editingImageUrl = signal<string | null>(null);

  openMenuId = signal<string | null>(null);
  openPrivacyId = signal<string | null>(null);

  openCommentsPostIds = signal<Set<string>>(new Set());

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('user');
      if (user) {
        const userData = JSON.parse(user);
        this.userId.set(userData._id);
        this.currentUserName.set(userData.name);
        this.currentUserPhoto.set(userData.photo || 'https://i.pravatar.cc/150?img=11');
      }
      this.getPostsData();
    }
  }

  getPostsData(): void {
    this.postsService.getAllPosts().subscribe({
      next: (res: any) => {
        this.allPosts.set(res.data.posts);
      },
      error: (err: any) => {
        console.error('Error fetching posts:', err);
        this.notiflow.error('Failed to load posts');
      }
    });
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
    this.allPosts.update((posts) =>
      posts.map((post) =>
        post._id === postId
          ? { ...post, commentsCount: Math.max(0, (post.commentsCount || 0) + delta) }
          : post
      )
    );
  }

  onCreateOrUpdatePost() {
    if (!isPlatformBrowser(this.platformId)) return;

    const bodyText = this.postForm.value.body?.trim();
    const hasNewImage = this.selectedImage() !== null;
    const hasOldImage = this.editingImageUrl() !== null;

    if (!bodyText && !hasNewImage && !hasOldImage) {
      this.notiflow.warning('Please write something or add an image.');
      return;
    }

    const formData = new FormData();
    if (bodyText) formData.append('body', bodyText);
    formData.append('privacy', this.postForm.value.privacy);
    if (hasNewImage) formData.append('image', this.selectedImage()!);

    if (this.editingPostId()) {
      this.postsService.updatePost(this.editingPostId()!, formData).subscribe({
        next: () => {
          this.notiflow.success('Post updated successfully!');
          this.cancelEdit();
          this.getPostsData();
        },
        error: (err: any) => {
          console.error(err);
          this.notiflow.error('Failed to update post');
        }
      });
    } else {
      this.postsService.createPost(formData).subscribe({
        next: () => {
          this.notiflow.success('Post created successfully!');
          this.postForm.reset({ privacy: 'public' });
          this.removeImage();
          this.getPostsData();
        },
        error: (err: any) => {
          console.error(err);
          this.notiflow.error('Failed to create post');
        }
      });
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedImage.set(file);
      const reader = new FileReader();
      reader.onload = () => this.imagePreview.set(reader.result as string);
      reader.readAsDataURL(file);
    }
  }

  removeImage() {
    this.selectedImage.set(null);
    this.imagePreview.set(null);
  }

  startEdit(post: Post) {
    this.postForm.patchValue({
      body: post.body,
      privacy: post.privacy
    });
    this.editingPostId.set(post._id);
    this.editingImageUrl.set(post.image || null);

    this.removeImage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.closeAll();
  }

  cancelEdit() {
    this.editingPostId.set(null);
    this.editingImageUrl.set(null);
    this.postForm.reset({ privacy: 'public' });
    this.removeImage();
  }

  toggleLike(post: Post, event: Event) {
    event.stopPropagation();
    this.postsService.likePost(post._id).subscribe({
      next: () => this.getPostsData(),
      error: (err: any) => console.error('Error liking post:', err)
    });
  }

  viewLikes(postId: string) {
    this.postsService.getPostLikes(postId).subscribe({
      next: (res: any) => {
        const users = res.data.likes || res.data.users || [];

        let htmlContent = '';
        if (users.length === 0) {
          htmlContent = '<p class="text-center text-gray-500 py-4">No likes yet.</p>';
        } else {
          htmlContent = '<div class="flex flex-col gap-3 mt-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">';
          users.forEach((user: any) => {
            htmlContent += `
              <div class="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors" onclick="window.open('/profile/${user._id}', '_blank')">
                <img src="${user.photo || 'https://i.pravatar.cc/150?img=11'}" class="w-10 h-10 rounded-full object-cover">
                <div class="text-left">
                  <p class="font-bold text-gray-800 text-sm">${user.name}</p>
                  <p class="text-xs text-gray-500">@${user.username}</p>
                </div>
              </div>
            `;
          });
          htmlContent += '</div>';
        }

        Swal.fire({
          title: 'Likes',
          html: htmlContent,
          showConfirmButton: false,
          showCloseButton: true,
          customClass: {
            popup: 'rounded-2xl shadow-xl border border-gray-100',
            title: 'text-xl font-bold text-gray-800 border-b border-gray-100 pb-3',
          }
        });
      },
      error: (err: any) => {
        console.error(err);
        this.notiflow.error('Failed to load likes');
      }
    });
  }

  sharePost(postId: string) {
    this.postsService.sharePost(postId).subscribe({
      next: () => {
        this.notiflow.success('Post shared successfully!');
        this.getPostsData();
      },
      error: (err: any) => {
        console.error(err);
        this.notiflow.error('Failed to share post');
      }
    });
  }

  toggleMenu(id: string, event: Event) {
    event.stopPropagation();
    this.openMenuId.set(this.openMenuId() === id ? null : id);
    this.openPrivacyId.set(null);
  }

  togglePrivacy(id: string, event: Event) {
    event.stopPropagation();
    this.openPrivacyId.set(this.openPrivacyId() === id ? null : id);
    this.openMenuId.set(null);
  }

  closeAll() {
    this.openMenuId.set(null);
    this.openPrivacyId.set(null);
  }

  executeAction(action: string, post: Post) {
    this.closeAll();

    if (action === 'Edit') {
      this.startEdit(post);
    }
    else if (action === 'Delete') {
      Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#00268D',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!',
        customClass: {
          popup: 'rounded-2xl shadow-xl border border-gray-100',
          title: 'text-xl font-bold text-gray-800',
          htmlContainer: 'text-sm text-gray-500',
          confirmButton: 'px-6 py-2.5 rounded-xl font-bold shadow-sm transition-colors',
          cancelButton: 'px-6 py-2.5 rounded-xl font-bold text-gray-700 shadow-sm border border-gray-200 transition-colors'
        },
        buttonsStyling: false
      }).then((result: any) => {
        if (result.isConfirmed) {
          this.postsService.deletePost(post._id).subscribe({
            next: () => {
              this.notiflow.success('Post deleted successfully!');
              this.getPostsData();
            },
            error: (err: any) => {
              console.error(err);
              this.notiflow.error('Failed to delete post');
            }
          });
        }
      });
    }
    else if (action === 'Save') {
      this.postsService.bookmarkPost(post._id).subscribe({
        next: () => {
          this.notiflow.success(post.bookmarked ? 'Removed from saved' : 'Post saved successfully!');
          this.getPostsData();
        },
        error: (err: any) => {
          console.error(err);
          this.notiflow.error('Failed to save post');
        }
      });
    }
  }
}