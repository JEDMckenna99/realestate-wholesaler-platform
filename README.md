# REI Central - Real Estate Investments Central

A comprehensive full-stack web application for real estate wholesaling and investment. This platform connects wholesalers, investors, and administrators in a streamlined property listing and approval workflow with robust user management and analytics.

## 🏗️ **Platform Overview**

REI Central is a production-ready real estate platform that enables:
- **Wholesalers** to list and manage investment properties
- **Investors** to discover and express interest in opportunities  
- **Admins** to oversee platform operations and approve listings
- **Full workflow** from property creation → admin approval → investor interest → deal tracking

## 🎯 **User Roles & Complete Feature Access**

### 🔧 **Admin Dashboard & Actions**

**Dashboard Features:**
- **Platform Analytics**: Total users, listings, interests, and deals
- **User Management**: View all registered users by role and registration date
- **Listing Approval**: Review and approve/reject pending property listings
- **System Oversight**: Monitor platform activity and user engagement

**Admin Actions:**
- ✅ **Approve/Reject Listings**: Full approval workflow with notifications
- ✅ **View All Users**: Complete user directory with role-based filtering
- ✅ **Platform Statistics**: Comprehensive analytics dashboard
- ✅ **Content Management**: Edit/delete any listings or content
- ✅ **User Role Management**: Assign and modify user permissions
- ✅ **System Monitoring**: Track MAU, active subscribers, and platform health

**Admin Access:**
- Full dashboard with pending listings queue
- User management interface
- Platform-wide analytics and reporting
- All CRUD operations on any content

---

### 🏠 **Wholesaler Dashboard & Actions**

**Dashboard Features:**
- **Listing Management**: Create, edit, delete, and track your property listings
- **Performance Analytics**: View stats on approved, pending, and rejected listings
- **Investor Interest Tracking**: See who's interested in your properties
- **Revenue Tracking**: Monitor deals and financial performance

**Wholesaler Actions:**
- ✅ **Create Listings**: Full property listing form with image uploads
- ✅ **Edit Listings**: Modify property details, pricing, and descriptions
- ✅ **Delete Listings**: Remove listings with confirmation dialog
- ✅ **Upload Images**: Multiple property photos with preview
- ✅ **Track Status**: Monitor pending/approved/rejected status
- ✅ **View Interests**: See investor contact info and messages
- ✅ **Mark Contacted**: Track communication with interested investors
- ✅ **Deal Management**: Create and track property deals

**Wholesaler Access:**
- Dedicated dashboard with listing management
- Property creation and editing interface
- Investor interest notifications and contact management
- Financial tracking and deal history

---

### 💰 **Investor Dashboard & Actions**

**Dashboard Features:**
- **Property Interests**: Track properties you've shown interest in
- **Contact Status**: See which wholesalers have contacted you
- **Deal History**: View your active and completed investment deals
- **Investment Analytics**: Monitor your investment performance

**Investor Actions:**
- ✅ **Browse Properties**: Search and filter approved listings
- ✅ **Express Interest**: Contact wholesalers with interest forms
- ✅ **View Property Details**: Detailed property information and images
- ✅ **Track Interests**: Monitor status of properties you're interested in
- ✅ **Manage Profile**: Update contact preferences and investment criteria
- ✅ **Deal Participation**: Engage in property deals and transactions

**Investor Access:**
- Clean dashboard focused on property discovery
- Interest tracking and contact management
- Investment history and performance metrics
- Property search with advanced filtering

---

### 👤 **Unregistered Users (Public Access)**

**Public Features:**
- **Property Browsing**: View-only access to approved listings
- **Property Details**: Basic property information and images
- **Registration Prompts**: Encouraged to create accounts for full access

**Limitations:**
- ❌ Cannot contact wholesalers or express interest
- ❌ Cannot create listings or access dashboards
- ❌ No access to user profiles or deal tracking
- ❌ Limited to basic property viewing only

---

## 🛠️ **Technology Stack**

