- Name           : PRANEETH REDDY CHITTIM REDDY
- College Name   : ANIL NEERUKONDA INSTITUTE OF TECHNOLOGY AND SCIENCES (ANITS)
- Contact Number : 7386724745
# Employee Attendance System

A comprehensive attendance tracking system with role-based access control for employees and managers. Built with React, Redux Toolkit, Node.js, Express, and MongoDB.

## Features

### Employee Features
- ✅ Register/Login
- ✅ Mark attendance (Check In / Check Out)
- ✅ View attendance history (calendar and table view)
- ✅ View monthly summary (Present/Absent/Late days)
- ✅ Dashboard with statistics
- ✅ Calendar view with color coding (Green: Present, Red: Absent, Yellow: Late, Orange: Half Day)

### Manager Features
- ✅ Login
- ✅ View all employees' attendance
- ✅ Filter by employee, date range, and status
- ✅ View team attendance summary
- ✅ Export attendance reports to CSV
- ✅ Dashboard with team statistics
- ✅ Weekly attendance trend charts
- ✅ Department-wise attendance charts
- ✅ View who's present/absent today

## Tech Stack

- **Frontend:** React 18 + Redux Toolkit + React Router
- **Backend:** Node.js + Express
- **Database:** MongoDB
- **Build Tool:** Vite

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd "Employee Attendance System1"
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Install Frontend Dependencies

```bash
cd client
npm install
cd ..
```

### 4. Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/attendance-system
JWT_SECRET=your-secret-key-change-this-in-production
CLIENT_URL=http://localhost:3000
```

**Note:** For MongoDB Atlas, use your connection string:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/attendance-system
```

### 5. Seed the Database

Run the seed script to create sample users and attendance data:

```bash
npm run seed
```

This will create:
- 1 Manager account: `manager@example.com` / `manager123`
- 5 Employee accounts: `john@example.com` / `employee123` (and others)
- Sample attendance data for the last 30 days

## How to Run

### Development Mode

1. **Start the Backend Server:**

```bash
npm run dev
```

The backend server will run on `http://localhost:5000`

2. **Start the Frontend (in a new terminal):**

```bash
cd client
npm run dev
```

The frontend will run on `http://localhost:3000`

### Production Mode

1. **Build the Frontend:**

```bash
cd client
npm run build
cd ..
```

2. **Start the Backend:**

```bash
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new employee
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Attendance (Employee)
- `POST /api/attendance/checkin` - Check in for today
- `POST /api/attendance/checkout` - Check out for today
- `GET /api/attendance/today` - Get today's attendance status
- `GET /api/attendance/my-history` - Get attendance history
- `GET /api/attendance/my-summary` - Get monthly summary

### Attendance (Manager)
- `GET /api/attendance/all` - Get all employees' attendance
- `GET /api/attendance/employee/:id` - Get specific employee's attendance
- `GET /api/attendance/summary` - Get team summary
- `GET /api/attendance/today-status` - Get today's attendance status for all
- `GET /api/attendance/export` - Export attendance to CSV

### Dashboard
- `GET /api/dashboard/employee` - Get employee dashboard stats
- `GET /api/dashboard/manager` - Get manager dashboard stats

## Database Schema

### Users Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: 'employee', 'manager'),
  employeeId: String (unique),
  department: String,
  createdAt: Date
}
```

### Attendance Collection
```javascript
{
  userId: ObjectId (ref: User),
  date: Date,
  checkInTime: Date,
  checkOutTime: Date,
  status: String (enum: 'present', 'absent', 'late', 'half-day'),
  totalHours: Number,
  createdAt: Date
}
```

## Project Structure

```
Employee Attendance System1/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/          # Page components
│   │   │   ├── employee/   # Employee pages
│   │   │   └── manager/    # Manager pages
│   │   ├── store/          # Redux store and slices
│   │   └── App.jsx         # Main app component
│   ├── package.json
│   └── vite.config.js
├── models/                 # MongoDB models
│   ├── User.js
│   └── Attendance.js
├── routes/                 # Express routes
│   ├── auth.js
│   ├── attendance.js
│   └── dashboard.js
├── middleware/             # Express middleware
│   └── auth.js
├── scripts/                # Utility scripts
│   └── seedData.js
├── server.js               # Express server entry point
├── package.json
├── .env.example
└── README.md
```

## Default Login Credentials

After running the seed script:

**Manager:**
- Email: `manager@example.com`
- Password: `manager123`

**Employees:**
- Email: `john@example.com` (or jane@example.com, bob@example.com, etc.)
- Password: `employee123`

## Features in Detail

### Employee Dashboard
- Today's attendance status
- Monthly summary (Present/Absent/Late days)
- Total hours worked this month
- Recent attendance (last 7 days)
- Quick access to mark attendance

### Attendance History
- Calendar view with color-coded dates
- Click on date to see details
- Filter by month and year
- Table view with all records
- Monthly summary statistics

### Manager Dashboard
- Total employees count
- Today's attendance statistics
- Weekly attendance trend chart
- Department-wise attendance chart
- List of absent employees today

### Reports Page
- Team summary statistics
- Today's attendance status for all employees
- Export to CSV functionality with date range and employee filters

## Screenshots

*Note: Add screenshots of your application here*

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally or your MongoDB Atlas connection string is correct
- Check that the `MONGODB_URI` in `.env` is properly configured

### Port Already in Use
- Change the `PORT` in `.env` if port 5000 is already in use
- Update the proxy URL in `client/vite.config.js` if you change the backend port

### CORS Errors
- Ensure `CLIENT_URL` in `.env` matches your frontend URL
- Check that the backend CORS middleware is properly configured

## License

ISC

## Author

CH PRANEETH

---



