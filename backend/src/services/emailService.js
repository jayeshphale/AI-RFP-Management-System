import nodemailer from 'nodemailer';
import { simpleParser } from 'mailparser';
import pkg from 'imap-simple';
// imap-simple exports a `connect` function. Use it directly from the imported pkg.

let transporter = null;

export const initializeEmailTransport = () => {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

export const sendRFPEmail = async (vendorEmail, vendorName, rfpTitle, rfpContent) => {
  if (!transporter) {
    initializeEmailTransport();
  }

  const htmlContent = `
    <html>
      <body style="font-family: Arial, sans-serif;">
        <h2>Request for Proposal</h2>
        <p>Dear ${vendorName},</p>
        <p>We are writing to request your proposal for the following procurement:</p>
        
        <h3>${rfpTitle}</h3>
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px;">
          ${rfpContent}
        </div>
        
        <p>Please submit your proposal as a reply to this email with your pricing, terms, and relevant details.</p>
        <p>Thank you,<br>Procurement Team</p>
      </body>
    </html>
  `;

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: vendorEmail,
      subject: `RFP: ${rfpTitle}`,
      html: htmlContent,
    });

    console.log(`RFP email sent to ${vendorEmail}:`, info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Error sending RFP email to ${vendorEmail}:`, error);
    throw error;
  }
};

export const fetchIncomingEmails = async () => {
  // Check if IMAP credentials are configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD || !process.env.IMAP_HOST || !process.env.IMAP_PORT) {
    console.warn('fetchIncomingEmails: Email credentials not fully configured. Returning empty array.');
    return [];
  }

  const config = {
    imap: {
      user: process.env.EMAIL_USER,
      password: process.env.EMAIL_PASSWORD,
      host: process.env.IMAP_HOST,
      port: parseInt(process.env.IMAP_PORT),
      tls: true,
      authTimeout: 10000,
    },
  };

  try {
    const connection = await pkg.connect(config);
    await connection.openBox('INBOX', false);

    const searchCriteria = ['UNSEEN'];
    const fetchOptions = { bodies: ['HEADER.FIELDS (FROM TO SUBJECT DATE)', 'TEXT'], struct: true };

    const messages = await connection.search(searchCriteria, fetchOptions);

    console.log(`fetchIncomingEmails: found ${messages.length} messages`);

    const emails = [];

    for (const message of messages) {
      try {
        let body = '';
        if (Array.isArray(message.parts)) {
          for (const part of message.parts) {
            if (part.which === 'TEXT' || part.which === '') {
              try {
                const partData = await connection.getPartData(message, part);
                body += partData;
              } catch (err) {
                console.warn('fetchIncomingEmails: failed to get part data', err);
              }
            }
          }
        }

        // Fallback: if we didn't assemble a body from parts, attempt to stringify parts
        if (!body && message.parts) {
          try {
            body = message.parts.map(p => p.body || '').join('\n');
          } catch (e) {
            // ignore
          }
        }

        const parsed = await simpleParser(body || '');

        emails.push({
          from: parsed.from?.text || '',
          subject: parsed.subject || message.parts && message.parts[0] && message.parts[0].which || '',
          text: parsed.text || '',
          html: parsed.html || '',
          attachments: parsed.attachments || [],
          receivedAt: message.attributes && message.attributes.date,
        });

        // Mark as read
        try {
          if (message.attributes && message.attributes.uid) {
            await connection.addFlags(message.attributes.uid, ['\\Seen']);
          }
        } catch (flagErr) {
          console.warn('fetchIncomingEmails: failed to add \"Seen\" flag', flagErr);
        }
      } catch (msgErr) {
        console.error('fetchIncomingEmails: error parsing message', msgErr);
      }
    }

    await connection.end();
    return emails;
  } catch (error) {
    console.error('Error fetching emails:', error);
    // Return empty array instead of throwing, so the feature gracefully degrades
    return [];
  }
};
