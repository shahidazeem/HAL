const Advertisement = require('../models/Advertisement');
const LawyerProfile = require('../models/LawyerProfile');
const notificationService = require('./notificationService');

class AdService {
  constructor() {
    this.isInitialized = false;
  }

  initialize() {
    if (this.isInitialized) return;
    
    console.log('Initializing Advertisement Service...');
    this.isInitialized = true;
    console.log('Advertisement Service initialized successfully');
  }

  // Auto-expire advertisements
  async expireAds() {
    try {
      const result = await Advertisement.autoExpire();
      console.log(`Auto-expired ${result.modifiedCount} advertisements`);
      
      // Notify lawyers about expired ads
      const expiredAds = await Advertisement.find({
        status: 'expired',
        endDate: { $lt: new Date() },
        updatedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
      }).populate({
        path: 'lawyerId',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      });

      for (const ad of expiredAds) {
        await notificationService.createNotification({
          type: 'ad_expired',
          toUserId: ad.lawyerId.userId._id,
          title: 'Advertisement Expired',
          message: `Your advertisement "${ad.title}" has expired.`,
          advertisementId: ad._id,
          priority: 'medium',
          channels: {
            email: { enabled: true },
            push: { enabled: true }
          },
          actionUrl: '/lawyer/advertisements',
          actionText: 'View Ads'
        });
      }

      return result;
    } catch (error) {
      console.error('Error expiring advertisements:', error);
      throw error;
    }
  }

  // Check for expiring ads and send notifications
  async checkExpiringAds() {
    try {
      const expiringAds = await Advertisement.findExpiring(7); // 7 days before expiry
      
      for (const ad of expiringAds) {
        await notificationService.createNotification({
          type: 'ad_expiring',
          toUserId: ad.lawyerId.userId._id,
          title: 'Advertisement Expiring Soon',
          message: `Your advertisement "${ad.title}" will expire on ${ad.endDate.toDateString()}.`,
          advertisementId: ad._id,
          priority: 'medium',
          channels: {
            email: { enabled: true },
            push: { enabled: true }
          },
          actionUrl: '/lawyer/advertisements',
          actionText: 'Renew Ad'
        });
      }

      console.log(`Sent expiry notifications for ${expiringAds.length} advertisements`);
      return expiringAds.length;
    } catch (error) {
      console.error('Error checking expiring advertisements:', error);
      throw error;
    }
  }

  // Get advertisement performance metrics
  async getPerformanceMetrics(lawyerId, dateRange = {}) {
    try {
      return await Advertisement.getAnalytics(lawyerId, dateRange);
    } catch (error) {
      console.error('Error getting advertisement performance metrics:', error);
      throw error;
    }
  }

  // Validate advertisement before approval
  async validateAdvertisement(advertisementId) {
    try {
      const ad = await Advertisement.findById(advertisementId)
        .populate({
          path: 'lawyerId',
          populate: {
            path: 'userId',
            select: 'name email'
          }
        });

      if (!ad) {
        return { valid: false, reason: 'Advertisement not found' };
      }

      // Check if lawyer profile is approved
      if (!ad.lawyerId.isApproved) {
        return { valid: false, reason: 'Lawyer profile is not approved' };
      }

      // Check payment status
      if (ad.paymentStatus !== 'completed') {
        return { valid: false, reason: 'Payment not completed' };
      }

      // Check content guidelines (basic validation)
      const prohibitedWords = ['guaranteed', 'best', 'number one', 'unbeatable'];
      const hasProhibitedContent = prohibitedWords.some(word => 
        ad.title.toLowerCase().includes(word) || 
        ad.description.toLowerCase().includes(word)
      );

      if (hasProhibitedContent) {
        return { 
          valid: false, 
          reason: 'Advertisement contains prohibited promotional language' 
        };
      }

      // Check image requirements (if needed)
      if (!ad.image || !ad.image.path) {
        return { valid: false, reason: 'Advertisement image is required' };
      }

      return { valid: true };
    } catch (error) {
      console.error('Error validating advertisement:', error);
      return { valid: false, reason: 'Validation error occurred' };
    }
  }

