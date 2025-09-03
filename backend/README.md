# Online Lawyer Hiring Platform - Backend

A comprehensive Node.js/Express backend for the Online Lawyer Hiring Platform, providing RESTful APIs for lawyer-client interactions, case management, messaging, payments, and more.

## 🚀 Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **User Management**: Support for clients, lawyers, and admin users
- **Case Management**: Complete case lifecycle from creation to completion
- **Real-time Messaging**: Socket.IO-based chat system with file sharing
- **Payment Integration**: Stripe payment processing for consultations and services
- **Notification System**: Email, SMS, and push notifications
- **File Management**: Secure file upload and storage for documents and evidence
- **Review System**: Client reviews and ratings for lawyers
- **Admin Dashboard**: Comprehensive admin panel for platform management
- **Search & Filtering**: Advanced search capabilities for lawyers and cases
- **Scheduling**: Hearing and consultation scheduling system
- **Advertisement System**: Lawyer promotion and advertising features

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd online-lawyer-hiring/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp env.example .env
   ```
   
   Edit the `.env` file with your configuration:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/online-lawyer-hiring
   
   # Server
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   
   # JWT Secrets
   JWT_ACCESS_SECRET=your_super_secret_access_token_key_here
   JWT_REFRESH_SECRET=your_super_secret_refresh_token_key_here
   JWT_ACCESS_EXPIRY=15m
   JWT_REFRESH_EXPIRY=7d
   
   # Email Configuration (Nodemailer)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   EMAIL_FROM=noreply@onlinelawyerhiring.com
   
   # Twilio SMS
   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   
   # Stripe Payment
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   
   # File Upload
   MAX_FILE_SIZE=5242880
   ALLOWED_FILE_TYPES=pdf,jpg,jpeg,png
   
   # Security
   BCRYPT_SALT_ROUNDS=12
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   AUTH_RATE_LIMIT_MAX=5
   
   # Notification Settings
   HEARING_REMINDER_DAYS=3,1
   HEARING_REMINDER_HOURS=3
   DAILY_SCHEDULE_TIME=06:00
   ```

4. **Database Setup**
   ```bash
   # Start MongoDB (if not already running)
   mongod
   
   # Seed the database with sample data
   npm run seed
   ```

5. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## 📊 Database Seeding

The application includes a comprehensive seeding system that creates:

- **Cities**: 20 major US cities
- **Courts**: Multiple court types per city
- **Users**: Admin, lawyers, and clients with sample data
- **Lawyer Profiles**: Complete profiles with ratings, experience, and specializations
- **Cases**: Sample cases with various statuses
- **Reviews**: Client reviews and ratings

### Seeding Commands

```bash
# Seed the database with sample data
npm run seed

# Clear the database
npm run seed:clear
```

### Test Credentials

After seeding, you can use these test accounts:

- **Admin**: `admin@lawyerhire.com` / `Admin123!`
- **Lawyer**: `john.smith@lawyer.com` / `Lawyer123!`
- **Client**: `alice.cooper@client.com` / `Client123!`

## 🏗️ Project Structure

