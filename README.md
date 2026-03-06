# Gaurdian NestJS API

A NestJS application with authentication, email verification, and password reset functionality.

## Features

- User authentication with JWT
- Email verification
- Password reset functionality
- MongoDB integration
- Email notifications using Handlebars templates
- Winston logger with daily rotation
- Swagger API documentation
- Environment configuration
- TypeScript support

## Prerequisites

- Node.js (v14 or later)
- MongoDB
- SMTP server (for email notifications)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd dumbblefy_nestjs_repo
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory and configure the environment variables:
```env
# Application
PORT=3000
APP_URL=http://localhost:3000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/Gaurdian

# JWT
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=1d

# SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
SMTP_FROM_NAME=Gaurdian
SMTP_FROM_EMAIL=your-email@gmail.com
```

4. Create the logs directory:
```bash
mkdir logs
```

## Running the Application

1. Development mode:
```bash
npm run start:dev
```

2. Production mode:
```bash
npm run build
npm run start:prod
```

## API Documentation

Once the application is running, you can access the Swagger API documentation at:
```
http://localhost:3000/api
```

## Available Endpoints

### Authentication

- `POST /auth/signup` - Register a new user
- `POST /auth/login` - Login user
- `GET /auth/verify-email/:token` - Verify email address
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password
- `GET /auth/profile` - Get user profile (protected route)

## Project Structure

```
src/
├── v1/
│   └── app/
│       ├── auth/
│       │   ├── auth.controller.ts
│       │   ├── auth.module.ts
│       │   ├── auth.service.ts
│       │   ├── schemas/
│       │   │   └── user.schema.ts
│       │   └── strategies/
│       │       └── jwt.strategy.ts
│       └── mail/
│           ├── mail.module.ts
│           ├── mail.service.ts
│           └── templates/
│               ├── verification.hbs
│               └── password-reset.hbs
├── guards/
│   └── jwt-auth.guard.ts
├── logger/
│   ├── logger.module.ts
│   ├── winston-logger.service.ts
│   └── winston.stream.ts
├── app.module.ts
└── main.ts
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.