# OTP Delivery - Current Status & Implementation Guide

## 🔍 Current Implementation (Demo Mode)

**The OTP is NOT sent via email or SMS currently.** It's a demo implementation:

### Where OTP is Currently Available:

1. **Backend Console Logs** 
   - OTP is logged when generated
   - Check backend terminal output

2. **API Response (Development Only)**
   - Included in login response when MFA required
   - Only shown if `NODE_ENV === 'development'`

3. **Browser Alert (Frontend)**
   - Shown in alert popup when MFA required
   - For demo/testing purposes only

4. **Database**
   - OTP hash is stored in `mfa_tokens` table
   - Actual OTP is never stored (only hash)

## ⚠️ Production Issue

**This is NOT secure for production!** You need to implement real OTP delivery via:
- **Email** (recommended for most apps)
- **SMS** (more secure but costs money)
- **Push Notifications** (mobile apps)
- **Authenticator App** (TOTP - Google Authenticator, Authy)

## 📧 How to Implement Email OTP Delivery

### Option 1: Using Nodemailer (Recommended)

#### Step 1: Install Nodemailer
```bash
cd backend
npm install nodemailer
```

#### Step 2: Create Email Service

Create `backend/src/services/emailService.js`:

```javascript
const nodemailer = require('nodemailer');

// Configure email transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER, // Your email
    pass: process.env.SMTP_PASSWORD, // Your email password or app password
  },
});

/**
 * Send OTP via Email
 */
async function sendOTPEmail(userEmail, userName, otp) {
  try {
    const mailOptions = {
      from: `"AI Auth Framework" <${process.env.SMTP_USER}>`,
      to: userEmail,
      subject: 'Your Login Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Login Verification Code</h2>
          <p>Hello ${userName},</p>
          <p>Your verification code for login is:</p>
          <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
            <h1 style="color: #1976d2; margin: 0; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
          </div>
          <p>This code will expire in 5 minutes.</p>
          <p>If you didn't request this code, please ignore this email.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">
            This is an automated message. Please do not reply.
          </p>
        </div>
      `,
      text: `Your login verification code is: ${otp}. This code expires in 5 minutes.`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('OTP email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw error;
  }
}

module.exports = {
  sendOTPEmail
};
```

#### Step 3: Add Email Configuration to .env

Add to `backend/.env`:
```env
# Email Configuration (for OTP delivery)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

**For Gmail:**
1. Enable 2-Step Verification
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use app password (not regular password)

**For Other Providers:**
- **Outlook**: smtp-mail.outlook.com, port 587
- **Yahoo**: smtp.mail.yahoo.com, port 587
- **SendGrid**: smtp.sendgrid.net, port 587
- **Mailgun**: smtp.mailgun.org, port 587

#### Step 4: Update MFA Controller

Modify `backend/src/controllers/mfaController.js`:

```javascript
const { sendOTPEmail } = require('../services/emailService');

// In requestMFA function, after generating OTP:
async function requestMFA(req, res) {
  try {
    // ... existing code to generate OTP ...
    
    // Send OTP via Email
    try {
      await sendOTPEmail(user.email, user.name, otp);
      logger.info('OTP email sent', { userId, userEmail: user.email });
    } catch (emailError) {
      logger.error('Failed to send OTP email', { error: emailError.message });
      // Don't fail the request, but log the error
      // In production, you might want to fail or use fallback method
    }
    
    // Remove OTP from response in production
    res.json({
      message: 'MFA OTP generated and sent to your email',
      mfa_token_id: mfaToken.id,
      expires_at: expiresAt,
      // Remove this line in production:
      // otp: process.env.NODE_ENV === 'development' ? otp : undefined
    });
  } catch (error) {
    // ... error handling ...
  }
}
```

#### Step 5: Update Login Controller

Modify `backend/src/controllers/authController.js` - in the MFA_REQUIRED section:

