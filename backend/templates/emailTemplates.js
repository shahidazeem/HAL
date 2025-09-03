const emailTemplates = {
  // Welcome email for new users
  welcomeEmail: (userName) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to Online Lawyer Hiring</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to Online Lawyer Hiring!</h1>
          <p>Your trusted platform for legal services</p>
        </div>
        <div class="content">
          <h2>Hello ${userName},</h2>
          <p>Welcome to Online Lawyer Hiring! We're excited to have you join our platform.</p>
          <p>With our platform, you can:</p>
          <ul>
            <li>Find qualified lawyers in your area</li>
            <li>Schedule consultations and hearings</li>
            <li>Manage your legal cases efficiently</li>
            <li>Communicate securely with your lawyer</li>
          </ul>
          <a href="${process.env.FRONTEND_URL}/dashboard" class="button">Get Started</a>
          <p>If you have any questions, feel free to contact our support team.</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 Online Lawyer Hiring. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // Email verification
  emailVerification: (userName, verificationToken) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verify Your Email</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #28a745; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Verify Your Email Address</h1>
        </div>
        <div class="content">
          <h2>Hello ${userName},</h2>
          <p>Thank you for registering with Online Lawyer Hiring. To complete your registration, please verify your email address by clicking the button below:</p>
          <a href="${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}" class="button">Verify Email</a>
          <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
          <p>${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}</p>
          <p>This link will expire in 24 hours for security reasons.</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 Online Lawyer Hiring. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // Password reset
  passwordReset: (userName, resetToken) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset Your Password</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc3545; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #dc3545; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Reset Your Password</h1>
        </div>
        <div class="content">
          <h2>Hello ${userName},</h2>
          <p>We received a request to reset your password. Click the button below to create a new password:</p>
          <a href="${process.env.FRONTEND_URL}/reset-password?token=${resetToken}" class="button">Reset Password</a>
          <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
          <p>${process.env.FRONTEND_URL}/reset-password?token=${resetToken}</p>
          <p>This link will expire in 1 hour for security reasons.</p>
          <p>If you didn't request this password reset, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 Online Lawyer Hiring. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // Lawyer approval notification
  lawyerApproval: (lawyerName, isApproved) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Lawyer Profile ${isApproved ? 'Approved' : 'Rejected'}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: ${isApproved ? '#28a745' : '#dc3545'}; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: ${isApproved ? '#28a745' : '#dc3545'}; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Lawyer Profile ${isApproved ? 'Approved' : 'Rejected'}</h1>
        </div>
        <div class="content">
          <h2>Hello ${lawyerName},</h2>
          ${isApproved ? 
            `<p>Congratulations! Your lawyer profile has been approved by our admin team.</p>
             <p>You can now:</p>
             <ul>
               <li>Receive client inquiries</li>
               <li>Manage your cases</li>
               <li>Schedule hearings</li>
               <li>Upload documents</li>
             </ul>
             <a href="${process.env.FRONTEND_URL}/lawyer/dashboard" class="button">Go to Dashboard</a>` :
            `<p>We regret to inform you that your lawyer profile has not been approved at this time.</p>
             <p>Please review your profile information and ensure all required documents are properly uploaded. You may reapply after making the necessary corrections.</p>
             <a href="${process.env.FRONTEND_URL}/lawyer/profile" class="button">Update Profile</a>`
          }
        </div>
        <div class="footer">
          <p>&copy; 2024 Online Lawyer Hiring. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // New case notification
  newCaseNotification: (lawyerName, clientName, caseTitle) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Case Assignment</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #007bff; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>New Case Assignment</h1>
        </div>
        <div class="content">
          <h2>Hello ${lawyerName},</h2>
          <p>You have been assigned a new case by ${clientName}.</p>
          <p><strong>Case Title:</strong> ${caseTitle}</p>
          <p>Please review the case details and contact your client to discuss the next steps.</p>
          <a href="${process.env.FRONTEND_URL}/lawyer/cases" class="button">View Case Details</a>
        </div>
        <div class="footer">
          <p>&copy; 2024 Online Lawyer Hiring. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // Hearing reminder
  hearingReminder: (userName, hearingDate, caseTitle, courtName) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Hearing Reminder</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #ffc107; color: #333; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #ffc107; color: #333; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Hearing Reminder</h1>
        </div>
        <div class="content">
          <h2>Hello ${userName},</h2>
          <p>This is a reminder for your upcoming hearing:</p>
          <p><strong>Case:</strong> ${caseTitle}</p>
          <p><strong>Court:</strong> ${courtName}</p>
          <p><strong>Date:</strong> ${new Date(hearingDate).toLocaleDateString()}</p>
          <p><strong>Time:</strong> ${new Date(hearingDate).toLocaleTimeString()}</p>
          <p>Please ensure you have all necessary documents prepared.</p>
          <a href="${process.env.FRONTEND_URL}/cases" class="button">View Case Details</a>
        </div>
        <div class="footer">
          <p>&copy; 2024 Online Lawyer Hiring. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // New message notification
  newMessageNotification: (recipientName, senderName, caseTitle) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Message</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #6f42c1; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #6f42c1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>New Message</h1>
        </div>
        <div class="content">
          <h2>Hello ${recipientName},</h2>
          <p>You have received a new message from ${senderName} regarding case: ${caseTitle}</p>
          <p>Please log in to your account to view and respond to the message.</p>
          <a href="${process.env.FRONTEND_URL}/chat" class="button">View Message</a>
        </div>
        <div class="footer">
          <p>&copy; 2024 Online Lawyer Hiring. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // Case status update
  caseStatusUpdate: (userName, caseTitle, newStatus) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Case Status Update</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #17a2b8; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #17a2b8; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Case Status Update</h1>
        </div>
        <div class="content">
          <h2>Hello ${userName},</h2>
          <p>The status of your case has been updated:</p>
          <p><strong>Case:</strong> ${caseTitle}</p>
          <p><strong>New Status:</strong> ${newStatus}</p>
          <a href="${process.env.FRONTEND_URL}/cases" class="button">View Case Details</a>
        </div>
        <div class="footer">
          <p>&copy; 2024 Online Lawyer Hiring. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // Payment confirmation
  paymentConfirmation: (userName, amount, description) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Confirmation</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #28a745; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Payment Confirmation</h1>
        </div>
        <div class="content">
          <h2>Hello ${userName},</h2>
          <p>Your payment has been successfully processed!</p>
          <p><strong>Amount:</strong> $${amount}</p>
          <p><strong>Description:</strong> ${description}</p>
          <p>Thank you for using Online Lawyer Hiring.</p>
          <a href="${process.env.FRONTEND_URL}/dashboard" class="button">Go to Dashboard</a>
        </div>
        <div class="footer">
          <p>&copy; 2024 Online Lawyer Hiring. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // Advertisement approval
  adApproval: (userName, adTitle, isApproved) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Advertisement ${isApproved ? 'Approved' : 'Rejected'}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: ${isApproved ? '#28a745' : '#dc3545'}; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: ${isApproved ? '#28a745' : '#dc3545'}; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Advertisement ${isApproved ? 'Approved' : 'Rejected'}</h1>
        </div>
        <div class="content">
          <h2>Hello ${userName},</h2>
          ${isApproved ? 
            `<p>Your advertisement "${adTitle}" has been approved and is now live on our platform.</p>
             <p>Your ad will be displayed to potential clients searching for legal services.</p>
             <a href="${process.env.FRONTEND_URL}/lawyer/ads" class="button">View Advertisement</a>` :
            `<p>Your advertisement "${adTitle}" has not been approved at this time.</p>
             <p>Please review the ad content and ensure it complies with our platform guidelines. You may resubmit after making the necessary corrections.</p>
             <a href="${process.env.FRONTEND_URL}/lawyer/ads" class="button">Update Advertisement</a>`
          }
        </div>
        <div class="footer">
          <p>&copy; 2024 Online Lawyer Hiring. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `
};

module.exports = emailTemplates;
