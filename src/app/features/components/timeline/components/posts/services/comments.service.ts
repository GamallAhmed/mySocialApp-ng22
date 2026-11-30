import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../core/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CommentsService {
  private readonly httpClient = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  private getHeaders(): HttpHeaders {
    let token = '';
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token') || '';
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // 1. Get Post Comments
  getPostComments(postId: string, page: number = 1, limit: number = 10): Observable<any> {
    return this.httpClient.get(
      `${environment.baseUrl}/posts/${postId}/comments?page=${page}&limit=${limit}`,
      { headers: this.getHeaders() }
    );
  }

  // 2. Create Comment (لاحظ إنها على /comments مباشرة)
  createComment(data: object | FormData): Observable<any> {
    return this.httpClient.post(
      `${environment.baseUrl}/comments`,
      data,
      { headers: this.getHeaders() }
    );
  }

  // 3. Get Comment Replies
  getCommentReplies(postId: string, commentId: string, page: number = 1, limit: number = 10): Observable<any> {
    return this.httpClient.get(
      `${environment.baseUrl}/posts/${postId}/comments/${commentId}/replies?page=${page}&limit=${limit}`,
      { headers: this.getHeaders() }
    );
  }

  // 4. Create Reply
  createReply(postId: string, commentId: string, data: object | FormData): Observable<any> {
    return this.httpClient.post(
      `${environment.baseUrl}/posts/${postId}/comments/${commentId}/replies`,
      data,
      { headers: this.getHeaders() }
    );
  }

  // 5. Update Comment
  updateComment(postId: string, commentId: string, data: object | FormData): Observable<any> {
    return this.httpClient.put(
      `${environment.baseUrl}/posts/${postId}/comments/${commentId}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  // 6. Delete Comment
  deleteComment(postId: string, commentId: string): Observable<any> {
    return this.httpClient.delete(
      `${environment.baseUrl}/posts/${postId}/comments/${commentId}`,
      { headers: this.getHeaders() }
    );
  }

  // 7. Like / Unlike Comment
  toggleLikeComment(postId: string, commentId: string): Observable<any> {
    return this.httpClient.put(
      `${environment.baseUrl}/posts/${postId}/comments/${commentId}/like`,
      {},
      { headers: this.getHeaders() }
    );
  }
}