### **Frontend (React/TypeScript)**
- **Framework**: React 18.2.0 with TypeScript 4.9.5
- **Routing**: React Router DOM 6.30.1
- **Styling**: Tailwind CSS 3.4.17 with custom REI theme
- **UI Components**: Headless UI 1.7.17 + Heroicons 2.2.0
- **Forms**: React Hook Form 7.62.0 with validation
- **HTTP Client**: Axios 1.5.0 for API communication
- **Notifications**: React Hot Toast 2.5.2
- **Build Tool**: React Scripts 5.0.1

### **Backend (Django/Python)**
- **Framework**: Django 4.2.7 with Django REST Framework 3.14.0
- **Authentication**: JWT tokens via djangorestframework-simplejwt 5.3.0
- **Database**: PostgreSQL with psycopg2-binary 2.9.7
- **Image Processing**: Pillow 10.0.1 for property photos
- **Email Service**: SendGrid 6.10.0 for notifications
- **Configuration**: python-decouple 3.8 for environment management
- **CORS**: django-cors-headers 4.3.1 for frontend integration

### **Deployment & Infrastructure**
- **Hosting**: Heroku with Gunicorn 21.2.0
- **Static Files**: WhiteNoise 6.6.0 for efficient static serving
- **Database**: Heroku PostgreSQL addon
- **Build Process**: Multi-buildpack (Node.js + Python)
- **Environment**: Production-ready with environment variable configuration

---

## 📁 **Project Architecture**

```
realestate_wholesaler/
├── backend/                          # Django REST API
│   ├── core/                        # Main project configuration
│   │   ├── settings.py              # Django settings with environment configs
│   │   ├── urls.py                  # URL routing and static file serving
│   │   └── wsgi.py                  # WSGI application for deployment
│   ├── users/                       # User management & authentication
│   │   ├── models.py                # Custom User model with roles
│   │   ├── views.py                 # Auth endpoints (login, register, profile)
│   │   └── management/commands/     # Custom management commands
│   ├── listings/                    # Property listings & interests
│   │   ├── models.py                # Listing, Interest, Deal models
│   │   ├── views.py                 # CRUD operations & approval workflow
│   │   ├── serializers.py           # API serialization logic
│   │   └── urls.py                  # Listing-related URL patterns
│   ├── notifications/               # Email notification system
│   │   ├── models.py                # Notification tracking
│   │   ├── utils.py                 # SendGrid email utilities
│   │   └── views.py                 # Notification management
│   ├── staticfiles/                 # Collected static files for production
│   ├── media/                       # User-uploaded images
│   └── templates/                   # HTML templates (React SPA entry)
├── frontend/                        # React TypeScript SPA
│   ├── src/
│   │   ├── components/              # Reusable UI components
│   │   │   ├── auth/                # Authentication components
│   │   │   ├── common/              # Shared UI elements (Button, Input, etc.)
│   │   │   ├── layout/              # Layout components (Navbar, Footer)
│   │   │   └── listings/            # Listing-specific components
│   │   ├── pages/                   # Page-level components
│   │   │   ├── dashboards/          # Role-specific dashboard pages
│   │   │   ├── auth/                # Login/register pages
│   │   │   └── *.tsx                # Individual page components
│   │   ├── contexts/                # React contexts (AuthContext)
│   │   ├── services/                # API service layer
│   │   ├── types/                   # TypeScript type definitions
│   │   ├── utils/                   # Utility functions and constants
│   │   └── styles/                  # Global styles and Tailwind config
│   ├── public/                      # Static assets and icons
│   └── build/                       # Production build output
├── Procfile                         # Heroku deployment configuration
├── package.json                     # Root-level build scripts
├── requirements.txt                 # Python dependencies
└── README.md                        # This file
```

---

## 🚀 **Quick Start Guide**

### **Prerequisites**
- **Python 3.11+** (backend)
- **Node.js 18+** (frontend)
- **PostgreSQL** (production) or SQLite (development)
- **Git** for version control

### **1. Clone & Setup Environment**

```bash
# Clone the repository
git clone <your-repo-url>
cd realestate_wholesaler

# Create Python virtual environment
cd backend
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
```

### **2. Configure Environment Variables**

