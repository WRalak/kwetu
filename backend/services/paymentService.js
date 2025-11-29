// backend/services/paymentService.js
const { StripeConfig, SUBSCRIPTION_PLANS } = require('../config/stripe');
const User = require('../models/User');
const emailService = require('./emailService');

class PaymentService {
  constructor() {
    this.stripeConfig = new StripeConfig();
    this.plans = SUBSCRIPTION_PLANS;
  }

  // Initialize user payment account
  async initializeUserPayment(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user already has a Stripe customer ID
      if (user.stripeCustomerId) {
        return {
          success: true,
          customerId: user.stripeCustomerId,
          message: 'User already has payment account'
        };
      }

      // Create Stripe customer
      const customerResult = await this.stripeConfig.createCustomer({
        id: user._id.toString(),
        email: user.email,
        firstName: user.profile.firstName,
        lastName: user.profile.lastName,
        phone: user.profile.phone,
        role: user.role
      });

      if (!customerResult.success) {
        throw new Error(customerResult.error);
      }

      // Update user with Stripe customer ID
      user.stripeCustomerId = customerResult.customerId;
      await user.save();

      return {
        success: true,
        customerId: customerResult.customerId,
        message: 'Payment account created successfully'
      };
    } catch (error) {
      console.error('Payment initialization error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Process one-time payment
  async processOneTimePayment(userId, amount, description, metadata = {}) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Ensure user has payment account
      if (!user.stripeCustomerId) {
        const initResult = await this.initializeUserPayment(userId);
        if (!initResult.success) {
          throw new Error(initResult.error);
        }
      }

      // Create payment intent
      const paymentResult = await this.stripeConfig.createPaymentIntent(amount, {
        userId: userId,
        description: description,
        ...metadata
      });

      if (!paymentResult.success) {
        throw new Error(paymentResult.error);
      }

      return {
        success: true,
        clientSecret: paymentResult.clientSecret,
        paymentIntentId: paymentResult.paymentIntentId,
        amount: paymentResult.amount
      };
    } catch (error) {
      console.error('One-time payment processing error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Subscribe user to a plan
  async subscribeToPlan(userId, planName) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const plan = this.plans[planName.toUpperCase()];
      if (!plan) {
        throw new Error('Invalid plan name');
      }

      // Ensure user has payment account
      if (!user.stripeCustomerId) {
        const initResult = await this.initializeUserPayment(userId);
        if (!initResult.success) {
          throw new Error(initResult.error);
        }
      }

      // Create product and price if they don't exist
      const productResult = await this.stripeConfig.createProduct({
        name: plan.name,
        description: plan.description,
        metadata: { planType: planName }
      });

      if (!productResult.success) {
        throw new Error(productResult.error);
      }

      const priceResult = await this.stripeConfig.createPrice(
        productResult.product.id,
        plan.price,
        'month'
      );

      if (!priceResult.success) {
        throw new Error(priceResult.error);
      }

      // Create subscription
      const subscriptionResult = await this.stripeConfig.createSubscription(
        user.stripeCustomerId,
        priceResult.price.id,
        {
          userId: userId,
          plan: planName,
          features: plan.features.join(', ')
        }
      );

      if (!subscriptionResult.success) {
        throw new Error(subscriptionResult.error);
      }

      // Update user subscription info
      user.subscription.plan = planName;
      user.subscription.isActive = true;
      user.subscription.stripeSubscriptionId = subscriptionResult.subscriptionId;
      user.subscription.features = {
        maxProperties: this.getMaxPropertiesForPlan(planName),
        maxImages: this.getMaxImagesForPlan(planName),
        featuredListing: this.hasFeaturedListing(planName)
      };
      await user.save();

      // Send confirmation email
      await emailService.sendSubscriptionConfirmation(
        user.email,
        user.profile.firstName,
        plan.name,
        plan.price
      );

      return {
        success: true,
        subscriptionId: subscriptionResult.subscriptionId,
        clientSecret: subscriptionResult.clientSecret,
        plan: planName,
        price: plan.price
      };
    } catch (error) {
      console.error('Subscription error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Cancel user subscription
  async cancelSubscription(userId) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.subscription.stripeSubscriptionId) {
        throw new Error('No active subscription found');
      }

      const cancelResult = await this.stripeConfig.cancelSubscription(
        user.subscription.stripeSubscriptionId
      );

      if (!cancelResult.success) {
        throw new Error(cancelResult.error);
      }

      // Update user subscription info
      user.subscription.plan = 'basic';
      user.subscription.isActive = false;
      user.subscription.stripeSubscriptionId = null;
      user.subscription.features = {
        maxProperties: 3,
        maxImages: 10,
        featuredListing: false
      };
      await user.save();

      // Send cancellation email
      await emailService.sendSubscriptionCancellation(
        user.email,
        user.profile.firstName
      );

      return {
        success: true,
        message: 'Subscription cancelled successfully'
      };
    } catch (error) {
      console.error('Subscription cancellation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Process refund
  async processRefund(paymentIntentId, amount = null) {
    try {
      const refundResult = await this.stripeConfig.createRefund(
        paymentIntentId,
        amount
      );

      if (!refundResult.success) {
        throw new Error(refundResult.error);
      }

      return {
        success: true,
        refundId: refundResult.refund.id,
        amount: refundResult.refund.amount / 100,
        status: refundResult.refund.status
      };
    } catch (error) {
      console.error('Refund processing error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get subscription details
  async getSubscriptionDetails(userId) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.subscription.stripeSubscriptionId) {
        return {
          success: true,
          hasSubscription: false,
          message: 'No active subscription'
        };
      }

      const subscriptionResult = await this.stripeConfig.getSubscription(
        user.subscription.stripeSubscriptionId
      );

      if (!subscriptionResult.success) {
        throw new Error(subscriptionResult.error);
      }

      return {
        success: true,
        hasSubscription: true,
        subscription: subscriptionResult.subscription,
        plan: user.subscription.plan,
        features: user.subscription.features
      };
    } catch (error) {
      console.error('Subscription details error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Update subscription plan
  async updateSubscriptionPlan(userId, newPlanName) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.subscription.stripeSubscriptionId) {
        throw new Error('No active subscription found');
      }

      const newPlan = this.plans[newPlanName.toUpperCase()];
      if (!newPlan) {
        throw new Error('Invalid plan name');
      }

      // Create new price for the plan
      const productResult = await this.stripeConfig.createProduct({
        name: newPlan.name,
        description: newPlan.description,
        metadata: { planType: newPlanName }
      });

      if (!productResult.success) {
        throw new Error(productResult.error);
      }

      const priceResult = await this.stripeConfig.createPrice(
        productResult.product.id,
        newPlan.price,
        'month'
      );

      if (!priceResult.success) {
        throw new Error(priceResult.error);
      }

      // Update subscription with new price
      const updateResult = await this.stripeConfig.updateSubscription(
        user.subscription.stripeSubscriptionId,
        {
          items: [{
            id: user.subscription.stripeSubscriptionId,
            price: priceResult.price.id,
          }],
          proration_behavior: 'create_prorations'
        }
      );

      if (!updateResult.success) {
        throw new Error(updateResult.error);
      }

      // Update user subscription info
      user.subscription.plan = newPlanName;
      user.subscription.features = {
        maxProperties: this.getMaxPropertiesForPlan(newPlanName),
        maxImages: this.getMaxImagesForPlan(newPlanName),
        featuredListing: this.hasFeaturedListing(newPlanName)
      };
      await user.save();

      // Send plan update email
      await emailService.sendSubscriptionUpdate(
        user.email,
        user.profile.firstName,
        newPlan.name,
        newPlan.price
      );

      return {
        success: true,
        message: 'Subscription plan updated successfully',
        newPlan: newPlanName,
        price: newPlan.price
      };
    } catch (error) {
      console.error('Subscription plan update error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get payment history for user
  async getPaymentHistory(userId, limit = 10) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.stripeCustomerId) {
        return {
          success: true,
          payments: [],
          message: 'No payment history found'
        };
      }

      // In a real implementation, you would fetch from Stripe
      // This is a simplified version
      const paymentHistory = await this.stripeConfig.stripe.paymentIntents.list({
        customer: user.stripeCustomerId,
        limit: limit
      });

      return {
        success: true,
        payments: paymentHistory.data.map(payment => ({
          id: payment.id,
          amount: payment.amount / 100,
          currency: payment.currency,
          status: payment.status,
          created: new Date(payment.created * 1000),
          description: payment.description
        }))
      };
    } catch (error) {
      console.error('Payment history error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Utility methods for plan features
  getMaxPropertiesForPlan(planName) {
    const limits = {
      basic: 5,
      premium: 20,
      enterprise: 1000 // effectively unlimited
    };
    return limits[planName] || 3;
  }

  getMaxImagesForPlan(planName) {
    const limits = {
      basic: 10,
      premium: 50,
      enterprise: 200
    };
    return limits[planName] || 10;
  }

  hasFeaturedListing(planName) {
    return planName === 'premium' || planName === 'enterprise';
  }

  // Validate if user can perform an action based on their plan
  async validateUserAction(userId, action) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        return { allowed: false, reason: 'User not found' };
      }

      const plan = user.subscription.plan;
      const features = user.subscription.features;

      switch (action) {
        case 'create_property':
          const propertyCount = await this.getUserPropertyCount(userId);
          if (propertyCount >= features.maxProperties) {
            return {
              allowed: false,
              reason: `Plan limit reached. Maximum ${features.maxProperties} properties allowed.`
            };
          }
          break;

        case 'add_images':
          // This would require checking current image count for the property
          break;

        case 'feature_listing':
          if (!features.featuredListing) {
            return {
              allowed: false,
              reason: 'Featured listings are not available in your current plan.'
            };
          }
          break;

        default:
          return { allowed: true };
      }

      return { allowed: true };
    } catch (error) {
      console.error('User action validation error:', error);
      return { allowed: false, reason: 'Validation error' };
    }
  }

  async getUserPropertyCount(userId) {
    // This would query the database for user's property count
    const Property = require('../models/Property');
    return await Property.countDocuments({ owner: userId });
  }

  // Handle webhook events from Stripe
  async handleStripeWebhook(event) {
    try {
      const { type, data } = event;

      switch (type) {
        case 'invoice.payment_succeeded':
          await this.handlePaymentSucceeded(data.object);
          break;

        case 'invoice.payment_failed':
          await this.handlePaymentFailed(data.object);
          break;

        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(data.object);
          break;

        case 'customer.subscription.updated':
          await this.handleSubscriptionUpdated(data.object);
          break;

        default:
          console.log(`Unhandled webhook event: ${type}`);
      }

      return { success: true, processed: true };
    } catch (error) {
      console.error('Webhook handling error:', error);
      return { success: false, error: error.message };
    }
  }

  async handlePaymentSucceeded(invoice) {
    // Update user subscription status
    const user = await User.findOne({ stripeCustomerId: invoice.customer });
    if (user) {
      user.subscription.isActive = true;
      await user.save();

      // Send payment confirmation email
      await emailService.sendPaymentConfirmation(
        user.email,
        user.profile.firstName,
        invoice.amount_paid / 100,
        invoice.currency
      );
    }
  }

  async handlePaymentFailed(invoice) {
    const user = await User.findOne({ stripeCustomerId: invoice.customer });
    if (user) {
      // Send payment failure notification
      await emailService.sendPaymentFailure(
        user.email,
        user.profile.firstName,
        invoice.amount_due / 100,
        invoice.currency
      );
    }
  }

  async handleSubscriptionDeleted(subscription) {
    const user = await User.findOne({ stripeCustomerId: subscription.customer });
    if (user) {
      user.subscription.isActive = false;
      user.subscription.plan = 'basic';
      user.subscription.stripeSubscriptionId = null;
      await user.save();

      await emailService.sendSubscriptionEnded(
        user.email,
        user.profile.firstName
      );
    }
  }

  async handleSubscriptionUpdated(subscription) {
    // Handle subscription updates if needed
    console.log('Subscription updated:', subscription.id);
  }
}

module.exports = new PaymentService();