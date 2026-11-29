import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, PLATFORM_ID, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../core/environments/environment';

@Service()
export class ProfileService {
    private readonly httpClient=inject(HttpClient);
    private readonly platformId =inject(PLATFORM_ID);
    //Funcation To Get Header
    private getHeaders(): HttpHeaders {
    let token = '';
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token') || '';
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }
  //Get My Profile Data 
  getMyProfile():Observable<any>{
    return this.httpClient.get(`${environment.baseUrl}/users/profile-data`,{headers:this.getHeaders()});
  }

   getUserPosts(userId: string): Observable<any> {
    return this.httpClient.get(`${environment.baseUrl}/users/${userId}/posts`, { headers: this.getHeaders() });
  }
  // Change Password 
  changePassword(data: any): Observable<any> {
    return this.httpClient.patch(`${environment.baseUrl}/users/change-password`, data, { headers: this.getHeaders() });
  }
  //Upload Photo  
  uploadPhoto(formData: FormData): Observable<any> {
    return this.httpClient.put(`${environment.baseUrl}/users/upload-photo`, formData, { headers: this.getHeaders() });
  }

  // Get Saved Posts
  getBookmarks(): Observable<any> {
    return this.httpClient.get(`${environment.baseUrl}/users/bookmarks`, { headers: this.getHeaders() });
  }
  
  getFollowSuggestions(): Observable<any> {
    return this.httpClient.get(`${environment.baseUrl}/users/suggestions`, { headers: this.getHeaders() });
  }

  followUser(userId: string): Observable<any> {
    return this.httpClient.put(`${environment.baseUrl}/users/${userId}/follow`, {}, { headers: this.getHeaders() });
  }

}
