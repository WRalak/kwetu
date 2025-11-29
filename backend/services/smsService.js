const twilio = require('twilio');

class SMSService {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }

  async sendBookingNotification(phoneNumber, booking) {
    try {
      const message = await this.client.messages.create({
        body: `New viewing request for ${booking.property.title} on ${booking.formattedDate} at ${booking.time}. Check your dashboard for details.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phoneNumber
      });

      console.log('Booking notification SMS sent to:', phoneNumber);
      return message;
    } catch (error) {
      console.error('Error sending booking notification SMS:', error);
      throw error;
    }
  }

  async sendVerificationCode(phoneNumber, code) {
    try {
      const message = await this.client.messages.create({
        body: `Your RealEstate App verification code is: ${code}. This code will expire in 10 minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phoneNumber
      });

      console.log('Verification code SMS sent to:', phoneNumber);
      return message;
    } catch (error) {
      console.error('Error sending verification code SMS:', error);
      throw error;
    }
  }

  async sendBookingConfirmation(phoneNumber, booking) {
    try {
      const message = await this.client.messages.create({
        body: `Your viewing for ${booking.property.title} on ${booking.formattedDate} at ${booking.time} has been confirmed.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phoneNumber
      });

      console.log('Booking confirmation SMS sent to:', phoneNumber);
      return message;
    } catch (error) {
      console.error('Error sending booking confirmation SMS:', error);
      throw error;
    }
  }

  async sendAlert(phoneNumber, message) {
    try {
      const result = await this.client.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phoneNumber
      });

      console.log('Alert SMS sent to:', phoneNumber);
      return result;
    } catch (error) {
      console.error('Error sending alert SMS:', error);
      throw error;
    }
  }
}

module.exports = new SMSService();