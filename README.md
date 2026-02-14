# 🏥 GuardianNest - Professional Caregiving Service Platform

> A comprehensive, full-stack caregiving service platform built with Next.js 15, MongoDB, NextAuth, Stripe, and Resend. Book professional caregivers for babies, elderly, and sick family members with seamless payment processing and automated email confirmations.

[![Next.js](https://img.shields.io/badge/Next.js-15.5.9-black?logo=next.js)](https://nextjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?logo=mongodb)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## ✨ Features

### 🔐 Authentication & Authorization

- **Multi-Provider Auth** - Email/password and Google OAuth 2.0 via NextAuth.js
- **Role-Based Access Control** - Admin and User roles with protected routes
- **Real-time Password Validation** - Live feedback on password requirements
- **Secure Sessions** - MongoDB session storage with automatic expiration

### 💳 Payment Integration

- **Stripe Payment Gateway** - Secure card payments with 3D Secure support
- **Payment Verification** - Server-side payment validation
- **Transaction History** - Track all payment activities
- **Payment Success Page** - Professional confirmation with booking details

### 📧 Email Notifications

- **Booking Confirmations** - Automated email invoices via Resend
- **Professional Templates** - Beautiful HTML email design with invoice details
- **Reliable Delivery** - Server-side email sending with error handling

### 📅 Service Booking System

- **3 Service Categories** - Baby Care, Elderly Care, Sick People Care
- **Flexible Pricing** - Hourly and daily rate options
- **Location Selection** - 8 divisions, 64 districts, full address support
- **Booking Management** - View, update, and cancel bookings
- **Payment Status Tracking** - Paid/Unpaid status with color indicators
- **Duplicate Prevention** - Smart detection of same-day duplicate bookings

### 👨‍💼 Admin Dashboard

- **User Management** - View, edit, suspend, and delete user accounts
- **Booking Overview** - Monitor all bookings with filtering options
- **Role Management** - Promote/demote users to admin
- **Account Suspension** - Temporarily suspend problematic accounts
- **Admin-Only Access** - Separate navbar and restricted features

### 🎨 User Experience

- **Dark/Light Theme** - Beautiful theme switcher with smooth transitions
- **Responsive Design** - Mobile-first approach for all devices
- **Professional UI** - Modern glassmorphism effects and gradients
- **Image Gallery** - Unsplash integration for service images
- **Password Visibility Toggle** - Enhanced form usability
- **Interactive Alerts** - Toast notifications for user feedback
- **Loading States** - Skeleton screens and spinners

### 🖼️ Media Management

- **Image Upload** - imgBB API integration for profile pictures
- **Automatic Compression** - Optimized image sizes
- **Secure Storage** - External CDN hosting

## 🚀 Tech Stack

### Frontend

- **Framework**: Next.js 15.5.9 (App Router)
- **Styling**: Tailwind CSS 3.4 + DaisyUI 5.0
- **Icons**: React Icons (Feather, Font Awesome)
- **Carousel**: Swiper.js 11.2
- **Notifications**: React Hot Toast
- **HTTP Client**: Axios

### Backend

- **Runtime**: Node.js with Next.js API Routes
- **Database**: MongoDB Atlas with Mongoose ODM
- **Authentication**: NextAuth.js v4
- **Password Security**: bcryptjs
- **Payment Processing**: Stripe SDK
- **Email Service**: Resend API
- **Image Hosting**: imgBB API

### DevOps & Deployment

- **Version Control**: Git & GitHub
- **Environment**: dotenv for configuration
- **Build Tool**: Next.js built-in compiler
- **Deployment Ready**: Vercel-optimized

## 🔐 Environment Variables

| Variable                             | Description               | Required    | Example                            |
| ------------------------------------ | ------------------------- | ----------- | ---------------------------------- |
| `MONGODB_URI`                        | MongoDB connection string | ✅ Yes      | `mongodb+srv://user:pass@...`      |
| `NEXTAUTH_SECRET`                    | Secret for NextAuth.js    | ✅ Yes      | Random 32-char string              |
| `NEXTAUTH_URL`                       | Your app URL              | ✅ Yes      | `http://localhost:3000`            |
| `GOOGLE_CLIENT_ID`                   | Google OAuth Client ID    | ⚠️ Optional | `xxxxx.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET`               | Google OAuth Secret       | ⚠️ Optional | `GOCSPX-xxxxx`                     |
| `RESEND_API_KEY`                     | Resend email API key      | ✅ Yes      | `re_xxxxx`                         |
| `EMAIL_FROM`                         | Sender email address      | ✅ Yes      | `onboarding@resend.dev`            |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe public key         | ✅ Yes      | `pk_test_xxxxx`                    |
| `STRIPE_SECRET_KEY`                  | Stripe secret key         | ✅ Yes      | `sk_test_xxxxx`                    |
| `IMGBB_API_KEY`                      | imgBB image hosting key   | ✅ Yes      | `xxxxxxxxxxxxxxxx`                 |

## 💻 Usage

### For End Users

1. **Register** - Create account with NID, email, contact, password (or use Google)
2. **Browse Services** - Explore Baby Care, Elderly Care, Sick Care options
3. **Book Service** - Select duration (hourly/daily), provide location details
4. **Make Payment** - Secure Stripe checkout with card payment
5. **Receive Confirmation** - Get email invoice with booking details
6. **Manage Bookings** - View history, update details, track payment status

### For Admins

1. **Admin Dashboard** - Access `/admin/dashboard`
2. **User Management** - View all users, suspend/activate accounts
3. **Booking Oversight** - Monitor all bookings across platform
4. **Role Management** - Promote users to admin or demote back to user