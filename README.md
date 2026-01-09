# Transparent Complaints & Compliance Portal

A production-ready web application for NGOs, SMEs, and institutions to manage complaints with full transparency, audit trails, and compliance features.

## 🌟 Features

### For Everyone
- **Anonymous Complaint Submission**: Submit complaints without revealing your identity
- **Secure Tracking**: Track complaint status using a unique 32-character tracking code
- **Real-time Updates**: Get notified via email when your complaint status changes
- **Mobile Responsive**: Works seamlessly on all devices

### For Staff
- **Complaint Management**: View, triage, and respond to complaints
- **Assignment System**: Assign complaints to team members
- **Status Updates**: Update complaint status with public and internal notes
- **Priority Management**: Set and adjust complaint priorities
- **Department Filtering**: View complaints specific to your department

### For Administrators
- **Full System Access**: View and manage all complaints across departments
- **User Management**: Manage user roles and department assignments
- **Department Configuration**: Create and manage departments
- **Audit Logs**: Immutable record of all system actions
- **Analytics Dashboard**: View statistics and trends

## 🔒 Security & Compliance

- **Server-side Authorization**: All role checks performed on the backend
- **Input Validation**: Comprehensive validation using Convex validators
- **Rate Limiting**: Protection against abuse (5 submissions per hour per IP)
- **Secure Tracking Codes**: 128-bit random codes with SHA-256 hashing
- **Audit Trail**: Immutable logs of all privileged actions
- **Data Redaction**: Sensitive information hidden in public views

## 🛠️ Tech Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS
- **Backend**: Convex (database + server functions)
- **Authentication**: Convex Auth with email-based login
- **Email**: Resend (production) with mock logger (development)
- **Deployment**: Vercel (frontend) + Convex (backend)

## 📋 User Roles

| Role | Permissions |
|------|-------------|
| **PUBLIC** | Submit complaints (anonymous or authenticated), track via code |
| **USER** | Submit complaints, track own tickets |
| **STAFF** | View/manage complaints in assigned department |
| **ADMIN** | Full system access, user management, audit logs, settings |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Convex account (free tier available at [convex.dev](https://convex.dev))
- (Optional) A Resend account for production emails

### Installation

1. **Clone the repository**
   ```bash
   cd complaints-portal
   npm install
   ```

2. **Set up Convex**
   ```bash
   npx convex dev
   ```
   This will:
   - Create a new Convex project (or link to existing)
   - Generate your `NEXT_PUBLIC_CONVEX_URL`
   - Start the Convex development server

3. **Configure environment variables**
   
   Copy the example file:
   ```bash
   cp env.example .env.local
   ```

   Update `.env.local` with your values:
   ```env
   # From Convex dashboard
   NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
   
   # Generate with: openssl rand -base64 32
   CONVEX_AUTH_SECRET=your-secret-here
   
   # Optional: For production emails
   RESEND_API_KEY=re_your_key_here
   AUTH_EMAIL_FROM=noreply@yourdomain.com
   
   # Your app URL
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   
   # Admin email for bootstrap
   ADMIN_EMAIL=admin@example.com
   ```

4. **Seed the database**
   ```bash
   npx convex run seed:seedDatabase '{ "adminEmail": "your-admin@example.com" }'
   ```
   This creates:
   - Initial departments (HR, Finance, IT, Operations, Compliance)
   - Admin user with the email you specified
   - Sample staff user

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📧 Email Configuration

### Development Mode
In development, emails are logged to the console and saved to the `emailOutbox` table in Convex. No external service required.

### Production Mode
1. Sign up for [Resend](https://resend.com)
2. Get your API key
3. Add to `.env.local`:
   ```env
   RESEND_API_KEY=re_your_key_here
   AUTH_EMAIL_FROM=noreply@yourdomain.com
   ```

## 🌐 Deployment

### Deploy to Vercel

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-repo-url
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Add environment variables from `.env.local`
   - Deploy!

3. **Set up Convex production**
   ```bash
   npx convex deploy
   ```
   Update your Vercel environment variables with the production Convex URL.

## 📊 Database Schema

### Core Tables
- **users**: User accounts with roles and department assignments
- **departments**: Organizational departments
- **complaints**: Main complaint records with tracking codes
- **complaintUpdates**: Timeline of all complaint changes
- **attachments**: File metadata (future feature)
- **auditLogs**: Immutable audit trail
- **emailOutbox**: Email queue and logs

## 🔐 Authentication

The portal uses Convex Auth with email-based authentication:

1. Users sign in with their email
2. They receive a verification code
3. After verification, they're assigned the USER role by default
4. Admins can promote users to STAFF or ADMIN roles

## 📝 Usage Guide

### Submitting a Complaint

1. Go to the homepage and click "Submit a Complaint"
2. Fill in the required fields:
   - Title (5-200 characters)
   - Description (20-5000 characters)
   - Category and Department
   - Optional: Location
3. Choose to submit anonymously or provide contact info
4. Submit and save your tracking code!

### Tracking a Complaint

1. Click "Track Your Complaint"
2. Enter your 32-character tracking code
3. View status, timeline, and updates

### Managing Complaints (Staff/Admin)

1. Log in to access the dashboard
2. View statistics and recent complaints
3. Click on any complaint to:
   - Update status
   - Change priority
   - Assign to team members
   - Add public or internal notes

## 🔍 Audit Logs

All privileged actions are logged:
- Who performed the action
- What was changed
- When it happened
- Before/after snapshots

Audit logs are immutable and can only be viewed by admins.

## 🎨 Screenshots

_Add screenshots of your application here_

- Landing page
- Complaint submission form
- Tracking page
- Dashboard overview
- Ticket detail page
- Audit logs

## 🤝 Contributing

This is a production-ready template. Feel free to:
- Fork and customize for your organization
- Add new features
- Improve the UI/UX
- Report issues

## 📄 License

MIT License - feel free to use this for your organization.

## 🙏 Acknowledgments

Built with:
- [Next.js](https://nextjs.org/)
- [Convex](https://convex.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Resend](https://resend.com/)

## 📞 Support

For issues or questions:
1. Check the documentation above
2. Review the code comments
3. Open an issue on GitHub

---

**Built for transparency, accountability, and trust.** 🛡️
