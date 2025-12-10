const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // 1. Create a Transporter (The service that sends mail)
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // 2. Define Email Options
  const mailOptions = {
    from: `"NextGen Ecommerce" <${process.env.EMAIL_USER}>`, // Sender address
    to: options.to, // Receiver (passed as argument)
    subject: options.subject, // Subject line
    text: options.text, // Plain text body
    html: options.html, // HTML body (optional, for nicer emails)
  };

  // 3. Send the Email
  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;