```
backend/
├── models/                 # MongoDB schemas and models
│   ├── User.js            # User model (clients, lawyers, admin)
│   ├── LawyerProfile.js   # Lawyer profile and specialization
│   ├── Case.js            # Case management
│   ├── Message.js         # Chat messages
│   ├── Review.js          # Client reviews
│   ├── Notification.js    # System notifications
│   ├── Advertisement.js   # Lawyer advertisements
│   ├── Hearing.js         # Court hearings
│   ├── City.js            # Cities
│   └── Court.js           # Courts
├── routes/                 # API route handlers
│   ├── auth.js            # Authentication routes
│   ├── lawyers.js         # Lawyer management
│   ├── cases.js           # Case management
│   ├── chat.js            # Messaging routes
│   ├── reviews.js         # Review system
│   ├── notifications.js   # Notification routes
│   ├── admin.js           # Admin panel
│   ├── ads.js             # Advertisement system
│   ├── schedule.js        # Scheduling system
│   ├── cities.js          # City management
│   └── courts.js          # Court management
├── middleware/             # Custom middleware
│   ├── auth.js            # Authentication middleware
│   ├── validation.js      # Request validation
│   ├── upload.js          # File upload handling
│   └── errorHandler.js    # Error handling
├── services/               # Business logic services
│   ├── emailService.js    # Email notifications
│   ├── smsService.js      # SMS notifications
│   ├── paymentService.js  # Payment processing
│   ├── notificationService.js # Notification management
│   └── adService.js       # Advertisement management
├── socketHandlers/         # Socket.IO handlers
│   └── chatHandler.js     # Real-time chat
├── templates/              # Email templates
│   └── emailTemplates.js  # HTML email templates
├── uploads/                # File upload directories
│   ├── profiles/          # Profile images
│   ├── documents/         # Case documents
│   ├── evidence/          # Evidence files
│   ├── ads/               # Advertisement images
│   └── temp/              # Temporary files
├── seeders/                # Database seeding
│   └── seedDatabase.js    # Sample data generation
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
└── env.example            # Environment variables template
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Password reset
- `POST /api/auth/verify-email` - Email verification

### Lawyers
- `GET /api/lawyers` - Get all lawyers with filters
- `GET /api/lawyers/:id` - Get lawyer details
- `POST /api/lawyers/profile` - Create lawyer profile
- `PUT /api/lawyers/profile` - Update lawyer profile
- `GET /api/lawyers/:id/reviews` - Get lawyer reviews
- `POST /api/lawyers/:id/reviews` - Add lawyer review

### Cases
- `GET /api/cases` - Get user cases
- `POST /api/cases` - Create new case
- `GET /api/cases/:id` - Get case details
- `PUT /api/cases/:id` - Update case
- `DELETE /api/cases/:id` - Delete case
- `POST /api/cases/:id/assign` - Assign lawyer to case

### Chat
- `GET /api/chat/messages/:caseId` - Get case messages
- `POST /api/chat/messages` - Send message
- `PUT /api/chat/messages/:id/read` - Mark message as read
- `GET /api/chat/conversations` - Get user conversations

### Admin
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/users` - Manage users
- `GET /api/admin/cases` - Manage cases
- `PUT /api/admin/lawyers/:id/approve` - Approve lawyer
- `GET /api/admin/reports` - Platform reports

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `DELETE /api/notifications/:id` - Delete notification

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt password encryption
- **Rate Limiting**: API rate limiting to prevent abuse
- **Input Validation**: Comprehensive request validation
- **XSS Protection**: Cross-site scripting prevention
- **CORS Configuration**: Cross-origin resource sharing
- **Helmet Security**: Security headers middleware
- **MongoDB Sanitization**: NoSQL injection prevention

## 📱 Real-time Features

- **Socket.IO Integration**: Real-time chat and notifications
- **Live Chat**: Instant messaging between clients and lawyers
- **Typing Indicators**: Real-time typing status
- **Message Status**: Read receipts and delivery status
- **Online Status**: User online/offline indicators

## 💳 Payment Integration

- **Stripe Integration**: Secure payment processing
- **Multiple Payment Methods**: Credit cards, digital wallets
- **Subscription Support**: Recurring payments
- **Webhook Handling**: Payment event processing
- **Invoice Generation**: Automatic invoice creation

## 📧 Communication

- **Email Notifications**: Transactional emails
- **SMS Notifications**: Twilio SMS integration
- **Push Notifications**: Real-time push notifications
- **Template System**: HTML email templates
- **Scheduling**: Automated notification scheduling

## 🗄️ Database Models

### User Model
- Authentication information
- Role-based access (client, lawyer, admin)
- Profile data and preferences
- Account status and verification

### LawyerProfile Model
- Professional information
- Specializations and experience
- Fee structure and availability
- Ratings and reviews
- License and certification

### Case Model
- Case details and status
- Client and lawyer assignment
- Documents and evidence
- Timeline and milestones
- Payment information

### Message Model
- Chat messages and attachments
- Message status and metadata
- Reply and reaction support
- File sharing capabilities

## 🚀 Deployment

### Environment Variables
Ensure all required environment variables are set in production:

```bash
# Required for production
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
JWT_ACCESS_SECRET=your_production_jwt_secret
JWT_REFRESH_SECRET=your_production_refresh_secret
```

### Production Considerations
- Use a production MongoDB instance
- Set up proper SSL/TLS certificates
- Configure reverse proxy (nginx)
- Set up monitoring and logging
- Use PM2 or similar process manager
- Configure backup strategies

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run tests in watch mode
npm run test:watch
```

## 📝 API Documentation

The API follows RESTful conventions and returns JSON responses. All endpoints include:

- **Success Response**: `{ success: true, data: {...} }`
- **Error Response**: `{ success: false, message: "Error description" }`
- **Pagination**: `{ data: [...], pagination: { page, limit, total } }`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔄 Version History

- **v1.0.0**: Initial release with core features
- Complete authentication system
- Case management
- Real-time messaging
- Payment integration
- Admin dashboard
- Comprehensive API endpoints
