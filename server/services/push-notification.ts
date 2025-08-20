import webpush from 'web-push';
import { storage } from '../storage';
import type { Alert, RouteAlertPreference } from '@shared/schema';

// Generate VAPID keys if not set (for development)
// In production, these should be set as environment variables
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || 'BLf5PnDEb0QqF3BXhZmqVJlXjXsKqgZXGWPvKYE0bp-sBX0r6cPGTYK7OZQvCxfRoENob34NkkCuWJxqUvQR8Vs';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || 'qLJMocGOfQ87H-LfAUNlZ0T0QLUd1bgmKN76jIQdKZE';
const VAPID_EMAIL = process.env.VAPID_EMAIL || 'mailto:admin@aucklandtraffic.co.nz';

// Initialize web-push
webpush.setVapidDetails(VAPID_EMAIL, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

export class PushNotificationService {
  /**
   * Get VAPID public key for client subscription
   */
  getVapidPublicKey(): string {
    return VAPID_PUBLIC_KEY;
  }

  /**
   * Send push notification to a specific subscription
   */
  async sendNotification(subscription: any, payload: any): Promise<void> {
    try {
      const pushSubscription = {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth,
        },
      };

      await webpush.sendNotification(
        pushSubscription,
        JSON.stringify(payload)
      );
      
      // Update last used timestamp
      await storage.updatePushSubscriptionLastUsed(subscription.id);
    } catch (error: any) {
      // Handle expired or invalid subscriptions
      if (error.statusCode === 410) {
        // Subscription expired, remove it
        await storage.deletePushSubscription(subscription.endpoint);
      }
      throw error;
    }
  }

  /**
   * Check if an alert matches user's route preferences
   */
  alertMatchesRoute(alert: Alert, routePreference: RouteAlertPreference): boolean {
    // Check if alert is on one of the motorways in the route
    if (!routePreference.motorways.includes(alert.motorway)) {
      return false;
    }

    // Check severity filter
    const severityFilter = routePreference.severityFilter || ['medium', 'high', 'critical'];
    if (!severityFilter.includes(alert.severity)) {
      return false;
    }

    // Check notification time windows if configured
    if (routePreference.notificationTimes) {
      const times = routePreference.notificationTimes as any;
      if (times.enabled && times.windows) {
        const now = new Date();
        const currentHour = now.getHours();
        const currentDay = now.getDay(); // 0 = Sunday

        // Check if current time is within any window
        const inWindow = times.windows.some((window: any) => {
          if (window.days && !window.days.includes(currentDay)) {
            return false;
          }
          
          const [startHour, startMin] = (window.startTime || '00:00').split(':').map(Number);
          const [endHour, endMin] = (window.endTime || '23:59').split(':').map(Number);
          
          const currentMinutes = currentHour * 60 + now.getMinutes();
          const startMinutes = startHour * 60 + startMin;
          const endMinutes = endHour * 60 + endMin;
          
          return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
        });

        if (!inWindow) {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Process a new alert and send notifications to relevant users
   */
  async processAlertForNotifications(alert: Alert): Promise<void> {
    try {
      // Get all users with route preferences
      const allUsers = await storage.getUsers();
      
      for (const user of allUsers) {
        // Get user's route preferences
        const routePreferences = await storage.getUserRoutePreferences(user.id);
        
        // Check which routes match this alert
        const matchingRoutes = routePreferences.filter(
          route => route.enabled && this.alertMatchesRoute(alert, route)
        );

        if (matchingRoutes.length > 0) {
          // Get user's push subscriptions
          const subscriptions = await storage.getUserPushSubscriptions(user.id);
          
          if (subscriptions.length > 0) {
            // Prepare notification payload
            const payload = {
              title: `Traffic Alert: ${alert.title}`,
              body: alert.description,
              icon: '/icons/icon-192x192.svg',
              badge: '/icons/icon-192x192.svg',
              data: {
                alertId: alert.id,
                motorway: alert.motorway,
                severity: alert.severity,
                url: `/?alert=${alert.id}`,
              },
              actions: [
                {
                  action: 'view',
                  title: 'View Details',
                },
                {
                  action: 'dismiss',
                  title: 'Dismiss',
                },
              ],
            };

            // Send to all user's subscriptions
            for (const subscription of subscriptions) {
              try {
                await this.sendNotification(subscription, payload);
                
                // Save notification history
                await storage.saveNotification({
                  userId: user.id,
                  alertId: alert.id,
                  routePreferenceId: matchingRoutes[0].id,
                  status: 'sent',
                });
              } catch (error) {
                console.error(`Failed to send notification to ${user.email}:`, error);
                
                // Save failed notification
                await storage.saveNotification({
                  userId: user.id,
                  alertId: alert.id,
                  routePreferenceId: matchingRoutes[0].id,
                  status: 'failed',
                });
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error processing alert for notifications:', error);
    }
  }

  /**
   * Send test notification to a user
   */
  async sendTestNotification(userId: string): Promise<void> {
    const subscriptions = await storage.getUserPushSubscriptions(userId);
    
    if (subscriptions.length === 0) {
      throw new Error('No push subscriptions found for user');
    }

    const payload = {
      title: 'Test Notification',
      body: 'This is a test notification from Auckland Traffic Monitor',
      icon: '/icons/icon-192x192.svg',
      badge: '/icons/icon-192x192.svg',
      data: {
        test: true,
        timestamp: new Date().toISOString(),
      },
    };

    for (const subscription of subscriptions) {
      await this.sendNotification(subscription, payload);
    }
  }
}

export const pushNotificationService = new PushNotificationService();