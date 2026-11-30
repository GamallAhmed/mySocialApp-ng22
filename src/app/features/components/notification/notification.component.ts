
import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser, DatePipe } from '@angular/common';
import { NotificationService } from './services/notification.service';
import { NotiflowService } from 'ngx-notiflow';

interface NotificationItem {
  _id: string;
  type: 'like' | 'comment' | 'follow' | 'share' | string;
  isRead: boolean;
  createdAt: string;
  sender?: {
    name?: string;
    photo?: string;
  };
}

type NotificationTab = 'all' | 'unread';

@Component({
  selector: 'app-notification',
  imports: [DatePipe],
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.css',
})
export class NotificationComponent implements OnInit {

  private readonly notificationService = inject(NotificationService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly notiflow = inject(NotiflowService);

  notifications = signal<NotificationItem[]>([]);
  unreadCount = signal<number>(0);
  isLoading = signal<boolean>(true);

  activeTab = signal<NotificationTab>('all');

  // Filter notifications based on active tab
  filteredNotifications = computed(() => {
    const allNotifications = this.notifications();

    if (this.activeTab() === 'unread') {
      return allNotifications.filter(notif => !notif.isRead);
    }

    return allNotifications;
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchData();
    }
  }

  // Fetch notifications and unread count
  fetchData(): void {
    this.isLoading.set(true);

    this.notificationService.getNotifications().subscribe({
      next: (res: any) => {
        const data = res.data;

        this.notifications.set(
          data.notifications || data || []
        );

        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching notifications:', err);
        this.isLoading.set(false);
        this.notiflow.error('Failed to load notifications');
      }
    });

    this.notificationService.getUnreadCount().subscribe({
      next: (res: any) => {
        this.unreadCount.set(
          res.data.count ?? res.data.unreadCount ?? 0
        );
      },
      error: (err) => {
        console.error('Error fetching unread count:', err);
      }
    });
  }

  // Mark all notifications as read
  markAllAsRead(): void {
    if (this.unreadCount() === 0) return;

    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications.update(notifications =>
          notifications.map(notif => ({
            ...notif,
            isRead: true
          }))
        );

        this.unreadCount.set(0);

        this.notiflow.success('All notifications marked as read');
      },
      error: (err) => {
        console.error('Error marking all as read:', err);
        this.notiflow.error('Failed to update notifications');
      }
    });
  }

  // Mark a single notification as read
  markAsRead(id: string): void {
    const notification = this.notifications().find(
      notif => notif._id === id
    );

    if (!notification || notification.isRead) return;

    this.notificationService.markAsRead(id).subscribe({
      next: () => {
        this.notifications.update(notifications =>
          notifications.map(notif =>
            notif._id === id
              ? { ...notif, isRead: true }
              : notif
          )
        );

        this.unreadCount.update(count => Math.max(0, count - 1));
      },
      error: (err) => {
        console.error('Error marking notification as read:', err);
        this.notiflow.error('Failed to mark notification as read');
      }
    });
  }
}
