const nodemailer = require('nodemailer');
const fs = require("fs");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const { SENDGRID_API_KEY } = process.env;

// Helper function to replace template placeholders with actual values
function replaceTemplateContent(templateContent, userData) {
    let processedContent = templateContent;
    const dataKeys = Object.keys(userData);
    
    dataKeys.forEach((key) => {
        const placeholder = `#{${key}}`;
        const value = userData[key];
        processedContent = processedContent.replace(new RegExp(placeholder, 'g'), value);
    });

    return processedContent;
}
// Main email sending function
async function sendEmailNotification(templateName, recipientEmail, userData) {
    try {
        // Load and process email template
        const templatePath = path.join(__dirname, "email_templates", templateName);
        const templateContent = await fs.promises.readFile(templatePath, "utf-8");
        const processedHTML = replaceTemplateContent(templateContent, userData);
        
        // Determine subject based on template type
        let emailSubject = 'CineBook Notification';
        if (templateName.includes('otp')) {
            emailSubject = 'CineBook - Password Reset OTP';
        } else if (templateName.includes('ticket')) {
            emailSubject = 'CineBook - Booking Confirmation';
        }
        
        // Prepare email options
        const mailOptions = {
            to: recipientEmail,
            from: 'goyalmayank300@gmail.com',
            subject: emailSubject,
            text: `Hello ${userData.name || 'User'}, please check your email for details.`,
            html: processedHTML,
        };
        
        // Configure SMTP transport
        const smtpConfiguration = {
            host: 'smtp.sendgrid.net',
            port: 587,
            auth: {
                user: "apikey",
                pass: SENDGRID_API_KEY
            }
        };

        const emailTransporter = nodemailer.createTransport(smtpConfiguration);
        await emailTransporter.sendMail(mailOptions);
        
        console.log(`✅ Email delivered successfully to ${recipientEmail}`);
    } catch (error) {
        console.error('❌ Failed to send email:', error.message);
    }
}

module.exports = sendEmailNotification;