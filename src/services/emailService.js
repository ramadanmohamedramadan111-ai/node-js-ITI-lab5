const nodeMailer = require('nodemailer');
const ejs = require('ejs');
const path = require('path');



const transporter = nodeMailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async (templateName, data, to, subject) => {
        const templatePath = path.join(__dirname, `../views/emails/${templateName}.ejs`);
        const html = await ejs.renderFile(templatePath, data);

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to,
            subject,
            html
        });
};

const sendWelcomeEmail = async (to, name) => {

        await sendEmail("welcome", { name }, to, "Welcome to Our Service!");
 
};

module.exports = {
    sendEmail,
    sendWelcomeEmail
};
