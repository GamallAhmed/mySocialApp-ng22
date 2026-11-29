import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, PLATFORM_ID, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../core/environments/environment';
import { isPlatformBrowser } from '@angular/common';

@Service()
export class PostsService {
   private readonly httpClient = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  // دالة بترجع الـ Headers (بتتنفذ وقت الطلب مش وقت إنشاء الـ Service)
  private getHeaders(): HttpHeaders {
    let token = '';
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token') || '';
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  getAllPosts(): Observable<any> {
    return this.httpClient.get(`${environment.baseUrl}/posts`, { headers: this.getHeaders() });
  }

  getSinglePosts(postId: string): Observable<any> {
    return this.httpClient.get(`${environment.baseUrl}/posts/${postId}`, { headers: this.getHeaders() });
  }
  
deletePost(postId: string): Observable<any> {
  return this.httpClient.delete(`${environment.baseUrl}/posts/${postId}`, { headers: this.getHeaders() });
}

  createPost(data: object): Observable<any> {
    return this.httpClient.post(`${environment.baseUrl}/posts`, data, { headers: this.getHeaders() });
  }
  updatePost(postId: string, data: FormData):Observable<any>{
    return this.httpClient.put(`${environment.baseUrl}/posts/${postId}`,data, { headers: this.getHeaders()})
  }
    likePost(postId: string): Observable<any> {
    return this.httpClient.put(`${environment.baseUrl}/posts/${postId}/like`, {}, { headers: this.getHeaders() });
  }
    // Save PosT
  bookmarkPost(postId: string): Observable<any> {
    return this.httpClient.put(`${environment.baseUrl}/posts/${postId}/bookmark`, {}, { headers: this.getHeaders() });
  }
   getHomeFeed(limit: number = 10): Observable<any> {
    return this.httpClient.get(`${environment.baseUrl}/posts/feed?only=following&limit=${limit}`, { headers: this.getHeaders() });
  }
    getPostLikes(postId: string): Observable<any> {
    return this.httpClient.get(`${environment.baseUrl}/posts/${postId}/likes`, { headers: this.getHeaders() });
  }

  sharePost(postId: string): Observable<any> {
    return this.httpClient.post(`${environment.baseUrl}/posts/${postId}/share`, {}, { headers: this.getHeaders() });
  }
}
