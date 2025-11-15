# 🚗 Rent & Ride - Admin Panel

A comprehensive full-stack admin panel for managing Rent & Ride fleet and branch operations.

## ✨ Features

### 🔐 Authentication & Security
- JWT-based admin authentication
- Password hashing with bcrypt
- Protected routes and API endpoints
- Activity logging for all admin actions

### 🏢 Branch Management
- Create, edit, and manage branches
- Auto-generated branch codes (R01, R02, etc.)
- Branch status management (active/inactive/archived)
- Member invitation and management
- QR code support for branches

### 🚙 Fleet Management
- Complete vehicle CRUD operations
- Vehicle status tracking (active/deleted with restore)
- Maintenance and repair record tracking
- Certificate management (RC, Pollution, Insurance)
- Vehicle filtering and search

### 📊 Dashboard & Analytics
- Real-time statistics overview
- Recent activity monitoring
- Branch and vehicle counts
- Activity logs with detailed tracking

### 📁 File Management
- File upload support for certificates and QR codes
- Image and PDF file support
- Secure file storage

### 🎨 Modern UI/UX
- Material UI design system
- Responsive layout
- Dark/light theme support
- Toast notifications
- Data grids with sorting and filtering

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MySQL** database
- **JWT** for authentication
- **Multer** for file uploads
- **bcrypt** for password hashing

### Frontend
- **React 18** with Vite
- **Material UI** for components
- **React Router** for navigation
- **Axios** for API calls
- **Context API** for state management

### DevOps
- **Docker** & Docker Compose
- **Nginx** for production
- Environment-based configuration

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

1. **Clone and navigate to the project:**
```bash
cd rent-and-ride-admin-starter
```

2. **Start with Docker Compose:**
```bash
docker-compose up -d
```

3. **Access the application:**
- Frontend: http://localhost (port 80)
- Backend API: http://localhost:5000
- MySQL: localhost:3306

4. **Login credentials:**
- Email: `admin@example.com`
- Password: `password`

### Option 2: Local Development

#### Prerequisites
- Node.js 18+
- MySQL 8.0+
- npm or yarn

#### 1. Database Setup
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE rent_and_ride_admin;
USE rent_and_ride_admin;

# Run schema
SOURCE backend/migrations/schema.sql;

# Run seed data (optional)
SOURCE backend/migrations/seed.sql;
```

#### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your database credentials
# DB_HOST=localhost
# DB_USER=root
# DB_PASS=yourpassword
# DB_NAME=rent_and_ride_admin
# JWT_SECRET=your-super-secret-jwt-key

# Create uploads directory
mkdir uploads

# Start development server
npm run dev
```

#### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

#### 4. Access Application
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## 📁 Project Structure

```
rent-and-ride-admin-starter/
├── backend/
│   ├── middleware/          # Auth & logging middleware
│   ├── routes/             # API routes
│   ├── migrations/         # Database schema & seeds
│   ├── uploads/           # File upload directory
│   ├── server.js          # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── context/       # React context
│   │   └── App.jsx
│   ├── public/
│   └── package.json
├── docker-compose.yml     # Docker setup
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /admin/login` - Admin login

### Branches
- `GET /admin/branches` - List all branches
- `GET /admin/branches/:id` - Get branch details
- `POST /admin/branches` - Create branch
- `PUT /admin/branches/:id` - Update branch
- `PATCH /admin/branches/:id/status` - Update branch status
- `POST /admin/branches/:id/invite` - Invite member
- `DELETE /admin/branches/:id/members/:memberId` - Remove member

### Vehicles
- `GET /admin/vehicles` - List vehicles (with filters)
- `GET /admin/vehicles/:id` - Get vehicle details
- `POST /admin/vehicles` - Create vehicle
- `PUT /admin/vehicles/:id` - Update vehicle
- `POST /admin/vehicles/:id/delete` - Soft delete vehicle
- `POST /admin/vehicles/:id/restore` - Restore vehicle
- `POST /admin/vehicles/:id/maintenance` - Add maintenance record
- `POST /admin/vehicles/:id/repairs` - Add repair record

### File Upload
- `POST /upload/single` - Upload single file
- `POST /upload/multiple` - Upload multiple files

### Activity Logs
- `GET /admin/logs` - Get activity logs (with pagination & filters)

## 🗄️ Database Schema

### Core Tables
- `users` - Admin users
- `branches` - Branch information
- `branch_members` - Branch member invitations
- `vehicles` - Vehicle fleet data
- `bookings` - Vehicle bookings
- `maintenances` - Maintenance records
- `repairs` - Repair records
- `activity_logs` - System activity tracking

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Protected API routes
- File upload validation
- SQL injection prevention
- CORS configuration
- Activity logging

## 🚀 Production Deployment

### Environment Variables
```bash
# Backend (.env)
DB_HOST=your-db-host
DB_USER=your-db-user
DB_PASS=your-db-password
DB_NAME=rent_and_ride_admin
JWT_SECRET=your-production-jwt-secret
PORT=5000
NODE_ENV=production
UPLOAD_PATH=./uploads

# Frontend
VITE_API_URL=https://your-api-domain.com
```

### Docker Production
```bash
# Build and deploy
docker-compose -f docker-compose.prod.yml up -d

# Or build individual services
docker build -t rent-ride-backend ./backend
docker build -t rent-ride-frontend ./frontend
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📝 Default Credentials

After running the seed data:
- **Email:** admin@example.com
- **Password:** password

⚠️ **Important:** Change default credentials in production!

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the existing issues
2. Create a new issue with detailed description
3. Include error logs and environment details

## 🔄 Changelog

### v1.0.0
- Initial release with full admin panel functionality
- Branch and vehicle management
- Authentication and security
- File upload support
- Activity logging
- Docker support

---

**Built with ❤️ for efficient fleet management**