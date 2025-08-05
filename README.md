# Real Estate Wholesaler Platform

A comprehensive full-stack web application for real estate property listings targeted at wholesalers and investors. This platform enables wholesalers to list properties for approval and allows investors to discover and express interest in investment opportunities.

## 🚀 Features

### Core Functionality
- **Property Listings**: Zillow-style grid layout with advanced search and filtering
- **User Management**: Role-based access control (Admin, Wholesaler, Investor)
- **Approval Workflow**: All new listings require admin approval before going live
- **Interest System**: Investors can express interest with contact preferences
- **Email Notifications**: Automated notifications for approvals, interests, and alerts
- **Responsive Design**: Mobile-first design with modern UI/UX

### User Roles & Permissions

#### 🔧 Admin
- Approve/reject property listings
- Manage all users and content
- View platform analytics and activity
- Receive alerts for new listings and interests

#### 🏠 Wholesaler
- Create and manage property listings
- Upload property images
- Receive notifications when listings are approved
- Get alerts when investors express interest

#### 💰 Investor
- Browse and search property listings
- Express interest in properties
- Set up search alerts and preferences
- View interest history and status

## 🛠 Technology Stack

- **Frontend**: React.js 18, React Router, Tailwind CSS, Heroicons
- **Backend**: Django 4.2, Django REST Framework, JWT Authentication
- **Database**: PostgreSQL with optimized indexing
- **Email**: SendGrid integration for notifications
- **Hosting**: Heroku-ready with Gunicorn and WhiteNoise
- **Storage**: Local file storage with Pillow for image processing

## 📁 Project Structure

```
realestate_wholesaler/
├── backend/                    # Django REST API
│   ├── core/                  # Main Django project settings
│   ├── users/                 # Custom user model & authentication
│   ├── listings/              # Property listings & interests
│   ├── notifications/         # Email notification system
│   ├── media/                 # Uploaded images
│   ├── staticfiles/           # Collected static files
│   └── requirements.txt       # Python dependencies
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/            # Page components
│   │   ├── contexts/         # React contexts (Auth)
│   │   ├── services/         # API services
│   │   └── index.js          # App entry point
│   ├── public/               # Static assets
│   ├── package.json          # Node.js dependencies
│   └── tailwind.config.js    # Tailwind CSS config
├── setup.py                   # Automated setup script
├── Procfile                   # Heroku deployment config
├── runtime.txt               # Python version for Heroku
└── README.md                 # This file
```

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)

Run the automated setup script:

```bash
python setup.py
```

This script will:
- Check system requirements
- Set up Python virtual environment
- Install all dependencies
- Run database migrations
- Build frontend for production
- Create configuration files

### Option 2: Manual Setup

#### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL (optional for development)

#### Backend Setup

1. **Create virtual environment:**
   ```bash
   cd backend
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment:**
   ```bash
   cp env.example .env
   # Edit .env with your settings
   ```

4. **Set up database:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   python manage.py createsuperuser
   ```

5. **Start development server:**
   ```bash
   python manage.py runserver
   ```

#### Frontend Setup

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Start development server:**
   ```bash
   npm start
   ```

### 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api/
- **Admin Panel**: http://localhost:8000/admin/

## ⚙️ Configuration

### Environment Variables

Create `backend/.env` file:

```env
# Django Settings
SECRET_KEY=your-secret-key-here
DEBUG=True

# Database (PostgreSQL recommended for production)
DATABASE_URL=postgresql://username:password@localhost:5432/realestate_db
# OR for SQLite (development only)
# DATABASE_URL=sqlite:///db.sqlite3

# Email Settings (SendGrid)
SENDGRID_API_KEY=your-sendgrid-api-key
EMAIL_FROM=noreply@yourapp.com

# Production Settings
ALLOWED_HOSTS=localhost,127.0.0.1,yourapp.herokuapp.com
```

### SendGrid Email Setup

1. Sign up for SendGrid account
2. Create API key with "Mail Send" permissions
3. Add API key to environment variables
4. Configure sender email address

## 🚀 Deployment

### Heroku Deployment

1. **Install Heroku CLI and login:**
   ```bash
   heroku login
   ```

2. **Create Heroku application:**
   ```bash
   heroku create your-app-name
   ```

3. **Add PostgreSQL addon:**
   ```bash
   heroku addons:create heroku-postgresql:hobby-dev
   ```

4. **Set environment variables:**
   ```bash
   heroku config:set SECRET_KEY=your-secret-key
   heroku config:set SENDGRID_API_KEY=your-sendgrid-key
   heroku config:set EMAIL_FROM=noreply@yourapp.com
   ```

5. **Deploy application:**
   ```bash
   git add .
   git commit -m "Initial deployment"
   git push heroku main
   ```

6. **Run database migrations:**
   ```bash
   heroku run python backend/manage.py migrate
   heroku run python backend/manage.py createsuperuser
   ```

### Production Checklist

- [ ] Set `DEBUG=False` in production
- [ ] Configure proper `ALLOWED_HOSTS`
- [ ] Set up SSL certificate
- [ ] Configure email settings
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy
- [ ] Set up CI/CD pipeline

## 📊 API Documentation

### Authentication Endpoints
```
POST /api/auth/register/     # User registration
POST /api/auth/login/        # User login
POST /api/auth/logout/       # User logout
GET  /api/auth/profile/      # Get user profile
PATCH /api/auth/profile/     # Update user profile
```

### Listings Endpoints
```
GET    /api/listings/              # List all approved listings
POST   /api/listings/create/       # Create new listing (wholesaler)
GET    /api/listings/{id}/         # Get listing details
PATCH  /api/listings/{id}/update/  # Update listing (owner/admin)
DELETE /api/listings/{id}/delete/  # Delete listing (owner/admin)
GET    /api/listings/my-listings/  # Get user's listings
GET    /api/listings/pending/      # Get pending listings (admin)
POST   /api/listings/{id}/approve/ # Approve/reject listing (admin)
```

### Interest Endpoints
```
POST /api/listings/interest/   # Express interest in listing
GET  /api/listings/interests/  # Get user's interests
```

### Search & Filters
```
GET /api/listings/?keyword=...&min_price=...&max_price=...
GET /api/listings/search-filters/  # Get available filter options
```

## 🧪 Testing

### Run Backend Tests
```bash
cd backend
python manage.py test
```

### Run Frontend Tests
```bash
cd frontend
npm test
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues:

1. Check the [Issues](https://github.com/yourusername/realestate-wholesaler/issues) page
2. Review the setup instructions
3. Ensure all environment variables are set correctly
4. Check that all dependencies are installed

## 🔮 Future Enhancements

- [ ] Map integration for property locations
- [ ] Advanced analytics dashboard
- [ ] Mobile app development
- [ ] Payment integration for transactions
- [ ] Document management system
- [ ] Advanced search with ML recommendations
- [ ] Real-time chat system
- [ ] Property comparison tools
- [ ] Market analysis features

---

**Built with ❤️ for real estate professionals**