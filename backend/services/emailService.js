const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  async sendBookingNotification(email, booking) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'New Property Viewing Request',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">New Viewing Request</h2>
          <p>You have a new request to view your property.</p>
          
          <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3>Property Details:</h3>
            <p><strong>Title:</strong> ${booking.property.title}</p>
            <p><strong>Date:</strong> ${booking.formattedDate}</p>
            <p><strong>Time:</strong> ${booking.time}</p>
          </div>

          <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3>Tenant Message:</h3>
            <p>${booking.message || 'No message provided'}</p>
          </div>

          <p>Please log in to your dashboard to confirm or decline this request.</p>
          
          <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 14px;">
              This is an automated message from RealEstate App.
            </p>
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log('Booking notification email sent to:', email);
    } catch (error) {
      console.error('Error sending booking notification email:', error);
    }
  }

  async sendBookingStatusUpdate(email, booking) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Booking ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Booking Update</h2>
          <p>Your property viewing request has been <strong>${booking.status}</strong>.</p>
          
          <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3>Booking Details:</h3>
            <p><strong>Property:</strong> ${booking.property.title}</p>
            <p><strong>Date:</strong> ${booking.formattedDate}</p>
            <p><strong>Time:</strong> ${booking.time}</p>
            <p><strong>Status:</strong> ${booking.status}</p>
          </div>

          ${booking.notes?.landlord ? `
            <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 15px 0;">
              <h3>Landlord Note:</h3>
              <p>${booking.notes.landlord}</p>
            </div>
          ` : ''}

          <p>Thank you for using RealEstate App!</p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log('Booking status email sent to:', email);
    } catch (error) {
      console.error('Error sending booking status email:', error);
    }
  }

  async sendWelcomeEmail(email, user) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Welcome to RealEstate App!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Welcome to RealEstate App!</h2>
          <p>Hello ${user.profile.firstName},</p>
          <p>Thank you for joining the largest real estate platform in East Africa!</p>
          
          <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3>Get Started:</h3>
            <ul>
              <li>Complete your profile verification</li>
              <li>Browse thousands of properties</li>
              <li>Connect with verified agents</li>
              <li>Schedule property viewings</li>
            </ul>
          </div>

          <p>We're excited to help you find your perfect property!</p>
          
          <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 14px;">
              The RealEstate App Team
            </p>
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log('Welcome email sent to:', email);
    } catch (error) {
      console.error('Error sending welcome email:', error);
    }
  }

  async sendVerificationEmail(email, user, verificationCode) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Verify Your Email Address',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Verify Your Email</h2>
          <p>Hello ${user.profile.firstName},</p>
          <p>Please use the following code to verify your email address:</p>
          
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
            <h1 style="color: #2563eb; font-size: 32px; margin: 0;">${verificationCode}</h1>
          </div>

          <p>This code will expire in 15 minutes.</p>
          
          <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 14px;">
              If you didn't request this verification, please ignore this email.
            </p>
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log('Verification email sent to:', email);
    } catch (error) {
      console.error('Error sending verification email:', error);
    }
  }
}

module.exports = new EmailService();