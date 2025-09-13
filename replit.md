# Easy Care Marketing Affiliate Program Platform

## Overview

This is a comprehensive affiliate marketing platform for Easy Care Marketing that enables affiliates to register, sell products, track commissions, invite referrals, and manage their earnings. The system features a modern web interface with both affiliate and admin dashboards, real-time statistics, commission tracking, and a tiered reward system with Bronze, Silver, Gold, and Platinum levels.

The platform is built as a full-stack application with a React frontend and Express backend, supporting user authentication, product management, sales tracking, and commission calculations. It includes features like earnings calculators, product showcases, referral systems, and comprehensive admin tools for managing the affiliate program.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built with React 18 using modern patterns and follows a component-based architecture. Key architectural decisions include:

- **UI Framework**: Uses shadcn/ui components built on Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS with custom CSS variables for theming and design tokens
- **State Management**: TanStack Query for server state management with React's built-in state for local UI state
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Theme System**: Custom theme provider supporting light/dark modes with CSS custom properties

### Backend Architecture
The server follows a RESTful API design using Express.js with the following patterns:

- **Framework**: Express.js with TypeScript for type safety
- **Authentication**: Replit's OpenID Connect integration with Passport.js strategy
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple
- **API Structure**: Route-based organization with centralized error handling
- **File Upload**: Handles proof of sale document uploads for verification
- **Email Service**: Nodemailer integration for notifications and communications

### Database Design
Uses PostgreSQL with Drizzle ORM for type-safe database operations:

- **Users Table**: Stores affiliate information, referral codes, levels, and earnings
- **Products Table**: Product catalog with pricing and commission rates
- **Sales Table**: Transaction records with customer details and proof files
- **Commissions Table**: Commission calculations and payment tracking
- **Referrals Table**: Referral relationship tracking
- **Sessions Table**: User session storage for authentication

The schema implements a tiered commission system (Bronze 12%, Silver 15%, Gold 18%, Platinum 22%) based on total sales volume.

### Key Features
- **Multi-level Authentication**: Supports both affiliate and admin roles with different access levels
- **Real-time Dashboard**: Live statistics and earnings tracking
- **Commission Calculator**: Interactive tool for earnings projections
- **Product Management**: Admin interface for adding/editing products
- **Sales Verification**: Admin approval workflow for submitted sales
- **Referral System**: Multi-level referral tracking with unique codes
- **Responsive Design**: Mobile-first approach with progressive enhancement

## External Dependencies

### Core Technologies
- **@neondatabase/serverless**: PostgreSQL database connectivity optimized for serverless environments
- **drizzle-orm**: Type-safe SQL query builder and ORM
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/**: Comprehensive component library for accessible UI primitives

### Authentication & Security
- **passport**: Authentication middleware framework
- **openid-client**: OpenID Connect client for Replit authentication
- **bcryptjs**: Password hashing for secure credential storage
- **express-session**: Session management middleware

### Email Services
- **nodemailer**: Email sending capability for notifications
- **@sendgrid/mail**: Alternative email service integration (SendGrid)

### Development Tools
- **vite**: Modern build tool and development server
- **typescript**: Type checking and enhanced developer experience
- **tailwindcss**: Utility-first CSS framework
- **zod**: Runtime type validation and schema definition

### File Handling
- **multer** (implied): File upload handling for proof of sale documents
- **sharp** (potential): Image processing for uploaded files

The platform is designed to be deployed on Replit with built-in support for their authentication system and development tools, but can be adapted for other hosting environments by modifying the authentication strategy.