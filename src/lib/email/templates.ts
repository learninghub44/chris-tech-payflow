import { Resend } from 'resend';
import { getEmailSettings } from './settings';

export async function sendPaymentSuccessEmail(
  email: string,
  customerName: string,
  amount: number,
  reference: string
) {
  try {
    const settings = await getEmailSettings();
    const resend = new Resend(settings.resendApiKey);
    await resend.emails.send({
      from: settings.fromEmail,
      to: email,
      subject: 'Payment Successful - CHRIS TECH',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0F766E; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">CHRIS TECH PayFlow</h1>
          </div>
          <div style="padding: 30px;">
            <h2 style="color: #0F172A;">Payment Successful</h2>
            <p>Dear ${customerName},</p>
            <p>We have successfully received your payment of <strong>₦${amount.toLocaleString()}</strong>.</p>
            <p>Reference: ${reference}</p>
            <p>Thank you for your payment!</p>
            <p>Best regards,<br/>CHRIS TECH Team</p>
          </div>
        </div>
      `,
    });
  } catch (error) {
    console.error('Failed to send payment success email:', error);
    throw error;
  }
}

export async function sendPaymentFailedEmail(
  email: string,
  customerName: string,
  amount: number,
  reference: string
) {
  try {
    const settings = await getEmailSettings();
    const resend = new Resend(settings.resendApiKey);
    await resend.emails.send({
      from: settings.fromEmail,
      to: email,
      subject: 'Payment Failed - CHRIS TECH',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #EF4444; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">CHRIS TECH PayFlow</h1>
          </div>
          <div style="padding: 30px;">
            <h2 style="color: #0F172A;">Payment Failed</h2>
            <p>Dear ${customerName},</p>
            <p>Your payment of <strong>₦${amount.toLocaleString()}</strong> has failed.</p>
            <p>Reference: ${reference}</p>
            <p>Please try again or contact support if the issue persists.</p>
            <p>Best regards,<br/>CHRIS TECH Team</p>
          </div>
        </div>
      `,
    });
  } catch (error) {
    console.error('Failed to send payment failed email:', error);
    throw error;
  }
}

