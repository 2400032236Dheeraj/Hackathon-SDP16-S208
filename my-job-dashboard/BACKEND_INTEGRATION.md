# 🔗 Frontend-Backend Integration Guide

## Quick Start

### Step 1: Start Backend Server

```bash
cd server
npm install
npm run dev
```

Output should show:
```
✅ MongoDB connected
🚀 Server running on http://localhost:5000
```

### Step 2: Frontend Already Configured

Your frontend is ready! It will connect to:
```
API_BASE_URL = http://localhost:5000/api
```

### Step 3: Test Integration

1. Open http://localhost:5174
2. Go to **Login/Register**
3. Create new account
4. Try features - they now connect to backend!

---

## 🔄 How It Works

### Data Flow

```
React Component
    ↓
API Service (src/services/api.js)
    ↓
HTTP Request
    ↓
Express Backend (server/server.js)
    ↓
MongoDB Database
    ↓
Response back to Component
```

### Example: Adding a Service

**Frontend:**
```javascript
import api from '@/services/api.js';

// Call API
const response = await api.addService(
  'Web Development',
  4000,
  'Full-stack solutions'
);
```

**Backend:**
```javascript
// Express route
app.post('/api/professional/services', authenticate, (req, res) => {
  // Save to MongoDB
  // Return response
});
```

**Database:**
```javascript
// Stored in MongoDB
{
  userId: "...",
  name: "Web Development",
  rate: 4000,
  description: "Full-stack solutions",
  status: "active"
}
```

---

## 📡 Available API Calls

### Authentication

```javascript
import api from '@/services/api.js';

// Register
await api.register('John', 'john@example.com', 'password', 'professional');

// Login
const { token, user } = await api.login('john@example.com', 'password');

// Get current user
const user = await api.getCurrentUser();

// Logout
api.logout();
```

### Professional Dashboard

```javascript
// Add service
await api.addService('Web Dev', 4000, 'Description');

// Get services
const services = await api.getServices();

// Update service
await api.updateService(serviceId, { name: 'New Name' });

// Delete service
await api.deleteService(serviceId);

// Get stats
const stats = await api.getProfessionalStats();
```

### Admin Dashboard

```javascript
// Get all users
const users = await api.getAllUsers();

// Ban user
await api.banUser(userId);

// Delete user
await api.deleteUser(userId);

// Get stats
const stats = await api.getAdminStats();
```

### Support Dashboard

```javascript
// Get all tickets
const tickets = await api.getAllTickets();

// Create ticket
await api.addTicket('Title', 'Description', 'high');

// Add message
await api.addMessage(ticketId, 'Message text');

// Resolve ticket
await api.resolveTicket(ticketId);

// Get stats
const stats = await api.getSupportStats();
```

### Hire System

```javascript
// Create hire request
await api.createHireRequest(
  professionalId,
  serviceId,
  40,
  'hours',
  '2025-12-01',
  'Description',
  160000
);

// Get my hires
const hires = await api.getMyHireRequests();

// Get received hires (professional)
const received = await api.getReceivedHires();

// Accept hire
await api.acceptHire(hireId);

// Cancel hire
await api.cancelHire(hireId);
```

---

## 🔑 Using Authentication Token

After login, token is automatically saved:

```javascript
// Automatically included in all requests
// In src/services/api.js:
getHeaders() {
  return {
    'Authorization': `Bearer ${this.token}`
  }
}
```

**To use token in other services:**

```javascript
import api from '@/services/api.js';

// Token is automatically available
const token = api.token; // Get token if needed

// Or from localStorage
const token = localStorage.getItem('authToken');
```

---

## 🚨 Error Handling

All API calls should handle errors:

```javascript
try {
  const result = await api.addService(name, rate, description);
  console.log('Success:', result);
} catch (error) {
  console.error('Error:', error.message);
  // Show error to user
}
```

---

## 🔄 Integrating with Components

### Example: Update ProfessionalDashboard.jsx

**Before (Using localStorage):**
```javascript
const [services, setServices] = useState([...mockData...]);

const addService = () => {
  // Save to localStorage
  localStorage.setItem('services', JSON.stringify(...));
};
```

**After (Using API):**
```javascript
import api from '@/services/api.js';

const [services, setServices] = useState([]);

useEffect(() => {
  // Load from backend
  loadServices();
}, []);

const loadServices = async () => {
  try {
    const data = await api.getServices();
    setServices(data);
  } catch (err) {
    console.error('Failed to load services:', err);
  }
};

const addService = async () => {
  try {
    const result = await api.addService(
      newService.name,
      newService.rate,
      newService.description
    );
    setServices([...services, result.service]);
  } catch (err) {
    console.error('Error adding service:', err);
  }
};
```

---

## ⚙️ Configuration

### Frontend Environment

Create `.env` in project root:

```
VITE_API_URL=http://localhost:5000/api
```

Access in code:
```javascript
const API_URL = import.meta.env.VITE_API_URL;
```

### Backend Environment

Create `.env` in `server/` folder:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/job-dashboard
JWT_SECRET=your_secret_key
```

---

## 🐛 Troubleshooting

### Frontend Can't Connect to Backend

**Check:**
- ✅ Backend is running on port 5000
- ✅ `VITE_API_URL` is correct
- ✅ CORS is enabled (it is by default)
- ✅ Check browser console for errors

**Fix:**
```javascript
// In browser console
fetch('http://localhost:5000/api/health')
  .then(r => r.json())
  .then(console.log);
```

### Authentication Token Issues

**Check:**
- ✅ Token is in localStorage
- ✅ Token is included in request headers
- ✅ Token is not expired

**Debug:**
```javascript
console.log('Token:', localStorage.getItem('authToken'));
```

### MongoDB Connection Failed

**Check:**
- ✅ MongoDB is running
- ✅ Connection string is correct
- ✅ Credentials are valid

**Fix:**
```bash
# Restart MongoDB
# Windows: net start MongoDB
# Mac: brew services restart mongodb-community
```

---

## 📊 Full Integration Checklist

- [ ] Backend running on http://localhost:5000
- [ ] Frontend running on http://localhost:5174
- [ ] MongoDB connected
- [ ] API endpoints responding
- [ ] Authentication working
- [ ] Professional services CRUD working
- [ ] Admin user management working
- [ ] Support tickets working
- [ ] Hire system working
- [ ] Data persisting in database

---

## 🚀 Next Steps

1. ✅ Start backend: `npm run dev` (in server folder)
2. ✅ Start frontend: `npm run dev` (in root)
3. ✅ Test authentication flow
4. ✅ Test data persistence
5. ✅ Verify all endpoints working
6. ✅ Deploy together

---

## 📚 Documentation

- **Backend Setup:** See BACKEND_SETUP.md
- **API Endpoints:** See BACKEND_SETUP.md → API Endpoints
- **Frontend Guide:** See USER_GUIDE.md
- **Technical Details:** See TECHNICAL_DOCUMENTATION.md

---

## ✨ Benefits of Backend Integration

✅ **Data Persistence** - Data saved in database  
✅ **User Authentication** - Secure login system  
✅ **Multi-user Support** - Different users, different data  
✅ **Scalability** - Ready for production  
✅ **Security** - JWT authentication, password hashing  
✅ **Real-time** - Instant updates across platform  
✅ **Role-based Access** - Admin, professional, support, user  
✅ **Data Validation** - Server-side validation  

---

## 🎉 You're All Set!

Frontend + Backend fully integrated! 🚀

**Start building your production-ready application!**
