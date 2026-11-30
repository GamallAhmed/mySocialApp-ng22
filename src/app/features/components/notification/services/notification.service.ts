import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, PLATFORM_ID, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../core/environments/environment';

@Service()
export class NotificationService {
  private readonly httpClient = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  private getHeaders(): HttpHeaders {
    let token = '';
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token') || '';
    }
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  getNotifications(): Observable<any> {
    return this.httpClient.get(`${environment.baseUrl}/notifications`, {
      headers: this.getHeaders(),
    });
  }

  getUnreadCount(): Observable<any> {
    return this.httpClient.get(`${environment.baseUrl}/notifications/unread-count`, {
      headers: this.getHeaders(),
    });
  }

  markAsRead(notificationId: string): Observable<any> {
    return this.httpClient.patch(
      `${environment.baseUrl}/notifications/${notificationId}/read`,
      {},
      { headers: this.getHeaders() },
    );
  }

  markAllAsRead(): Observable<any> {
    return this.httpClient.patch(
      `${environment.baseUrl}/notifications/read-all`,
      {},
      { headers: this.getHeaders() },
    );
  }
}
