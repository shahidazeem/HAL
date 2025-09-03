const nodemailer = require('nodemailer');
const emailTemplates = require('../templates/emailTemplates');

class EmailService {
  constructor() {
    this.transporter = null;
    this.isInitialized = false;
    this.initializeTransporter();
  }

  initializeTransporter() {
    try {
      // Check if required environment variables are set
      if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn('Email service configuration incomplete. Email service disabled.');
        console.warn('Required: EMAIL_HOST, EMAIL_USER, EMAIL_PASS');
        return;
      }

      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT || 587,
        secure: process.env.EMAIL_PORT == 465, // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
        tls: {
          rejectUnauthorized: false
        }
      });

      // Verify connection configuration
      this.transporter.verify((error, success) => {
        if (error) {
          console.error('Email service configuration error:', error);
          this.isInitialized = false;
        } else {
          console.log('Email service is ready to send messages');
          this.isInitialized = true;
        }
      });
    } catch (error) {
      console.error('Failed to initialize email service:', error);
      this.isInitialized = false;
    }
  }

  async sendEmail(to, subject, html, text = null) {
    try {
      if (!this.transporter) {
        throw new Error('Email service not initialized');
      }

      const mailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: Array.isArray(to) ? to.join(',') : to,
        subject,
        html,
        text: text || this.stripHtml(html)
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('Email sending error:', error);
      return { success: false, error: error.message };
    }
  }

  stripHtml(html) {
    return html.replace(/<[^>]*>/g, '');
  }

  // Email templates
  getEmailTemplate(type, data) {
    const templates = {
      verification: this.getVerificationTemplate(data),
      welcome: this.getWelcomeTemplate(data),
      passwordReset: this.getPasswordResetTemplate(data),
      hearingReminder: this.getHearingReminderTemplate(data),
      caseUpdate: this.getCaseUpdateTemplate(data),
      lawyerApproval: this.getLawyerApprovalTemplate(data),
      lawyerRejection: this.getLawyerRejectionTemplate(data),
      newCaseRequest: this.getNewCaseRequestTemplate(data),
      caseAccepted: this.getCaseAcceptedTemplate(data),
      caseRejected: this.getCaseRejectedTemplate(data),
      dailySchedule: this.getDailyScheduleTemplate(data),
      adApproval: this.getAdApprovalTemplate(data),
      adRejection: this.getAdRejectionTemplate(data),
      adExpiring: this.getAdExpiringTemplate(data)
    };

    return templates[type] || null;
  }

  getVerificationTemplate(data) {
    return {
      subject: 'Verify Your Email Address',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #1f2937; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .button { 
              display: inline-block; 
              background: #3b82f6; 
              color: white; 
              padding: 12px 24px; 
              text-decoration: none; 
              border-radius: 5px; 
              margin: 20px 0; 
            }
            .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Email Verification</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.name},</h2>
              <p>Thank you for registering with our Online Lawyer Hiring Platform. Please verify your email address to activate your account.</p>
              <p>Click the button below to verify your email:</p>
              <a href="${data.verificationUrl}" class="button">Verify Email</a>
              <p>Or copy and paste this link in your browser:</p>
              <p>${data.verificationUrl}</p>
              <p>This verification link will expire in 24 hours.</p>
              <p>If you didn't create an account, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>&copy; 2023 Online Lawyer Hiring Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };
  }

  getWelcomeTemplate(data) {
    return {
      subject: 'Welcome to Online Lawyer Hiring Platform',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #10b981; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .button { 
              display: inline-block; 
              background: #3b82f6; 
              color: white; 
              padding: 12px 24px; 
              text-decoration: none; 
              border-radius: 5px; 
              margin: 20px 0; 
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome!</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.name},</h2>
              <p>Welcome to our Online Lawyer Hiring Platform! Your account has been successfully verified.</p>
              ${data.role === 'lawyer' ? `
                <p>As a lawyer, you can now:</p>
                <ul>
                  <li>Create and manage your professional profile</li>
                  <li>Receive case requests from clients</li>
                  <li>Manage hearings and case documents</li>
                  <li>Communicate with clients</li>
                </ul>
                <p>Please complete your profile to start receiving case requests.</p>
              ` : `
                <p>As a client, you can now:</p>
                <ul>
                  <li>Search and browse lawyer profiles</li>
                  <li>Submit case requests to lawyers</li>
                  <li>Track your case progress</li>
                  <li>Communicate with your lawyer</li>
                </ul>
                <p>Start by searching for lawyers in your area.</p>
              `}
              <a href="${data.dashboardUrl}" class="button">Go to Dashboard</a>
            </div>
          </div>
        </body>
        </html>
      `
    };
  }

  getPasswordResetTemplate(data) {
    return {
      subject: 'Reset Your Password',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #ef4444; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .button { 
              display: inline-block; 
              background: #ef4444; 
              color: white; 
              padding: 12px 24px; 
              text-decoration: none; 
              border-radius: 5px; 
              margin: 20px 0; 
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.name},</h2>
              <p>You requested to reset your password. Click the button below to set a new password:</p>
              <a href="${data.resetUrl}" class="button">Reset Password</a>
              <p>Or copy and paste this link in your browser:</p>
              <p>${data.resetUrl}</p>
              <p>This reset link will expire in 1 hour.</p>
              <p>If you didn't request this, please ignore this email.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };
  }

  getHearingReminderTemplate(data) {
    return {
      subject: `Hearing Reminder: ${data.hearingTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #f59e0b; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .info-box { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #f59e0b; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Hearing Reminder</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.clientName},</h2>
              <p>This is a reminder for your upcoming hearing:</p>
              <div class="info-box">
                <h3>${data.hearingTitle}</h3>
                <p><strong>Date:</strong> ${data.hearingDate}</p>
                <p><strong>Time:</strong> ${data.hearingTime}</p>
                <p><strong>Court:</strong> ${data.courtName}</p>
                <p><strong>Case:</strong> ${data.caseTitle}</p>
                <p><strong>Lawyer:</strong> ${data.lawyerName}</p>
              </div>
              <p>Please make sure to arrive 15 minutes early and bring all necessary documents.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };
  }

  getCaseUpdateTemplate(data) {
    return {
      subject: `Case Update: ${data.caseTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .button { 
              display: inline-block; 
              background: #3b82f6; 
              color: white; 
              padding: 12px 24px; 
              text-decoration: none; 
              border-radius: 5px; 
              margin: 20px 0; 
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Case Update</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.clientName},</h2>
              <p>There's an update on your case: <strong>${data.caseTitle}</strong></p>
              <p>${data.updateMessage}</p>
              <a href="${data.caseUrl}" class="button">View Case Details</a>
            </div>
          </div>
        </body>
        </html>
      `
    };
  }

  getLawyerApprovalTemplate(data) {
    return {
      subject: 'Your Lawyer Profile Has Been Approved',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #10b981; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .button { 
              display: inline-block; 
              background: #10b981; 
              color: white; 
              padding: 12px 24px; 
              text-decoration: none; 
              border-radius: 5px; 
              margin: 20px 0; 
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Profile Approved!</h1>
            </div>
            <div class="content">
              <h2>Congratulations ${data.lawyerName},</h2>
              <p>Your lawyer profile has been approved and is now live on our platform!</p>
              <p>You can now start receiving case requests from clients.</p>
              <a href="${data.profileUrl}" class="button">View Your Profile</a>
            </div>
          </div>
        </body>
        </html>
      `
    };
  }

  getDailyScheduleTemplate(data) {
    return {
      subject: `Daily Schedule - ${data.date}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #6366f1; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .hearing { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #6366f1; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Daily Schedule</h1>
              <p>${data.date}</p>
            </div>
            <div class="content">
              <h2>Hello ${data.lawyerName},</h2>
              <p>Here's your schedule for today:</p>
              ${data.hearings.map(hearing => `
                <div class="hearing">
                  <h3>${hearing.title}</h3>
                  <p><strong>Time:</strong> ${hearing.time}</p>
                  <p><strong>Court:</strong> ${hearing.court}</p>
                  <p><strong>Case:</strong> ${hearing.caseTitle}</p>
                </div>
              `).join('')}
              ${data.hearings.length === 0 ? '<p>No hearings scheduled for today.</p>' : ''}
            </div>
          </div>
        </body>
        </html>
      `
    };
  }

  // Specific email sending methods
  async sendVerificationEmail(user, verificationToken) {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
    const template = this.getEmailTemplate('verification', {
      name: user.name,
      verificationUrl
    });
    
    return this.sendEmail(user.email, template.subject, template.html);
  }

  async sendWelcomeEmail(user) {
    const dashboardUrl = `${process.env.FRONTEND_URL}/dashboard`;
    const template = this.getEmailTemplate('welcome', {
      name: user.name,
      role: user.role,
      dashboardUrl
    });
    
    return this.sendEmail(user.email, template.subject, template.html);
  }

  async sendPasswordResetEmail(user, resetToken) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    const template = this.getEmailTemplate('passwordReset', {
      name: user.name,
      resetUrl
    });
    
    return this.sendEmail(user.email, template.subject, template.html);
  }

  async sendHearingReminderEmail(user, hearing, caseData) {
    const template = this.getEmailTemplate('hearingReminder', {
      clientName: user.name,
      hearingTitle: hearing.title,
      hearingDate: hearing.date.toDateString(),
      hearingTime: hearing.time,
      courtName: hearing.court.name,
      caseTitle: caseData.title,
      lawyerName: caseData.lawyer.name
    });
    
    return this.sendEmail(user.email, template.subject, template.html);
  }

  async sendDailyScheduleEmail(lawyer, hearings, date) {
    const template = this.getEmailTemplate('dailySchedule', {
      lawyerName: lawyer.name,
      date: date.toDateString(),
      hearings: hearings.map(hearing => ({
        title: hearing.title,
        time: hearing.time,
        court: hearing.court.name,
        caseTitle: hearing.case.title
      }))
    });
    
    return this.sendEmail(lawyer.email, template.subject, template.html);
  }

  // New email methods using the email templates
  async sendWelcomeEmailNew(userEmail, userName) {
    const html = emailTemplates.welcomeEmail(userName);
    return await this.sendEmail(userEmail, 'Welcome to Online Lawyer Hiring!', html);
  }

  async sendVerificationEmailNew(userEmail, userName, verificationToken) {
    const html = emailTemplates.emailVerification(userName, verificationToken);
    return await this.sendEmail(userEmail, 'Verify Your Email Address', html);
  }

  async sendPasswordResetEmailNew(userEmail, userName, resetToken) {
    const html = emailTemplates.passwordReset(userName, resetToken);
    return await this.sendEmail(userEmail, 'Reset Your Password', html);
  }

  async sendLawyerApprovalEmailNew(lawyerEmail, lawyerName, isApproved) {
    const html = emailTemplates.lawyerApproval(lawyerName, isApproved);
    const subject = isApproved ? 'Lawyer Profile Approved' : 'Lawyer Profile Update Required';
    return await this.sendEmail(lawyerEmail, subject, html);
  }

  async sendNewCaseNotificationNew(lawyerEmail, lawyerName, clientName, caseTitle) {
    const html = emailTemplates.newCaseNotification(lawyerName, clientName, caseTitle);
    return await this.sendEmail(lawyerEmail, 'New Case Assignment', html);
  }

  async sendHearingReminderNew(userEmail, userName, hearingDate, caseTitle, courtName) {
    const html = emailTemplates.hearingReminder(userName, hearingDate, caseTitle, courtName);
    return await this.sendEmail(userEmail, 'Hearing Reminder', html);
  }

  async sendNewMessageNotificationNew(recipientEmail, recipientName, senderName, caseTitle) {
    const html = emailTemplates.newMessageNotification(recipientName, senderName, caseTitle);
    return await this.sendEmail(recipientEmail, 'New Message Received', html);
  }

  async sendCaseStatusUpdateNew(userEmail, userName, caseTitle, newStatus) {
    const html = emailTemplates.caseStatusUpdate(userName, caseTitle, newStatus);
    return await this.sendEmail(userEmail, 'Case Status Update', html);
  }

  async sendPaymentConfirmationNew(userEmail, userName, amount, description) {
    const html = emailTemplates.paymentConfirmation(userName, amount, description);
    return await this.sendEmail(userEmail, 'Payment Confirmation', html);
  }

  async sendAdApprovalEmailNew(userEmail, userName, adTitle, isApproved) {
    const html = emailTemplates.adApproval(userName, adTitle, isApproved);
    const subject = isApproved ? 'Advertisement Approved' : 'Advertisement Update Required';
    return await this.sendEmail(userEmail, subject, html);
  }
}

module.exports = new EmailService();

