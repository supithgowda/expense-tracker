# TODO: Integrate Email Notifications for Expense Tracker

## Steps to Complete
- [x] Install @emailjs/browser dependency
- [x] Create .env file for EmailJS public key
- [x] Create src/utils/email.js for email sending logic using EmailJS
- [x] Modify src/App.jsx: Update addExpense to send email after adding expense, including new expense details and monthly total
- [x] Add success/failure alerts in App.jsx after email attempt

## Followup Steps (User Action Required)
- [ ] Set up EmailJS account at https://www.emailjs.com/
- [ ] Create an email service in EmailJS (use Gmail as sender)
- [ ] Create an email template in EmailJS with placeholders for expense details and monthly total
- [ ] Obtain Service ID, Template ID, and Public Key from EmailJS dashboard
- [ ] Update .env file with the obtained keys
- [ ] Test the email functionality by adding a new expense