Create `backend/.env` file:
```env
# Django Configuration
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database Configuration
# For development (SQLite):
DATABASE_URL=sqlite:///db.sqlite3
# For production (PostgreSQL):
# DATABASE_URL=postgresql://username:password@localhost:5432/realestate_db

# Email Configuration (SendGrid)
SENDGRID_API_KEY=your-sendgrid-api-key
EMAIL_FROM=noreply@yourapp.com

# Production Settings (Heroku)
# ALLOWED_HOSTS=yourapp.herokuapp.com
```

### **3. Setup Database**

```bash
# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create test users (admin, wholesaler, investor)
python manage.py create_test_users

# Create superuser (optional)
python manage.py createsuperuser
```

### **4. Setup Frontend**

```bash
# Navigate to frontend directory
cd ../frontend

# Install Node.js dependencies
npm install

# Start development server (optional)
npm start
```

### **5. Start Development**

```bash
# Start Django backend (in backend/ directory)
python manage.py runserver

# In another terminal, start React frontend (in frontend/ directory)
npm start
```

### **6. Access the Application**

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api/
- **Django Admin**: http://localhost:8000/admin/

### **Test Credentials**
- **Admin**: `admin` / `admin123`
- **Wholesaler**: `wholesaler` / `wholesaler123`
- **Investor**: `investor` / `investor123`

---

## 🌐 **API Documentation**

### **Authentication Endpoints**
```
POST /api/auth/register/          # User registration
POST /api/auth/login/             # User login (JWT token)
POST /api/auth/logout/            # User logout
GET  /api/auth/profile/           # Get user profile
PATCH /api/auth/profile/          # Update user profile
POST /api/auth/token/refresh/     # Refresh JWT token
```

### **Listings Endpoints**
```
GET    /api/listings/                    # List approved listings (public)
POST   /api/listings/create/             # Create listing (wholesaler)
GET    /api/listings/{id}/               # Get listing details
PATCH  /api/listings/{id}/update/        # Update listing (owner/admin)
DELETE /api/listings/{id}/delete/        # Delete listing (owner/admin)
GET    /api/listings/my-listings/        # Get user's listings (wholesaler)
GET    /api/listings/pending/            # Get pending listings (admin)
POST   /api/listings/{id}/approve/       # Approve/reject listing (admin)
POST   /api/listings/images/upload/      # Upload listing images
```

### **Interest & Deal Endpoints**
```
POST /api/listings/interest/             # Express interest (investor)
GET  /api/listings/interests/            # Get user's interests
POST /api/listings/interests/{id}/contacted/  # Mark interest contacted
GET  /api/listings/deals/                # Get user's deals
POST /api/listings/deals/create/         # Create new deal
GET  /api/listings/dashboard/stats/      # Get dashboard statistics
```

### **Search & Filtering**
```
GET /api/listings/?keyword=...&min_price=...&max_price=...&property_type=...
GET /api/listings/search-filters/        # Get available filter options
```

---

## 🚀 **Production Deployment (Heroku)**

### **1. Heroku Setup**
```bash
# Install Heroku CLI and login
heroku login

# Create Heroku app
heroku create your-app-name

# Add buildpacks
heroku buildpacks:add heroku/nodejs
heroku buildpacks:add heroku/python

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev
```

### **2. Environment Configuration**
```bash
# Set production environment variables
heroku config:set SECRET_KEY=your-production-secret-key
heroku config:set DEBUG=False
heroku config:set SENDGRID_API_KEY=your-sendgrid-key
heroku config:set EMAIL_FROM=noreply@yourapp.com
```

### **3. Deploy Application**
```bash
# Deploy to Heroku
git add .
git commit -m "Production deployment"
git push heroku master

# Run database migrations
heroku run python backend/manage.py migrate
heroku run python backend/manage.py create_test_users
```

### **Production Checklist**
- ✅ Set `DEBUG=False` in production
- ✅ Configure proper `ALLOWED_HOSTS`
- ✅ Set up SSL certificate (Heroku provides)
- ✅ Configure SendGrid for email notifications
- ✅ Set up monitoring and error tracking
- ✅ Configure backup strategy for database
- ✅ Set up CI/CD pipeline (optional)

