const cron = require('node-cron');
const Notification = require('../models/Notification');
const Hearing = require('../models/Hearing');
const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const emailService = require('./emailService');
const smsService = require('./smsService');

class NotificationService {
  constructor() {
    this.isInitialized = false;
    this.scheduledJobs = new Map();
  }

  initialize() {
    if (this.isInitialized) return;
    
    console.log('Initializing Notification Service...');
    this.setupCronJobs();
    this.isInitialized = true;
    console.log('Notification Service initialized successfully');
  }

  setupCronJobs() {
    // Check for pending notifications every minute
    cron.schedule('* * * * *', () => {
      this.processPendingNotifications();
    });

    // Check for upcoming hearings every 5 minutes
    cron.schedule('*/5 * * * *', () => {
      this.checkUpcomingHearings();
    });

    // Send daily schedules at 6 AM
    cron.schedule('0 6 * * *', () => {
      this.sendDailySchedules();
    });

    // Clean up old notifications daily at midnight
    cron.schedule('0 0 * * *', () => {
      this.cleanupExpiredNotifications();
    });

    console.log('Notification cron jobs scheduled');
  }

  async createNotification(data) {
    try {
      const notification = new Notification(data);
      await notification.save();
      
      // If scheduled for immediate delivery, process it
      if (notification.scheduledFor <= new Date()) {
        await this.processNotification(notification);
      }
      
      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  async processPendingNotifications() {
    try {
      const pendingNotifications = await Notification.findPending();
      
      for (const notification of pendingNotifications) {
        await this.processNotification(notification);
      }
    } catch (error) {
      console.error('Error processing pending notifications:', error);
    }
  }

  async processNotification(notification) {
    try {
      const user = notification.toUser || await User.findById(notification.toUserId);
      if (!user) {
        notification.status = 'failed';
        await notification.save();
        return;
      }

      const deliveryPromises = [];

      // Send email if enabled
      if (notification.channels.email.enabled) {
        deliveryPromises.push(this.sendEmailNotification(notification, user));
      }

      // Send SMS if enabled
      if (notification.channels.sms.enabled) {
        deliveryPromises.push(this.sendSmsNotification(notification, user));
      }

      // Send push notification if enabled (placeholder for future implementation)
      if (notification.channels.push.enabled) {
        deliveryPromises.push(this.sendPushNotification(notification, user));
      }

      await Promise.allSettled(deliveryPromises);
      
      // Update overall status
      notification.updateStatus();
      await notification.save();

    } catch (error) {
      console.error('Error processing notification:', error);
      notification.status = 'failed';
      await notification.save();
    }
  }

  async sendEmailNotification(notification, user) {
    try {
      let emailContent;

      if (notification.template) {
        emailContent = emailService.getEmailTemplate(notification.template, notification.templateData);
      } else {
        emailContent = {
          subject: notification.title,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2>${notification.title}</h2>
              <p>${notification.message}</p>
              ${notification.actionUrl ? `<a href="${notification.actionUrl}" style="background: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">${notification.actionText || 'View Details'}</a>` : ''}
            </div>
          `
        };
      }

      const result = await emailService.sendEmail(
        user.email,
        emailContent.subject,
        emailContent.html
      );

      if (result.success) {
        await notification.markEmailSent();
      } else {
        await notification.markError('email', result.error);
      }

      return result;
    } catch (error) {
      await notification.markError('email', error.message);
      throw error;
    }
  }

  async sendSmsNotification(notification, user) {
    try {
      let message = notification.message;

      // Truncate message for SMS (160 character limit)
      if (message.length > 160) {
        message = message.substring(0, 157) + '...';
      }

      const result = await smsService.sendSMS(user.phone, message);

      if (result.success) {
        await notification.markSmsSent();
      } else {
        await notification.markError('sms', result.error);
      }

      return result;
    } catch (error) {
      await notification.markError('sms', error.message);
      throw error;
    }
  }

  async sendPushNotification(notification, user) {
    try {
      // Placeholder for push notification implementation
      // This would integrate with services like Firebase Cloud Messaging
      console.log('Push notification would be sent to:', user.name);
      
      await notification.markPushSent();
      return { success: true };
    } catch (error) {
      await notification.markError('push', error.message);
      throw error;
    }
  }

  async checkUpcomingHearings() {
    try {
      const reminderIntervals = process.env.HEARING_REMINDER_DAYS 
        ? process.env.HEARING_REMINDER_DAYS.split(',').map(d => parseInt(d.trim()) * 24 * 60)
        : [4320, 1440]; // 3 days, 1 day in minutes

      const reminderHours = process.env.HEARING_REMINDER_HOURS 
        ? parseInt(process.env.HEARING_REMINDER_HOURS) * 60
        : 180; // 3 hours in minutes

      const allIntervals = [...reminderIntervals, reminderHours];

      for (const intervalMinutes of allIntervals) {
        await this.scheduleHearingReminders(intervalMinutes);
      }
    } catch (error) {
      console.error('Error checking upcoming hearings:', error);
    }
  }

  async scheduleHearingReminders(minutesBefore) {
    try {
      const targetTime = new Date();
      targetTime.setMinutes(targetTime.getMinutes() + minutesBefore);

      const upcomingHearings = await Hearing.find({
        date: {
          $gte: new Date(targetTime.getTime() - 5 * 60 * 1000), // 5 minutes buffer
          $lte: new Date(targetTime.getTime() + 5 * 60 * 1000)
        },
        status: { $in: ['scheduled', 'in_progress'] }
      })
      .populate('caseId')
      .populate('court')
      .populate({
        path: 'caseId',
        populate: {
          path: 'clientId lawyerId',
          select: 'name email phone'
        }
      });

      for (const hearing of upcomingHearings) {
        if (!hearing.caseId) continue;

        // Check if reminder already sent
        const existingReminder = await Notification.findOne({
          type: 'hearing_reminder',
          hearingId: hearing._id,
          toUserId: hearing.caseId.clientId._id,
          scheduledFor: {
            $gte: new Date(targetTime.getTime() - 10 * 60 * 1000),
            $lte: new Date(targetTime.getTime() + 10 * 60 * 1000)
          }
        });

        if (!existingReminder) {
          await this.createNotification({
            type: 'hearing_reminder',
            toUserId: hearing.caseId.clientId._id,
            fromUserId: hearing.caseId.lawyerId._id,
            title: `Hearing Reminder: ${hearing.title}`,
            message: `You have a hearing scheduled for ${hearing.title} on ${hearing.date.toDateString()} at ${hearing.time} in ${hearing.court?.name || 'the court'}.`,
            caseId: hearing.caseId._id,
            hearingId: hearing._id,
            priority: 'high',
            channels: {
              email: { enabled: true },
              sms: { enabled: minutesBefore <= 180 }, // SMS only for last 3 hours
              push: { enabled: true }
            },
            actionUrl: `/cases/${hearing.caseId._id}`,
            actionText: 'View Case',
            template: 'hearing_reminder',
            templateData: {
              clientName: hearing.caseId.clientId.name,
              hearingTitle: hearing.title,
              hearingDate: hearing.date.toDateString(),
              hearingTime: hearing.time,
              courtName: hearing.court?.name,
              caseTitle: hearing.caseId.title,
              lawyerName: hearing.caseId.lawyerId.name
            }
          });
        }
      }
    } catch (error) {
      console.error('Error scheduling hearing reminders:', error);
    }
  }

  async sendDailySchedules() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Get all lawyers with hearings today
      const hearingsToday = await Hearing.find({
        date: { $gte: today, $lt: tomorrow },
        status: { $in: ['scheduled', 'in_progress'] }
      })
      .populate('caseId')
      .populate('court')
      .populate({
        path: 'caseId',
        populate: {
          path: 'lawyerId',
          select: 'name email phone'
        }
      });

      // Group hearings by lawyer
      const lawyerHearings = {};
      hearingsToday.forEach(hearing => {
        if (hearing.caseId && hearing.caseId.lawyerId) {
          const lawyerId = hearing.caseId.lawyerId._id.toString();
          if (!lawyerHearings[lawyerId]) {
            lawyerHearings[lawyerId] = {
              lawyer: hearing.caseId.lawyerId,
              hearings: []
            };
          }
          lawyerHearings[lawyerId].hearings.push(hearing);
        }
      });

      // Send daily schedule to each lawyer
      for (const [lawyerId, data] of Object.entries(lawyerHearings)) {
        await this.createNotification({
          type: 'case_update',
          toUserId: lawyerId,
          title: `Daily Schedule - ${today.toDateString()}`,
          message: `You have ${data.hearings.length} hearing(s) scheduled for today.`,
          priority: 'medium',
          channels: {
            email: { enabled: true },
            sms: { enabled: false },
            push: { enabled: true }
          },
          template: 'daily_schedule',
          templateData: {
            lawyerName: data.lawyer.name,
            date: today.toDateString(),
            hearings: data.hearings.map(h => ({
              title: h.title,
              time: h.time,
              court: h.court?.name,
              caseTitle: h.caseId.title
            }))
          }
        });
      }
    } catch (error) {
      console.error('Error sending daily schedules:', error);
    }
  }

  async cleanupExpiredNotifications() {
    try {
      const result = await Notification.cleanupExpired();
      console.log(`Cleaned up ${result.deletedCount} expired notifications`);
    } catch (error) {
      console.error('Error cleaning up expired notifications:', error);
    }
  }

  // Specific notification creation methods
  async sendCaseUpdateNotification(caseId, userId, message, fromUserId = null) {
    return this.createNotification({
      type: 'case_update',
      toUserId: userId,
      fromUserId,
      title: 'Case Update',
      message,
      caseId,
      priority: 'medium',
      channels: {
        email: { enabled: true },
        sms: { enabled: false },
        push: { enabled: true }
      },
      actionUrl: `/cases/${caseId}`,
      actionText: 'View Case'
    });
  }

  async sendNewCaseRequestNotification(lawyerId, caseId, clientName) {
    return this.createNotification({
      type: 'new_case_request',
      toUserId: lawyerId,
      title: 'New Case Request',
      message: `You have received a new case request from ${clientName}.`,
      caseId,
      priority: 'high',
      channels: {
        email: { enabled: true },
        sms: { enabled: true },
        push: { enabled: true }
      },
      actionUrl: `/cases/${caseId}`,
      actionText: 'View Request'
    });
  }

  async sendCaseAcceptedNotification(clientId, caseId, lawyerName) {
    return this.createNotification({
      type: 'case_accepted',
      toUserId: clientId,
      title: 'Case Accepted',
      message: `Your case has been accepted by ${lawyerName}.`,
      caseId,
      priority: 'high',
      channels: {
        email: { enabled: true },
        sms: { enabled: true },
        push: { enabled: true }
      },
      actionUrl: `/cases/${caseId}`,
      actionText: 'View Case'
    });
  }

  async sendCaseRejectedNotification(clientId, caseId, lawyerName) {
    return this.createNotification({
      type: 'case_rejected',
      toUserId: clientId,
      title: 'Case Request Declined',
      message: `Your case request has been declined by ${lawyerName}.`,
      caseId,
      priority: 'medium',
      channels: {
        email: { enabled: true },
        sms: { enabled: false },
        push: { enabled: true }
      },
      actionUrl: `/lawyers`,
      actionText: 'Find Other Lawyers'
    });
  }

  async sendProfileApprovalNotification(lawyerId, approved = true) {
    const type = approved ? 'profile_approved' : 'profile_rejected';
    const title = approved ? 'Profile Approved' : 'Profile Rejected';
    const message = approved 
      ? 'Your lawyer profile has been approved and is now live!'
      : 'Your lawyer profile has been rejected. Please check the details and resubmit.';

    return this.createNotification({
      type,
      toUserId: lawyerId,
      title,
      message,
      priority: 'high',
      channels: {
        email: { enabled: true },
        sms: { enabled: approved },
        push: { enabled: true }
      },
      actionUrl: '/profile',
      actionText: approved ? 'View Profile' : 'Edit Profile'
    });
  }

  async sendDocumentUploadedNotification(userId, caseId, documentName, uploaderName) {
    return this.createNotification({
      type: 'document_uploaded',
      toUserId: userId,
      title: 'New Document Uploaded',
      message: `${uploaderName} has uploaded a new document: ${documentName}`,
      caseId,
      priority: 'medium',
      channels: {
        email: { enabled: true },
        sms: { enabled: false },
        push: { enabled: true }
      },
      actionUrl: `/cases/${caseId}`,
      actionText: 'View Documents'
    });
  }

  // Bulk notification methods
  async sendBulkNotification(userIds, notificationData) {
    const notifications = userIds.map(userId => ({
      ...notificationData,
      toUserId: userId
    }));

    return Promise.allSettled(
      notifications.map(data => this.createNotification(data))
    );
  }

  // Get user notification preferences (placeholder for future implementation)
  async getUserNotificationPreferences(userId) {
    // This would typically fetch from a user preferences table
    return {
      email: true,
      sms: true,
      push: true,
      hearingReminders: true,
      caseUpdates: true,
      marketing: false
    };
  }

  // Update notification preferences (placeholder for future implementation)
  async updateUserNotificationPreferences(userId, preferences) {
    // This would typically update a user preferences table
    console.log(`Updated notification preferences for user ${userId}:`, preferences);
    return { success: true };
  }
}

// Create singleton instance
const notificationService = new NotificationService();

// Auto-initialize when required
notificationService.initialize();

module.exports = notificationService;

