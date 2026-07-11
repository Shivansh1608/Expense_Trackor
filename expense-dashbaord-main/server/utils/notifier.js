import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const sendTransactionNotification = async (transaction, userName) => {
  const { date, name, contact, type, category, amount } = transaction;

  // Verify contact looks like an email address
  if (!contact || !contact.includes("@")) {
    return { sent: false, reason: "Invalid or missing email address in contact field" };
  }

  const subject = `[My-Finance Alert] Transaction logged with you by ${userName}`;
  
  let dynamicMessage = "";
  if (category === "Borrow") {
    dynamicMessage = `<strong>${userName}</strong> recorded that they <strong>borrowed $${amount.toFixed(2)}</strong> from you on <strong>${date}</strong>.`;
  } else if (category === "Lend") {
    dynamicMessage = `<strong>${userName}</strong> recorded that they <strong>lent $${amount.toFixed(2)}</strong> to you on <strong>${date}</strong>. Please review this transaction.`;
  } else {
    dynamicMessage = `<strong>${userName}</strong> recorded a transaction involving you for <strong>$${amount.toFixed(2)}</strong> on <strong>${date}</strong>.`;
  }

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
      <div style="background-color: #6d28d9; color: white; padding: 24px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px;">My-Finance Ledger Alert</h1>
      </div>
      <div style="padding: 24px; color: #1f2937; line-height: 1.6;">
        <p>Hello,</p>
        <p>${dynamicMessage}</p>
        <div style="background-color: #f3f4f6; border-radius: 8px; padding: 16px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #111827;">Transaction Details:</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 6px 0; color: #4b5563; font-weight: bold;">Description:</td>
              <td style="padding: 6px 0; text-align: right;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #4b5563; font-weight: bold;">Amount:</td>
              <td style="padding: 6px 0; text-align: right; font-size: 18px; font-weight: bold; color: ${category === "Borrow" ? "#10b981" : "#f43f5e"};">$${amount.toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #4b5563; font-weight: bold;">Date:</td>
              <td style="padding: 6px 0; text-align: right;">${date}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #4b5563; font-weight: bold;">Category:</td>
              <td style="padding: 6px 0; text-align: right;"><span style="background-color: #ede9fe; color: #6d28d9; padding: 4px 8px; border-radius: 9999px; font-size: 12px; font-weight: bold;">${category}</span></td>
            </tr>
          </table>
        </div>
        <p style="font-size: 13px; color: #6b7280; text-align: center; margin-top: 30px;">
          This is an automated alert sent from My-Finance Dashboard on behalf of ${userName}.
        </p>
      </div>
    </div>
  `;

  // Check SMTP details in environment variables
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || `"My-Finance Alert" <no-reply@myfinance.local>`;

  if (host && user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port: parseInt(port, 10),
        secure: parseInt(port, 10) === 465,
        auth: { user, pass }
      });

      await transporter.sendMail({
        from,
        to: contact,
        subject,
        html: htmlBody
      });

      return {
        sent: true,
        details: { recipient: contact, subject, body: htmlBody, status: "sent" }
      };
    } catch (error) {
      console.error("Failed to send real email through SMTP:", error);
      // Fallback to simulated if real email fails
    }
  }

  // Fallback / Simulation Mode
  try {
    const logPath = path.join(__dirname, "..", "notifications.log");
    const logEntry = `\n[${new Date().toISOString()}] Email Alert Sent to ${contact}\nSubject: ${subject}\nBody preview: ${dynamicMessage}\n===============================\n`;
    fs.appendFileSync(logPath, logEntry);
    console.log(`[Notification Sim] Email details written to ${logPath}`);
  } catch (err) {
    console.error("Unable to write notifications log file:", err);
  }

  return {
    sent: true,
    details: {
      recipient: contact,
      subject,
      body: htmlBody,
      status: "simulated"
    }
  };
};
