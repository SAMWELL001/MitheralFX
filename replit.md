# MitheralFX Trading Platform

## Overview

MitheralFX is a comprehensive online trading platform that provides users with access to forex, cryptocurrency, stocks, and commodities trading. The platform features a modern web interface with both demo and live trading accounts, user management, affiliate programs, and administrative tools for managing users and trading operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The platform uses a multi-page HTML architecture with modern CSS styling and vanilla JavaScript for interactivity. Key design decisions include:

- **Dark Theme UI**: Consistent dark color scheme across all pages using CSS custom properties for easy theme management
- **Responsive Design**: Mobile-first approach with responsive layouts for all device sizes
- **Component-Based Styling**: Reusable CSS components for cards, buttons, and form elements
- **Chart Integration**: Uses Chart.js and TradingView widgets for real-time market data visualization

### Backend Architecture
Built on Node.js with Express.js framework, implementing a RESTful API architecture:

- **File-Based Data Storage**: Uses JSON files for persistent data storage instead of a database for simplicity
- **JWT Authentication**: Token-based authentication system for secure user sessions
- **Session Management**: Tracks user login sessions with device and location information
- **Modular API Endpoints**: Separate endpoints for different functionalities (auth, trading, deposits, etc.)

### Core Features Architecture

#### User Management System
- **Multi-Account Types**: Demo and live trading accounts with separate balance tracking
- **Role-Based Access**: User and admin roles with different permission levels
- **Account Lifecycle**: Registration, verification, freezing, and deletion workflows

#### Trading System
- **Multi-Asset Support**: Forex, crypto, stocks, and commodities trading
- **Leverage Trading**: Configurable leverage ratios for different instruments
- **Real-Time Data**: Live price feeds and P&L calculations
- **Account Segregation**: Separate demo and live trading environments

#### Financial Operations
- **Deposit Management**: Multiple payment methods (crypto, bank transfers, cards)
- **Withdrawal Processing**: Admin-controlled withdrawal approval system
- **Fee Structure**: Configurable fees for deposits and withdrawals
- **Bonus System**: Automatic bonus calculations on deposits

#### Content Management
- **News System**: Market news categorization and real-time updates
- **Economic Calendar**: Event tracking with impact levels and forecasts
- **Notification System**: Real-time user notifications for various events

### Data Architecture
JSON-based file storage system with the following structure:

- **Users Data**: User profiles, balances, preferences, and login sessions
- **Trading Data**: Trade history, positions, and P&L tracking
- **Financial Data**: Deposits, withdrawals, and transaction history
- **Content Data**: News articles, calendar events, and notifications
- **Admin Data**: Account requests, affiliate applications, and administrative logs

The choice of file-based storage over a traditional database was made for simplicity and easy deployment, though this can be migrated to a proper database system as the platform scales.

## External Dependencies

### Frontend Libraries
- **Chart.js**: Provides interactive charts for trading analytics and portfolio visualization
- **TradingView Widgets**: Real-time market data and advanced charting capabilities
- **Font Awesome**: Icon library for consistent UI elements
- **Google Fonts (Inter)**: Typography for modern, professional appearance
- **Select2**: Enhanced select dropdowns for better user experience

### Backend Dependencies
- **Express.js**: Web application framework for Node.js
- **bcryptjs**: Password hashing and verification for secure authentication
- **jsonwebtoken**: JWT token generation and verification for session management
- **cors**: Cross-origin resource sharing middleware for API access
- **nodemon**: Development tool for automatic server restart during development

### Third-Party Integrations
- **Payment Processors**: Integration points for cryptocurrency and traditional payment methods
- **Market Data Feeds**: Real-time price data for trading instruments
- **Email Services**: For user notifications and communication
- **Analytics Platforms**: User behavior tracking and platform analytics

The platform is designed to be easily extensible with additional payment providers, data feeds, and external services as needed for business growth.