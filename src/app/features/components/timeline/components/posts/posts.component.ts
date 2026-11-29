import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, DatePipe, TitleCasePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PostsService } from './services/posts.service';
import { Post } from './models/post.interface';
import { NotiflowService } from 'ngx-notiflow';
import Swal from 'sweetalert2';

@Component({
  imports: [DatePipe, TitleCasePipe, ReactiveFormsModule],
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

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('user');
      if (user) {
        this.userId.set(JSON.parse(user)._id);
      }
      this.getPostsData();
    }
  }

  getPostsData(): void {
    this.postsService.getAllPosts().subscribe({
      next: (res) => {
        this.allPosts.set(res.data.posts);
      },
      error: (err) => {
        console.error('Error fetching posts:', err);
        this.notiflow.error('Failed to load posts');
      }
    });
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
        next: (res) => {
          this.notiflow.success('Post updated successfully!');
          this.cancelEdit(); 
          this.getPostsData(); 
        },
        error: (err) => {
          console.error(err);
          this.notiflow.error('Failed to update post');
        }
      });
    } else {
      this.postsService.createPost(formData).subscribe({
        next: (res) => {
          this.notiflow.success('Post created successfully!');
          this.postForm.reset({ privacy: 'public' });
          this.removeImage();
          this.getPostsData();
        },
        error: (err) => {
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
      error: (err) => console.error('Error liking post:', err)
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
        confirmButtonText: 'Yes, delete it!'
      }).then((result) => {
        if (result.isConfirmed) {
          this.postsService.deletePost(post._id).subscribe({
            next: () => {
              this.notiflow.success('Post deleted successfully!');
              this.getPostsData(); 
            },
            error: (err) => {
              console.error(err);
              this.notiflow.error('Failed to delete post');
            }
          });
        }
      });
    }
    else if (action === 'Save') {
      this.postsService.bookmarkPost(post._id).subscribe({
        next: (res) => {
          this.notiflow.success(post.bookmarked ? 'Removed from saved' : 'Post saved successfully!');
          this.getPostsData();
        },
        error: (err) => {
          console.error(err);
          this.notiflow.error('Failed to save post');
        }
      });
    }
  }
}