export async function sendReceiptEmail(
  email: string,
  customerName: string,
  receiptNumber: string,
  amount: number,
  pdfUrl: string
) {
  try {
    const settings = await getEmailSettings();
    const resend = new Resend(settings.resendApiKey);
    await resend.emails.send({
      from: settings.fromEmail,
      to: email,
      subject: `Receipt ${receiptNumber} - CHRIS TECH`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0F766E; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">CHRIS TECH PayFlow</h1>
          </div>
          <div style="padding: 30px;">
            <h2 style="color: #0F172A;">Payment Receipt</h2>
            <p>Dear ${customerName},</p>
            <p>Thank you for your payment of <strong>₦${amount.toLocaleString()}</strong>.</p>
            <p>Receipt Number: ${receiptNumber}</p>
            <p>You can download your receipt from the link below:</p>
            <p><a href="${pdfUrl}" style="background: #0F766E; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Download Receipt</a></p>
            <p>Best regards,<br/>CHRIS TECH Team</p>
          </div>
        </div>
      `,
    });
  } catch (error) {
    console.error('Failed to send receipt email:', error);
    throw error;
  }
}

export async function sendInvoiceEmail(
  email: string,
  customerName: string,
  invoiceNumber: string,
  amount: number,
  dueDate: string,
  pdfUrl: string
) {
  try {
    const settings = await getEmailSettings();
    const resend = new Resend(settings.resendApiKey);
    await resend.emails.send({
      from: settings.fromEmail,
      to: email,
      subject: `Invoice ${invoiceNumber} - CHRIS TECH`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0F766E; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">CHRIS TECH PayFlow</h1>
          </div>
          <div style="padding: 30px;">
            <h2 style="color: #0F172A;">New Invoice</h2>
            <p>Dear ${customerName},</p>
            <p>You have a new invoice of <strong>₦${amount.toLocaleString()}</strong>.</p>
            <p>Invoice Number: ${invoiceNumber}</p>
            <p>Due Date: ${dueDate}</p>
            <p>You can view and download your invoice from the link below:</p>
            <p><a href="${pdfUrl}" style="background: #0F766E; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Invoice</a></p>
            <p>Best regards,<br/>CHRIS TECH Team</p>
          </div>
        </div>
      `,
    });
  } catch (error) {
    console.error('Failed to send invoice email:', error);
    throw error;
  }
}

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string
) {
  try {
    const settings = await getEmailSettings();
    const resend = new Resend(settings.resendApiKey);
    await resend.emails.send({
      from: settings.fromEmail,
      to: email,
      subject: 'Reset Your Password - CHRIS TECH',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0F766E; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">CHRIS TECH PayFlow</h1>
          </div>
          <div style="padding: 30px;">
            <h2 style="color: #0F172A;">Reset Your Password</h2>
            <p>You requested to reset your password.</p>
            <p>Click the link below to reset your password:</p>
            <p><a href="${resetUrl}" style="background: #0F766E; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
            <p>This link will expire in 1 hour.</p>
            <p>If you did not request this, please ignore this email.</p>
            <p>Best regards,<br/>CHRIS TECH Team</p>
          </div>
        </div>
      `,
    });
  } catch (error) {
    console.error('Failed to send password reset email:', error);
    throw error;
  }
}

export async function sendWeeklySummaryEmail(
  email: string,
  totalRevenue: number,
  totalPayments: number,
  startDate: string,
  endDate: string
) {
  try {
    const settings = await getEmailSettings();
    const resend = new Resend(settings.resendApiKey);
    await resend.emails.send({
      from: settings.fromEmail,
      to: email,
      subject: 'Weekly Revenue Summary - CHRIS TECH',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0F766E; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">CHRIS TECH PayFlow</h1>
          </div>
          <div style="padding: 30px;">
            <h2 style="color: #0F172A;">Weekly Revenue Summary</h2>
            <p>Period: ${startDate} to ${endDate}</p>
            <div style="background: #F1F5F9; padding: 20px; border-radius: 10px; margin: 20px 0;">
              <p style="margin: 10px 0;"><strong>Total Revenue:</strong> ₦${totalRevenue.toLocaleString()}</p>
              <p style="margin: 10px 0;"><strong>Total Payments:</strong> ${totalPayments}</p>
            </div>
            <p>Best regards,<br/>CHRIS TECH Team</p>
          </div>
        </div>
      `,
    });
  } catch (error) {
    console.error('Failed to send weekly summary email:', error);
    throw error;
  }
}

export async function sendMonthlySummaryEmail(
  email: string,
  totalRevenue: number,
  totalPayments: number,
  month: string,
  year: string
) {
  try {
    const settings = await getEmailSettings();
    const resend = new Resend(settings.resendApiKey);
    await resend.emails.send({
      from: settings.fromEmail,
      to: email,
      subject: `Monthly Revenue Summary - ${month} ${year} - CHRIS TECH`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0F766E; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">CHRIS TECH PayFlow</h1>
          </div>
          <div style="padding: 30px;">
            <h2 style="color: #0F172A;">Monthly Revenue Summary</h2>
            <p>Period: ${month} ${year}</p>
            <div style="background: #F1F5F9; padding: 20px; border-radius: 10px; margin: 20px 0;">
              <p style="margin: 10px 0;"><strong>Total Revenue:</strong> ₦${totalRevenue.toLocaleString()}</p>
              <p style="margin: 10px 0;"><strong>Total Payments:</strong> ${totalPayments}</p>
            </div>
            <p>Best regards,<br/>CHRIS TECH Team</p>
          </div>
        </div>
      `,
    });
  } catch (error) {
    console.error('Failed to send monthly summary email:', error);
    throw error;
  }
}
