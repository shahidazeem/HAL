const twilio = require('twilio');

class SMSService {
  constructor() {
    this.client = null;
    this.from = process.env.TWILIO_PHONE_NUMBER;
    this.isInitialized = false;
    this.initializeClient();
  }

  initializeClient() {
    try {
      if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
        console.warn('Twilio credentials not provided. SMS service disabled.');
        console.warn('Required: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN');
        return;
      }

      // Validate account SID format
      if (!process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
        console.warn('Invalid Twilio Account SID format. SMS service disabled.');
        console.warn('Account SID should start with "AC"');
        return;
      }

      this.client = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
      );

      console.log('SMS service initialized successfully');
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize SMS service:', error);
      this.isInitialized = false;
    }
  }

  async sendSMS(to, message) {
    try {
      if (!this.client) {
        throw new Error('SMS service not initialized');
      }

      if (!this.from) {
        throw new Error('Twilio phone number not configured');
      }

      // Format phone number
      const formattedPhone = this.formatPhoneNumber(to);

      const result = await this.client.messages.create({
        body: message,
        from: this.from,
        to: formattedPhone
      });

      console.log('SMS sent successfully:', result.sid);
      return { 
        success: true, 
        messageId: result.sid,
        status: result.status
      };
    } catch (error) {
      console.error('SMS sending error:', error);
      return { 
        success: false, 
        error: error.message,
        code: error.code
      };
    }
  }

  formatPhoneNumber(phone) {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Add country code if not present
    if (!cleaned.startsWith('1') && cleaned.length === 10) {
      return `+1${cleaned}`;
    }
    
    if (!cleaned.startsWith('+')) {
      return `+${cleaned}`;
    }
    
    return cleaned;
  }

  // SMS message templates
  getMessageTemplate(type, data) {
    const templates = {
      verification: this.getVerificationMessage(data),
      hearingReminder: this.getHearingReminderMessage(data),
      caseUpdate: this.getCaseUpdateMessage(data),
      emergency: this.getEmergencyMessage(data),
      appointment: this.getAppointmentMessage(data)
    };

    return templates[type] || null;
  }

  getVerificationMessage(data) {
    return `Your verification code for Online Lawyer Hiring Platform is: ${data.code}. This code expires in 10 minutes.`;
  }

  getHearingReminderMessage(data) {
    return `Hearing Reminder: ${data.hearingTitle} scheduled for ${data.date} at ${data.time} in ${data.court}. Case: ${data.caseTitle}`;
  }

  getCaseUpdateMessage(data) {
    return `Case Update: ${data.caseTitle} - ${data.message}. Login to view details.`;
  }

  getEmergencyMessage(data) {
    return `URGENT: ${data.message}. Please check your email or login to the platform immediately.`;
  }

  getAppointmentMessage(data) {
    return `Appointment scheduled with ${data.lawyerName} on ${data.date} at ${data.time}. Location: ${data.location}`;
  }

  // Specific SMS sending methods
  async sendVerificationSMS(phone, code) {
    const message = this.getMessageTemplate('verification', { code });
    return this.sendSMS(phone, message);
  }

  async sendHearingReminderSMS(phone, hearingData) {
    const message = this.getMessageTemplate('hearingReminder', {
      hearingTitle: hearingData.title,
      date: hearingData.date.toDateString(),
      time: hearingData.time,
      court: hearingData.court.name,
      caseTitle: hearingData.case.title
    });
    return this.sendSMS(phone, message);
  }

  async sendCaseUpdateSMS(phone, caseTitle, updateMessage) {
    const message = this.getMessageTemplate('caseUpdate', {
      caseTitle,
      message: updateMessage
    });
    return this.sendSMS(phone, message);
  }

  async sendEmergencySMS(phone, emergencyMessage) {
    const message = this.getMessageTemplate('emergency', {
      message: emergencyMessage
    });
    return this.sendSMS(phone, message);
  }

  async sendAppointmentSMS(phone, appointmentData) {
    const message = this.getMessageTemplate('appointment', appointmentData);
    return this.sendSMS(phone, message);
  }

  // Batch SMS sending
  async sendBulkSMS(recipients, message) {
    const results = [];
    
    for (const recipient of recipients) {
      try {
        const result = await this.sendSMS(recipient.phone, message);
        results.push({
          phone: recipient.phone,
          name: recipient.name,
          ...result
        });
        
        // Add delay to avoid rate limiting
        await this.delay(100);
      } catch (error) {
        results.push({
          phone: recipient.phone,
          name: recipient.name,
          success: false,
          error: error.message
        });
      }
    }
    
    return results;
  }

  // Utility method to add delay
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Validate phone number format
  isValidPhoneNumber(phone) {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10 && cleaned.length <= 15;
  }

  // Get SMS delivery status
  async getMessageStatus(messageId) {
    try {
      if (!this.client) {
        throw new Error('SMS service not initialized');
      }

      const message = await this.client.messages(messageId).fetch();
      return {
        success: true,
        status: message.status,
        dateCreated: message.dateCreated,
        dateSent: message.dateSent,
        errorCode: message.errorCode,
        errorMessage: message.errorMessage
      };
    } catch (error) {
      console.error('Error fetching message status:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get account information
  async getAccountInfo() {
    try {
      if (!this.client) {
        throw new Error('SMS service not initialized');
      }

      const account = await this.client.api.accounts(process.env.TWILIO_ACCOUNT_SID).fetch();
      return {
        success: true,
        accountSid: account.sid,
        friendlyName: account.friendlyName,
        status: account.status,
        type: account.type
      };
    } catch (error) {
      console.error('Error fetching account info:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Check if SMS service is available
  isAvailable() {
    return this.client !== null && this.from !== undefined;
  }

  // Get usage statistics
  async getUsageStats(startDate, endDate) {
    try {
      if (!this.client) {
        throw new Error('SMS service not initialized');
      }

      const usage = await this.client.usage.records.list({
        category: 'sms',
        startDate: startDate,
        endDate: endDate
      });

      return {
        success: true,
        usage: usage.map(record => ({
          category: record.category,
          description: record.description,
          usage: record.usage,
          usageUnit: record.usageUnit,
          count: record.count,
          countUnit: record.countUnit,
          price: record.price,
          priceUnit: record.priceUnit,
          startDate: record.startDate,
          endDate: record.endDate
        }))
      };
    } catch (error) {
      console.error('Error fetching usage stats:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new SMSService();