  // Get recommended ad placement
  async getRecommendedPlacement(lawyerId, packageType) {
    try {
      const lawyer = await LawyerProfile.findById(lawyerId)
        .populate('cities', 'name')
        .populate('userId', 'name');

      if (!lawyer) {
        throw new Error('Lawyer not found');
      }

      // Get current competition in lawyer's service areas
      const competingAds = await Advertisement.countDocuments({
        status: 'active',
        'targetAudience.cities': { $in: lawyer.cities },
        'targetAudience.serviceTypes': { $in: lawyer.serviceTypes }
      });

      // Calculate recommended duration based on competition
      let recommendedDuration = 30; // default 1 month
      if (competingAds < 5) {
        recommendedDuration = 30;
      } else if (competingAds < 15) {
        recommendedDuration = 60;
      } else {
        recommendedDuration = 90;
      }

      // Calculate recommended budget
      const baseBudget = {
        basic: 99,
        premium: 199,
        enterprise: 499
      };

      const competitionMultiplier = Math.min(1.5, 1 + (competingAds * 0.05));
      const recommendedBudget = Math.round(baseBudget[packageType] * competitionMultiplier);

      return {
        recommendedDuration,
        recommendedBudget,
        competingAds,
        competitionLevel: competingAds < 5 ? 'low' : competingAds < 15 ? 'medium' : 'high',
        targetAudience: {
          cities: lawyer.cities,
          serviceTypes: lawyer.serviceTypes
        }
      };
    } catch (error) {
      console.error('Error getting recommended ad placement:', error);
      throw error;
    }
  }

  // Auto-approve advertisements based on criteria
  async autoApproveEligibleAds() {
    try {
      const pendingAds = await Advertisement.find({
        status: 'pending',
        paymentStatus: 'completed'
      }).populate({
        path: 'lawyerId',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      });

      let autoApprovedCount = 0;

      for (const ad of pendingAds) {
        const validation = await this.validateAdvertisement(ad._id);
        
        if (validation.valid) {
          // Additional auto-approval criteria
          const lawyer = ad.lawyerId;
          const hasGoodRating = lawyer.rating.average >= 4.0;
          const hasCompletedCases = lawyer.completedCases >= 5;
          const isBasicPackage = ad.package === 'basic';

          if (hasGoodRating && hasCompletedCases && isBasicPackage) {
            await ad.approve(null); // Auto-approved
            autoApprovedCount++;

            // Send approval notification
            await notificationService.createNotification({
              type: 'ad_approved',
              toUserId: lawyer.userId._id,
              title: 'Advertisement Approved',
              message: `Your advertisement "${ad.title}" has been approved and is now live.`,
              advertisementId: ad._id,
              priority: 'high',
              channels: {
                email: { enabled: true },
                push: { enabled: true }
              },
              actionUrl: '/lawyer/advertisements',
              actionText: 'View Ad'
            });
          }
        }
      }

      console.log(`Auto-approved ${autoApprovedCount} advertisements`);
      return autoApprovedCount;
    } catch (error) {
      console.error('Error auto-approving advertisements:', error);
      throw error;
    }
  }

  // Get advertisement insights for lawyers
  async getAdInsights(lawyerId, advertisementId = null) {
    try {
      let query = { lawyerId };
      if (advertisementId) {
        query._id = advertisementId;
      }

      const ads = await Advertisement.find(query);
      
      const insights = {
        totalAds: ads.length,
        activeAds: ads.filter(ad => ad.status === 'active').length,
        totalImpressions: ads.reduce((sum, ad) => sum + ad.metrics.impressions, 0),
        totalClicks: ads.reduce((sum, ad) => sum + ad.metrics.clicks, 0),
        totalConversions: ads.reduce((sum, ad) => sum + ad.metrics.conversions, 0),
        totalSpent: ads.reduce((sum, ad) => sum + ad.amount.value, 0),
        averageCTR: 0,
        averageConversionRate: 0,
        bestPerformingAd: null,
        recommendations: []
      };

      if (insights.totalImpressions > 0) {
        insights.averageCTR = (insights.totalClicks / insights.totalImpressions) * 100;
      }

      if (insights.totalClicks > 0) {
        insights.averageConversionRate = (insights.totalConversions / insights.totalClicks) * 100;
      }

      // Find best performing ad
      if (ads.length > 0) {
        insights.bestPerformingAd = ads.reduce((best, current) => {
          const currentCTR = current.metrics.impressions > 0 ? 
            (current.metrics.clicks / current.metrics.impressions) * 100 : 0;
          const bestCTR = best.metrics.impressions > 0 ? 
            (best.metrics.clicks / best.metrics.impressions) * 100 : 0;
          
          return currentCTR > bestCTR ? current : best;
        });
      }

      // Generate recommendations
      if (insights.averageCTR < 2) {
        insights.recommendations.push('Consider improving your ad content and targeting to increase click-through rate');
      }

      if (insights.averageConversionRate < 5) {
        insights.recommendations.push('Focus on converting clicks to case requests by optimizing your profile');
      }

      if (insights.activeAds === 0) {
        insights.recommendations.push('Create an advertisement to increase your visibility');
      }

      return insights;
    } catch (error) {
      console.error('Error getting advertisement insights:', error);
      throw error;
    }
  }
}

// Create singleton instance
const adService = new AdService();

// Auto-initialize when required
adService.initialize();

module.exports = adService;

