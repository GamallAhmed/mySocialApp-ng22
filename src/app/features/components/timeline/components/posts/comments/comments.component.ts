import { Component, inject, Input, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { CommonModule, DatePipe, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommentsService } from '../services/comments.service';
import { CommentReply, PostComment } from '../models/comment.interface';
import { NotiflowService } from 'ngx-notiflow';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-comments',
  imports: [CommonModule, DatePipe, ReactiveFormsModule],
  templateUrl: './comments.component.html',
})
export class CommentsComponent implements OnInit {
  @Input({ required: true }) postId!: string;
  @Input() currentUserId: string = '';
  @Input() currentUserName: string = '';
  @Input() currentUserPhoto: string = 'https://i.pravatar.cc/150?img=11';

  private readonly commentsService = inject(CommentsService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly fb = inject(FormBuilder);
  private readonly notiflow = inject(NotiflowService);

  comments = signal<PostComment[]>([]);
  isLoading = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);

  // إدارة التعديل على كومنت
  editingCommentId = signal<string | null>(null);

  // إدارة الردود (Replies) على كل كومنت
  openRepliesId = signal<string | null>(null);
  repliesMap = signal<Record<string, CommentReply[]>>({});
  loadingRepliesId = signal<string | null>(null);
  replyingToCommentId = signal<string | null>(null);

  commentForm: FormGroup = this.fb.group({
    content: ['', [Validators.required]]
  });

  editCommentForm: FormGroup = this.fb.group({
    content: ['', [Validators.required]]
  });

  replyForm: FormGroup = this.fb.group({
    content: ['', [Validators.required]]
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId) && this.postId) {
      this.loadComments();
    }
  }

  loadComments(): void {
    this.isLoading.set(true);
    this.commentsService.getPostComments(this.postId).subscribe({
      next: (res: any) => {
        const list = res?.data?.comments || res?.comments || res?.data || [];
        this.comments.set(list);
        this.isLoading.set(false);
      },
      error: (err: any) => {
        console.error('Error loading comments:', err);
        this.isLoading.set(false);
        this.notiflow.error('Failed to load comments');
      }
    });
  }

  onCreateComment(): void {
    const text = this.commentForm.value.content?.trim();
    if (!text || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    // ملاحظة: لو الباك إند متوقع `body` بدل `content` أو `postId` بدل `post` عدّل المفتاح هنا بسهولة
    const payload = {
      content: text,
      post: this.postId
    };

    this.commentsService.createComment(payload).subscribe({
      next: () => {
        this.commentForm.reset();
        this.isSubmitting.set(false);
        this.notiflow.success('Comment added!');
        this.loadComments();
      },
      error: (err: any) => {
        console.error('Error creating comment:', err);
        this.isSubmitting.set(false);
        this.notiflow.error('Failed to add comment');
      }
    });
  }

  startEditComment(comment: PostComment): void {
    this.editingCommentId.set(comment._id);
    this.editCommentForm.patchValue({
      content: comment.content || comment.body || ''
    });
  }

  cancelEditComment(): void {
    this.editingCommentId.set(null);
    this.editCommentForm.reset();
  }

  onUpdateComment(commentId: string): void {
    const text = this.editCommentForm.value.content?.trim();
    if (!text) return;

    const payload = { content: text };
    this.commentsService.updateComment(this.postId, commentId, payload).subscribe({
      next: () => {
        this.editingCommentId.set(null);
        this.notiflow.success('Comment updated!');
        this.loadComments();
      },
      error: (err: any) => {
        console.error('Error updating comment:', err);
        this.notiflow.error('Failed to update comment');
      }
    });
  }

  onDeleteComment(commentId: string): void {
    Swal.fire({
      title: 'Delete comment?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#00268D',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
      buttonsStyling: false,
      customClass: {
        popup: 'rounded-2xl shadow-xl border border-gray-100',
        title: 'text-xl font-bold text-gray-800',
        htmlContainer: 'text-sm text-gray-500',
        confirmButton: 'px-5 py-2 rounded-xl font-bold text-white bg-mainColor hover:bg-blue-900 mr-2 cursor-pointer',
        cancelButton: 'px-5 py-2 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 cursor-pointer'
      }
    }).then((result: any) => {
      if (result.isConfirmed) {
        this.commentsService.deleteComment(this.postId, commentId).subscribe({
          next: () => {
            this.notiflow.success('Comment deleted');
            this.loadComments();
          },
          error: (err: any) => {
            console.error('Error deleting comment:', err);
            this.notiflow.error('Failed to delete comment');
          }
        });
      }
    });
  }

  onToggleLikeComment(commentId: string): void {
    this.commentsService.toggleLikeComment(this.postId, commentId).subscribe({
      next: () => {
        this.loadComments();
      },
      error: (err: any) => {
        console.error('Error liking comment:', err);
      }
    });
  }

  toggleReplies(commentId: string): void {
    if (this.openRepliesId() === commentId) {
      this.openRepliesId.set(null);
      return;
    }
    this.openRepliesId.set(commentId);
    this.loadReplies(commentId);
  }

  loadReplies(commentId: string): void {
    this.loadingRepliesId.set(commentId);
    this.commentsService.getCommentReplies(this.postId, commentId).subscribe({
      next: (res: any) => {
        const list = res?.data?.replies || res?.replies || res?.data || [];
        this.repliesMap.update(prev => ({ ...prev, [commentId]: list }));
        this.loadingRepliesId.set(null);
      },
      error: (err: any) => {
        console.error('Error loading replies:', err);
        this.loadingRepliesId.set(null);
      }
    });
  }

  openReplyBox(commentId: string): void {
    this.openRepliesId.set(commentId);
    this.replyingToCommentId.set(this.replyingToCommentId() === commentId ? null : commentId);
    if (!this.repliesMap()[commentId]) {
      this.loadReplies(commentId);
    }
  }

  onCreateReply(commentId: string): void {
    const text = this.replyForm.value.content?.trim();
    if (!text) return;

    const payload = { content: text };
    this.commentsService.createReply(this.postId, commentId, payload).subscribe({
      next: () => {
        this.replyForm.reset();
        this.replyingToCommentId.set(null);
        this.notiflow.success('Reply added!');
        this.loadReplies(commentId);
        this.loadComments();
      },
      error: (err: any) => {
        console.error('Error creating reply:', err);
        this.notiflow.error('Failed to add reply');
      }
    });
  }
}