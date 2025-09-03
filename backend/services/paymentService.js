const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

class PaymentService {
  constructor() {
    this.stripe = stripe;
  }

  // Advertisement package pricing
  getAdPackagePricing() {
    return {
      basic: {
        name: 'Basic',
        price: 99, // $99 per month
        currency: 'usd',
        features: [
          'Featured in search results',
          'Basic analytics',
          '1 month duration',
          'Standard support'
        ]
      },
      premium: {
        name: 'Premium',
        price: 199, // $199 per month
        currency: 'usd',
        features: [
          'Top placement in search',
          'Homepage banner display',
          'Advanced analytics',
          '3 month duration',
          'Priority support'
        ]
      },
      enterprise: {
        name: 'Enterprise',
        price: 499, // $499 per month
        currency: 'usd',
        features: [
          'Prime placement everywhere',
          'Popup advertisements',
          'Detailed analytics',
          '6 month duration',
          'Dedicated support',
          'Custom targeting'
        ]
      }
    };
  }

  // Create payment intent for advertisement
  async createAdPaymentIntent(packageType, duration = 1, lawyerId, metadata = {}) {
    try {
      const packages = this.getAdPackagePricing();
      const selectedPackage = packages[packageType];

      if (!selectedPackage) {
        throw new Error('Invalid package type');
      }

      const amount = selectedPackage.price * duration;

      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: amount * 100, // Stripe uses cents
        currency: selectedPackage.currency,
        metadata: {
          type: 'advertisement',
          package: packageType,
          duration: duration.toString(),
          lawyerId: lawyerId.toString(),
          ...metadata
        },
        description: `Advertisement ${selectedPackage.name} package for ${duration} month(s)`,
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return {
        success: true,
        paymentIntent: {
          id: paymentIntent.id,
          clientSecret: paymentIntent.client_secret,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status
        }
      };
    } catch (error) {
      console.error('Error creating payment intent:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Confirm payment and retrieve details
  async confirmPayment(paymentIntentId) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);

      return {
        success: true,
        payment: {
          id: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          metadata: paymentIntent.metadata,
          created: new Date(paymentIntent.created * 1000)
        }
      };
    } catch (error) {
      console.error('Error confirming payment:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create customer for recurring payments
  async createCustomer(userData) {
    try {
      const customer = await this.stripe.customers.create({
        email: userData.email,
        name: userData.name,
        phone: userData.phone,
        metadata: {
          userId: userData.userId.toString(),
          role: userData.role
        }
      });

      return {
        success: true,
        customer: {
          id: customer.id,
          email: customer.email,
          name: customer.name
        }
      };
    } catch (error) {
      console.error('Error creating customer:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create subscription for recurring advertisements
  async createSubscription(customerId, packageType, metadata = {}) {
    try {
      const packages = this.getAdPackagePricing();
      const selectedPackage = packages[packageType];

      if (!selectedPackage) {
        throw new Error('Invalid package type');
      }

      // Create or get price object
      const price = await this.getOrCreatePrice(packageType, selectedPackage);

      const subscription = await this.stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: price.id }],
        metadata: {
          type: 'advertisement_subscription',
          package: packageType,
          ...metadata
        }
      });

      return {
        success: true,
        subscription: {
          id: subscription.id,
          status: subscription.status,
          currentPeriodStart: new Date(subscription.current_period_start * 1000),
          currentPeriodEnd: new Date(subscription.current_period_end * 1000)
        }
      };
    } catch (error) {
      console.error('Error creating subscription:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get or create price for package
  async getOrCreatePrice(packageType, packageData) {
    try {
      // Try to find existing price
      const prices = await this.stripe.prices.list({
        product: await this.getOrCreateProduct(packageType),
        active: true
      });

      if (prices.data.length > 0) {
        return prices.data[0];
      }

      // Create new price
      const price = await this.stripe.prices.create({
        product: await this.getOrCreateProduct(packageType),
        unit_amount: packageData.price * 100,
        currency: packageData.currency,
        recurring: {
          interval: 'month'
        }
      });

      return price;
    } catch (error) {
      console.error('Error getting/creating price:', error);
      throw error;
    }
  }

  // Get or create product for package
  async getOrCreateProduct(packageType) {
    try {
      const packages = this.getAdPackagePricing();
      const packageData = packages[packageType];

      // Try to find existing product
      const products = await this.stripe.products.list({
        active: true
      });

      const existingProduct = products.data.find(p => p.metadata.package === packageType);
      if (existingProduct) {
        return existingProduct.id;
      }

      // Create new product
      const product = await this.stripe.products.create({
        name: `Advertisement ${packageData.name} Package`,
        description: `${packageData.name} advertisement package with features: ${packageData.features.join(', ')}`,
        metadata: {
          package: packageType,
          type: 'advertisement'
        }
      });

      return product.id;
    } catch (error) {
      console.error('Error getting/creating product:', error);
      throw error;
    }
  }

  // Cancel subscription
  async cancelSubscription(subscriptionId) {
    try {
      const subscription = await this.stripe.subscriptions.update(subscriptionId, {
        cancel_at_period_end: true
      });

      return {
        success: true,
        subscription: {
          id: subscription.id,
          status: subscription.status,
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
          currentPeriodEnd: new Date(subscription.current_period_end * 1000)
        }
      };
    } catch (error) {
      console.error('Error canceling subscription:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Process refund
  async createRefund(paymentIntentId, amount = null, reason = null) {
    try {
      const refundData = {
        payment_intent: paymentIntentId
      };

      if (amount) {
        refundData.amount = amount;
      }

      if (reason) {
        refundData.reason = reason;
        refundData.metadata = { reason };
      }

      const refund = await this.stripe.refunds.create(refundData);

      return {
        success: true,
        refund: {
          id: refund.id,
          amount: refund.amount,
          currency: refund.currency,
          status: refund.status,
          reason: refund.reason
        }
      };
    } catch (error) {
      console.error('Error creating refund:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get payment details
  async getPaymentDetails(paymentIntentId) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId, {
        expand: ['charges.data.balance_transaction']
      });

      return {
        success: true,
        payment: {
          id: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          created: new Date(paymentIntent.created * 1000),
          metadata: paymentIntent.metadata,
          charges: paymentIntent.charges.data.map(charge => ({
            id: charge.id,
            amount: charge.amount,
            currency: charge.currency,
            status: charge.status,
            receiptUrl: charge.receipt_url,
            balanceTransaction: charge.balance_transaction
          }))
        }
      };
    } catch (error) {
      console.error('Error getting payment details:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get customer payments
  async getCustomerPayments(customerId, limit = 10) {
    try {
      const paymentIntents = await this.stripe.paymentIntents.list({
        customer: customerId,
        limit
      });

      return {
        success: true,
        payments: paymentIntents.data.map(pi => ({
          id: pi.id,
          amount: pi.amount,
          currency: pi.currency,
          status: pi.status,
          created: new Date(pi.created * 1000),
          metadata: pi.metadata
        }))
      };
    } catch (error) {
      console.error('Error getting customer payments:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Webhook event processing
  async processWebhookEvent(event) {
    try {
      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentSucceeded(event.data.object);
          break;
        
        case 'payment_intent.payment_failed':
          await this.handlePaymentFailed(event.data.object);
          break;
        
        case 'invoice.payment_succeeded':
          await this.handleSubscriptionPaymentSucceeded(event.data.object);
          break;
        
        case 'invoice.payment_failed':
          await this.handleSubscriptionPaymentFailed(event.data.object);
          break;
        
        case 'customer.subscription.deleted':
          await this.handleSubscriptionCanceled(event.data.object);
          break;
        
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Error processing webhook event:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async handlePaymentSucceeded(paymentIntent) {
    console.log('Payment succeeded:', paymentIntent.id);
    // Here you would update your database to mark the advertisement as paid
    // and activate it if approved
  }

  async handlePaymentFailed(paymentIntent) {
    console.log('Payment failed:', paymentIntent.id);
    // Here you would update your database to mark the payment as failed
    // and notify the user
  }

  async handleSubscriptionPaymentSucceeded(invoice) {
    console.log('Subscription payment succeeded:', invoice.id);
    // Here you would extend the advertisement period
  }

  async handleSubscriptionPaymentFailed(invoice) {
    console.log('Subscription payment failed:', invoice.id);
    // Here you would handle failed subscription payments
  }

  async handleSubscriptionCanceled(subscription) {
    console.log('Subscription canceled:', subscription.id);
    // Here you would update the advertisement status
  }

  // Verify webhook signature
  verifyWebhookSignature(payload, signature) {
    try {
      const event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );
      return { success: true, event };
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get account balance
  async getAccountBalance() {
    try {
      const balance = await this.stripe.balance.retrieve();
      return {
        success: true,
        balance: {
          available: balance.available,
          pending: balance.pending
        }
      };
    } catch (error) {
      console.error('Error getting account balance:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create setup intent for saving payment methods
  async createSetupIntent(customerId) {
    try {
      const setupIntent = await this.stripe.setupIntents.create({
        customer: customerId,
        payment_method_types: ['card'],
        usage: 'off_session'
      });

      return {
        success: true,
        setupIntent: {
          id: setupIntent.id,
          clientSecret: setupIntent.client_secret,
          status: setupIntent.status
        }
      };
    } catch (error) {
      console.error('Error creating setup intent:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new PaymentService();

