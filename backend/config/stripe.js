// backend/config/stripe.js
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

class StripeConfig {
  constructor() {
    this.stripe = stripe;
    this.currency = 'usd';
    this.webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  }

  // Create a payment intent
  async createPaymentIntent(amount, metadata = {}) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: this.currency,
        automatic_payment_methods: {
          enabled: true,
        },
        metadata: {
          ...metadata,
          timestamp: new Date().toISOString()
        }
      });

      return {
        success: true,
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount / 100, // Convert back to dollars
        currency: paymentIntent.currency
      };
    } catch (error) {
      console.error('Stripe payment intent creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create a checkout session for subscriptions
  async createCheckoutSession(priceId, customerId, metadata = {}) {
    try {
      const session = await this.stripe.checkout.sessions.create({
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        customer: customerId,
        success_url: `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`,
        metadata: metadata
      });

      return {
        success: true,
        sessionId: session.id,
        url: session.url
      };
    } catch (error) {
      console.error('Stripe checkout session creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create a customer in Stripe
  async createCustomer(userData) {
    try {
      const customer = await this.stripe.customers.create({
        email: userData.email,
        name: `${userData.firstName} ${userData.lastName}`,
        phone: userData.phone,
        metadata: {
          userId: userData.id,
          userRole: userData.role
        }
      });

      return {
        success: true,
        customerId: customer.id,
        customer: customer
      };
    } catch (error) {
      console.error('Stripe customer creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Retrieve a customer
  async getCustomer(customerId) {
    try {
      const customer = await this.stripe.customers.retrieve(customerId);
      return {
        success: true,
        customer: customer
      };
    } catch (error) {
      console.error('Stripe customer retrieval error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create a subscription for a customer
  async createSubscription(customerId, priceId, metadata = {}) {
    try {
      const subscription = await this.stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
        metadata: metadata
      });

      return {
        success: true,
        subscriptionId: subscription.id,
        status: subscription.status,
        clientSecret: subscription.latest_invoice.payment_intent.client_secret,
        currentPeriodStart: subscription.current_period_start,
        currentPeriodEnd: subscription.current_period_end
      };
    } catch (error) {
      console.error('Stripe subscription creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Cancel a subscription
  async cancelSubscription(subscriptionId) {
    try {
      const subscription = await this.stripe.subscriptions.cancel(subscriptionId);
      return {
        success: true,
        subscription: subscription
      };
    } catch (error) {
      console.error('Stripe subscription cancellation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Retrieve a payment intent
  async getPaymentIntent(paymentIntentId) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
      return {
        success: true,
        paymentIntent: paymentIntent
      };
    } catch (error) {
      console.error('Stripe payment intent retrieval error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Refund a payment
  async createRefund(paymentIntentId, amount = null) {
    try {
      const refundParams = { payment_intent: paymentIntentId };
      if (amount) {
        refundParams.amount = Math.round(amount * 100);
      }

      const refund = await this.stripe.refunds.create(refundParams);
      return {
        success: true,
        refund: refund
      };
    } catch (error) {
      console.error('Stripe refund creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Handle webhook events
  async handleWebhook(event, signature) {
    try {
      // Verify webhook signature
      const verifiedEvent = this.stripe.webhooks.constructEvent(
        event,
        signature,
        this.webhookSecret
      );

      return {
        success: true,
        event: verifiedEvent,
        type: verifiedEvent.type
      };
    } catch (error) {
      console.error('Stripe webhook verification error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create a product in Stripe
  async createProduct(productData) {
    try {
      const product = await this.stripe.products.create({
        name: productData.name,
        description: productData.description,
        metadata: productData.metadata || {}
      });

      return {
        success: true,
        product: product
      };
    } catch (error) {
      console.error('Stripe product creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create a price for a product
  async createPrice(productId, amount, interval = 'month') {
    try {
      const price = await this.stripe.prices.create({
        product: productId,
        unit_amount: Math.round(amount * 100),
        currency: this.currency,
        recurring: {
          interval: interval
        }
      });

      return {
        success: true,
        price: price
      };
    } catch (error) {
      console.error('Stripe price creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // List available products and prices
  async listProducts(active = true) {
    try {
      const products = await this.stripe.products.list({
        active: active
      });

      const productsWithPrices = await Promise.all(
        products.data.map(async (product) => {
          const prices = await this.stripe.prices.list({
            product: product.id,
            active: true
          });
          return {
            ...product,
            prices: prices.data
          };
        })
      );

      return {
        success: true,
        products: productsWithPrices
      };
    } catch (error) {
      console.error('Stripe products listing error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get subscription details
  async getSubscription(subscriptionId) {
    try {
      const subscription = await this.stripe.subscriptions.retrieve(subscriptionId);
      return {
        success: true,
        subscription: subscription
      };
    } catch (error) {
      console.error('Stripe subscription retrieval error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Update subscription
  async updateSubscription(subscriptionId, updates) {
    try {
      const subscription = await this.stripe.subscriptions.update(
        subscriptionId,
        updates
      );
      return {
        success: true,
        subscription: subscription
      };
    } catch (error) {
      console.error('Stripe subscription update error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create invoice for manual billing
  async createInvoice(customerId, items) {
    try {
      const invoice = await this.stripe.invoices.create({
        customer: customerId,
        collection_method: 'send_invoice',
        days_until_due: 30
      });

      // Add invoice items
      for (const item of items) {
        await this.stripe.invoiceItems.create({
          customer: customerId,
          invoice: invoice.id,
          amount: Math.round(item.amount * 100),
          currency: this.currency,
          description: item.description
        });
      }

      // Finalize invoice
      const finalizedInvoice = await this.stripe.invoices.finalizeInvoice(invoice.id);

      return {
        success: true,
        invoice: finalizedInvoice
      };
    } catch (error) {
      console.error('Stripe invoice creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Send test webhook event (for development)
  async sendTestWebhook(eventType, data = {}) {
    try {
      const event = await this.stripe.testHelpers.webhookEndpoints.trigger(
        eventType,
        data
      );
      return {
        success: true,
        event: event
      };
    } catch (error) {
      console.error('Stripe test webhook error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get balance and financial overview
  async getBalance() {
    try {
      const balance = await this.stripe.balance.retrieve();
      return {
        success: true,
        balance: balance
      };
    } catch (error) {
      console.error('Stripe balance retrieval error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // List all payment methods for a customer
  async listPaymentMethods(customerId) {
    try {
      const paymentMethods = await this.stripe.paymentMethods.list({
        customer: customerId,
        type: 'card'
      });
      return {
        success: true,
        paymentMethods: paymentMethods.data
      };
    } catch (error) {
      console.error('Stripe payment methods listing error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Predefined subscription plans
const SUBSCRIPTION_PLANS = {
  BASIC: {
    name: 'Basic Plan',
    description: 'Essential features for individual landlords',
    price: 9.99,
    features: [
      'Up to 5 property listings',
      'Basic analytics',
      'Email support',
      'Standard listing visibility'
    ]
  },
  PREMIUM: {
    name: 'Premium Plan',
    description: 'Advanced features for professional landlords',
    price: 29.99,
    features: [
      'Up to 20 property listings',
      'Advanced analytics',
      'Priority support',
      'Featured listing placement',
      'Professional templates'
    ]
  },
  ENTERPRISE: {
    name: 'Enterprise Plan',
    description: 'Complete solution for agencies and large portfolios',
    price: 99.99,
    features: [
      'Unlimited property listings',
      'Advanced analytics and reporting',
      '24/7 premium support',
      'Top featured placement',
      'Custom branding',
      'API access',
      'Multi-user accounts'
    ]
  }
};

module.exports = { StripeConfig, SUBSCRIPTION_PLANS };