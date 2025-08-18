# Auckland Traffic Dashboard

## Overview

This is a full-stack web application for monitoring Auckland's traffic conditions through live camera feeds, traffic alerts, and motorway status updates. The application provides real-time traffic information with a responsive interface that works across desktop and mobile devices. Users can view traffic cameras by motorway, monitor active alerts, and track the overall status of Auckland's major highways.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming and a Material Design-inspired design system
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Mobile-First Design**: Responsive layout with dedicated mobile navigation and adaptive components

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Development**: Hot module replacement via Vite integration in development mode
- **API Design**: RESTful endpoints for cameras, alerts, and motorway status
- **Error Handling**: Centralized error middleware with structured error responses
- **Logging**: Request/response logging with performance timing

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Three main entities - cameras, alerts, and motorway status with proper indexing
- **Fallback Storage**: In-memory storage implementation for development/testing
- **Migrations**: Drizzle Kit for database schema management and migrations

### External Dependencies

#### Database & ORM
- **Neon Database**: Serverless PostgreSQL hosting via `@neondatabase/serverless`
- **Drizzle ORM**: Type-safe database queries and schema management
- **Connection**: PostgreSQL connection string via `DATABASE_URL` environment variable

#### Auckland Transport Integration
- **Auckland Transport API**: Real-time traffic data including camera feeds and incident alerts
- **API Authentication**: Subscription key-based authentication via `AT_API_KEY` environment variable
- **Data Synchronization**: Periodic refresh of traffic cameras and alerts from the official Auckland Transport API

#### UI Components & Styling
- **Radix UI**: Comprehensive set of low-level UI primitives for accessibility
- **Tailwind CSS**: Utility-first styling with custom design tokens
- **Lucide Icons**: Modern icon library for consistent iconography
- **Date-fns**: Date manipulation and formatting utilities

#### Development Tools
- **Replit Integration**: Development environment optimizations with error overlay and cartographer
- **TypeScript**: Full type safety across frontend and backend with shared schema types
- **Build Process**: Vite for frontend bundling and esbuild for backend compilation