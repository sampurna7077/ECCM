import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // Configure email transporter - using Gmail SMTP for built-in service
    // In production, you can configure with your own SMTP settings
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER, // Your email
        pass: process.env.EMAIL_PASSWORD, // Your app password
      },
    });

    // If no email config is provided, use a mock transport for development
    if (!process.env.EMAIL_USER) {
      console.log('No email configuration found, using mock transport for development');
      this.transporter = nodemailer.createTransport({
        streamTransport: true,
        newline: 'unix',
        buffer: true
      });
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER || 'noreply@easycaremarketing.com',
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      };

      const info = await this.transporter.sendMail(mailOptions);
      
      if (process.env.NODE_ENV === 'development') {
        console.log('Email sent (mock):', {
          to: options.to,
          subject: options.subject,
          messageId: info.messageId
        });
      }
      
      return true;
    } catch (error) {
      console.error('Failed to send email:', error);
      return false;
    }
  }

  // Email templates
  async sendWelcomeEmail(to: string, firstName: string, referralCode: string): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #f59e0b; text-align: center;">Welcome to Easy Care Marketing!</h1>
        <p>Hello ${firstName},</p>
        <p>Congratulations! Your affiliate account has been successfully created.</p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Your Referral Code: <code style="background: #fff; padding: 5px 10px; border-radius: 4px;">${referralCode}</code></h3>
          <p>Share this code with friends to earn referral bonuses!</p>
        </div>
        <h3>Getting Started:</h3>
        <ul>
          <li>Browse our product catalog</li>
          <li>Start promoting products to earn commissions</li>
          <li>Track your progress in the affiliate dashboard</li>
          <li>Level up to earn higher commission rates</li>
        </ul>
        <p>Start earning up to 22% commission today!</p>
        <p>Best regards,<br>Easy Care Marketing Team</p>
      </div>
    `;

    return this.sendEmail({
      to,
      subject: '🎉 Welcome to Easy Care Marketing - Start Earning Today!',
      html,
      text: `Welcome ${firstName}! Your affiliate account is ready. Your referral code: ${referralCode}`
    });
  }

  async sendSaleStatusUpdate(to: string, firstName: string, productName: string, status: string, commission?: string): Promise<boolean> {
    const isApproved = status === 'verified';
    const statusColor = isApproved ? '#10b981' : '#ef4444';
    const statusText = isApproved ? 'Approved ✅' : 'Needs Review ⏳';
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: ${statusColor};">Sale Status Update</h1>
        <p>Hello ${firstName},</p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Product: ${productName}</h3>
          <p><strong>Status:</strong> <span style="color: ${statusColor}; font-weight: bold;">${statusText}</span></p>
          ${isApproved && commission ? `<p><strong>Commission Earned:</strong> <span style="color: #10b981; font-size: 18px; font-weight: bold;">$${commission}</span></p>` : ''}
        </div>
        ${isApproved ? 
          '<p>🎉 Congratulations! Your sale has been verified and your commission has been added to your account.</p>' :
          '<p>Your sale is currently under review. You\'ll receive another update once it\'s been processed.</p>'
        }
        <p>View your complete sales history and earnings in your affiliate dashboard.</p>
        <p>Best regards,<br>Easy Care Marketing Team</p>
      </div>
    `;

    return this.sendEmail({
      to,
      subject: `Sale Status Update: ${productName} - ${statusText}`,
      html,
      text: `Hi ${firstName}, your sale for ${productName} is now ${status}. ${commission ? `Commission: $${commission}` : ''}`
    });
  }

  async sendLevelUpNotification(to: string, firstName: string, newLevel: string, newCommissionRate: number): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #8b5cf6;">🎉 Congratulations! You've Leveled Up!</h1>
        <p>Hello ${firstName},</p>
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #8b5cf6;">
          <h3>New Level: <span style="color: #8b5cf6; text-transform: capitalize;">${newLevel}</span></h3>
          <p><strong>New Commission Rate:</strong> <span style="color: #10b981; font-size: 18px; font-weight: bold;">${newCommissionRate}%</span></p>
        </div>
        <p>Your hard work is paying off! You've achieved ${newLevel} level status and can now earn ${newCommissionRate}% commission on all your sales.</p>
        <p>Keep up the excellent work and continue growing your income!</p>
        <p>Best regards,<br>Easy Care Marketing Team</p>
      </div>
    `;

    return this.sendEmail({
      to,
      subject: `🎉 Level Up! You've reached ${newLevel} status`,
      html,
      text: `Congratulations ${firstName}! You've reached ${newLevel} level with ${newCommissionRate}% commission rate!`
    });
  }
}

export const emailService = new EmailService();