---

## 🧪 **Testing**

### **Backend Testing**
```bash
cd backend
python manage.py test
```

### **Frontend Testing**
```bash
cd frontend
npm test
```

### **Manual Testing Workflow**
1. **User Registration**: Test all three user types
2. **Listing Creation**: Wholesaler creates property listing
3. **Admin Approval**: Admin approves/rejects listing
4. **Investor Interest**: Investor expresses interest
5. **Communication**: Wholesaler marks interest as contacted
6. **Deal Tracking**: Create and manage property deals

---

## 🔒 **Security Features**

- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: Strict permissions by user type
- **CORS Protection**: Configured cross-origin resource sharing
- **Input Validation**: Server-side validation on all endpoints
- **SQL Injection Protection**: Django ORM prevents SQL injection
- **XSS Protection**: React's built-in XSS protection
- **CSRF Protection**: Django's CSRF middleware
- **Secure File Uploads**: Image validation and processing

---

## 📈 **Performance Optimizations**

- **Database Optimization**: Efficient queries with select_related/prefetch_related
- **Static File Serving**: WhiteNoise for efficient static file delivery
- **Image Optimization**: Pillow for image processing and compression
- **Frontend Bundling**: React Scripts for optimized production builds
- **Lazy Loading**: Component-based code splitting
- **Caching**: Browser caching for static assets

---

## 🛠️ **Development Workflow**

### **Adding New Features**
1. **Backend**: Create models, serializers, views, and URLs
2. **Frontend**: Add TypeScript types, API services, and components
3. **Testing**: Write tests for both backend and frontend
4. **Documentation**: Update README and API documentation

### **Code Quality**
- **TypeScript**: Strict type checking on frontend
- **ESLint**: Code linting and formatting
- **Django Best Practices**: Following Django conventions
- **Git Workflow**: Feature branches and pull requests

---

## 🤝 **Contributing**

1. **Fork** the repository
2. **Create** feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** changes (`git commit -m 'Add AmazingFeature'`)
4. **Push** to branch (`git push origin feature/AmazingFeature`)
5. **Open** Pull Request

---

## 📞 **Support & Documentation**

### **Getting Help**
- **Issues**: Check GitHub Issues for known problems
- **Documentation**: Refer to inline code comments
- **API Testing**: Use Django REST Framework browsable API
- **Debugging**: Check browser console and Django logs

### **Common Issues**
- **CORS Errors**: Ensure frontend and backend are running on correct ports
- **Authentication Issues**: Verify JWT tokens and user permissions
- **Database Issues**: Run migrations and check database connectivity
- **Build Errors**: Clear node_modules and reinstall dependencies

---

## 🔮 **Future Enhancements**

### **Planned Features**
- [ ] **Map Integration**: Property location visualization
- [ ] **Advanced Analytics**: Detailed reporting and insights
- [ ] **Mobile App**: React Native mobile application
- [ ] **Payment Integration**: Stripe for transaction processing
- [ ] **Document Management**: File upload and management system
- [ ] **Real-time Chat**: WebSocket-based communication
- [ ] **Property Comparison**: Side-by-side property analysis
- [ ] **Market Analysis**: Automated property valuation
- [ ] **Notification Center**: In-app notification system
- [ ] **API Rate Limiting**: Enhanced security measures

### **Technical Improvements**
- [ ] **GraphQL API**: More efficient data fetching
- [ ] **Redis Caching**: Improved performance
- [ ] **Elasticsearch**: Advanced search capabilities
- [ ] **Docker**: Containerized deployment
- [ ] **Microservices**: Service-oriented architecture
- [ ] **CDN Integration**: Global content delivery

---

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🏆 **Project Status: Production Ready**

✅ **Fully Functional**: All core features implemented and tested  
✅ **Role-Based Access**: Complete user management system  
✅ **Secure**: JWT authentication and proper permissions  
✅ **Scalable**: Clean architecture ready for growth  
✅ **Production Deployed**: Live on Heroku with PostgreSQL  

**Built with ❤️ for real estate professionals**

---

*Last Updated: January 2025*