```javascript
const { sendOTPEmail } = require('../services/emailService');

// After generating OTP:
// Send OTP via Email
try {
  await sendOTPEmail(user.email, user.name, otp);
  logger.info('OTP email sent during login', { userId, userEmail: user.email });
} catch (emailError) {
  logger.error('Failed to send OTP email', { error: emailError.message });
}

return res.status(200).json({
  message: 'MFA required. Please check your email for the verification code.',
  requires_mfa: true,
  temp_token: tempToken,
  mfa_token_id: mfaToken.id,
  risk_score: riskEvaluation.risk_score,
  reason: riskEvaluation.reason,
  // Remove OTP from response in production!
  // otp: process.env.NODE_ENV === 'development' ? otp : undefined
});
```

## 📱 How to Implement SMS OTP Delivery

### Option 1: Using Twilio (Recommended)

#### Step 1: Install Twilio SDK
```bash
cd backend
npm install twilio
```

#### Step 2: Create SMS Service

Create `backend/src/services/smsService.js`:

```javascript
const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

/**
 * Send OTP via SMS
 */
async function sendOTPSMS(phoneNumber, otp) {
  try {
    const message = await client.messages.create({
      body: `Your login verification code is: ${otp}. Valid for 5 minutes.`,
      from: fromNumber,
      to: phoneNumber,
    });

    console.log('OTP SMS sent:', message.sid);
    return { success: true, messageSid: message.sid };
  } catch (error) {
    console.error('Error sending OTP SMS:', error);
    throw error;
  }
}

module.exports = {
  sendOTPSMS
};
```

#### Step 3: Add Twilio Configuration to .env

```env
# Twilio Configuration (for SMS OTP)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

#### Step 4: Add Phone Number to User Model

You'll need to add a `phone_number` field to the User model and migration.

## 🔐 Security Best Practices

### DO:
- ✅ Hash OTP before storing (already done)
- ✅ Set expiry time (5 minutes - already done)
- ✅ One-time use only (already implemented)
- ✅ Rate limit OTP requests (already implemented)
- ✅ Send via secure channel (email/SMS)
- ✅ Never log OTP in production
- ✅ Never return OTP in API response in production

### DON'T:
- ❌ Store actual OTP in database (only hash)
- ❌ Return OTP in API response in production
- ❌ Allow unlimited OTP requests
- ❌ Use weak OTP (use 6 digits minimum)
- ❌ Send OTP via insecure channels

## 📋 Quick Implementation Checklist

For **Email OTP**:
- [ ] Install nodemailer: `npm install nodemailer`
- [ ] Create `backend/src/services/emailService.js`
- [ ] Add SMTP config to `.env`
- [ ] Update `mfaController.js` to send email
- [ ] Update `authController.js` to send email
- [ ] Remove OTP from API responses
- [ ] Test with real email

For **SMS OTP**:
- [ ] Install twilio: `npm install twilio`
- [ ] Create `backend/src/services/smsService.js`
- [ ] Add Twilio config to `.env`
- [ ] Add phone_number field to User model
- [ ] Update controllers to send SMS
- [ ] Test with real phone number

## 🎯 Current Demo Behavior

**Right now, when MFA is required:**

1. OTP is generated: `123456` (example)
2. OTP is hashed and stored in database
3. **OTP is logged to backend console**
4. **OTP is returned in API response** (dev mode only)
5. **OTP is shown in browser alert** (frontend)
6. User enters OTP to verify

**This is fine for development/demo but NOT for production!**

## 🚀 Recommended Implementation

For a **Final Year Project**, I recommend:

1. **Start with Email** (easiest to implement)
   - Use Nodemailer with Gmail
   - Free and easy to test
   - Good enough for project demo

2. **Add SMS as Optional** (for bonus points)
   - Use Twilio (free trial available)
   - Shows advanced implementation
   - More realistic for production

3. **Document Both** in your project report
   - Explain why email vs SMS
   - Show security considerations
   - Demonstrate understanding

Would you like me to implement the email OTP delivery now?
