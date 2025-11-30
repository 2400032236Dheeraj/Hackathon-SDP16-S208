# 🔧 Technical Documentation

## Architecture Overview

```
Dashboard System
├── Professional Dashboard (Freelancer Services)
├── Admin Dashboard (Platform Management)
├── Support Dashboard (Customer Support)
├── Hire Modal (Hiring Interface)
└── Role Selector (Navigation)
```

---

## Component Structure

### 1. Professional Dashboard (`ProfessionalDashboard.jsx`)

**State Management:**
```javascript
- services: Array<Service>
- stats: Object<Earnings, ActiveServices, CompletedJobs, Rating>
- showAddModal: Boolean
- newService: Object<name, rate, description>
- errors: Object<field: error_message>
- isSubmitting: Boolean
- successMessage: String
```

**Key Functions:**
```javascript
- loadServicesFromStorage(): Load persisted services
- validateForm(): Validate service form
- addService(e): Add new service
- deleteService(id): Remove service
- toggleServiceStatus(id): Toggle active/inactive
- handleInputChange(e): Update form fields
```

**LocalStorage Keys:**
```
localStorage.professionalServices = JSON.stringify(services)
```

**Error Handling:**
- ✅ Try-catch on localStorage operations
- ✅ Form validation with error messages
- ✅ Success confirmation feedback
- ✅ User-friendly error alerts

---

### 2. Admin Dashboard (`AdminDashboard.jsx`)

**State Management:**
```javascript
- stats: Array<stat object>
- recentActivities: Array<activity>
- users: Array<User>
- activeTab: String ("overview" | "users")
- isLoading: Boolean
```

**User Object Structure:**
```javascript
{
  id: Number,
  name: String,
  email: String,
  role: String ("user", "professional", "admin", "support"),
  status: String ("active", "banned")
}
```

**Key Functions:**
```javascript
- loadAdminData(): Fetch admin data
- handleBanUser(userId): Toggle ban status
- handleDeleteUser(userId): Remove user
- handleActionClick(action): Handle admin actions
```

**Features:**
- ✅ Tab-based navigation
- ✅ User management table
- ✅ Statistics dashboard
- ✅ Recent activities log
- ✅ Admin action buttons

---

### 3. Support Dashboard (`SupportDashboard.jsx`)

**State Management:**
```javascript
- tickets: Array<Ticket>
- stats: Object<openTickets, inProgress, resolvedToday, avgResponse>
- messages: Array<Message>
- selectedTicket: Ticket | null
- newMessage: String
- isLoading: Boolean
- successMessage: String
```

**Ticket Object Structure:**
```javascript
{
  id: Number,
  title: String,
  user: String,
  priority: String ("high", "medium", "low"),
  status: String ("open", "in-progress", "resolved"),
  createdAt: ISO8601DateTime
}
```

**Message Object Structure:**
```javascript
{
  id: Number,
  from: String,
  text: String,
  time: String,
  isUser: Boolean
}
```

**Key Functions:**
```javascript
- loadSupportData(): Load support data
- handleResolveTicket(ticketId): Mark as resolved
- handleSendMessage(e): Send response
- handleActionClick(action): Quick actions
```

**Features:**
- ✅ Ticket selection system
- ✅ Message thread viewer
- ✅ Real-time message updates
- ✅ Ticket resolution
- ✅ Quick action buttons

---

### 4. Hire Modal (`HireModal.jsx`)

**State Management:**
```javascript
- hireDetails: Object<duration, durationType, startDate, description>
- errors: Object<field: error_message>
- isSubmitting: Boolean
- successMessage: String
```

**Hire Record Structure:**
```javascript
{
  id: Timestamp,
  jobSeekerId: Number,
  name: String,
  profilePic: String,
  details: Object<duration, durationType, startDate, description>,
  estimatedCost: Number,
  createdAt: ISO8601DateTime
}
```

**Key Functions:**
```javascript
- validateForm(): Validate all fields
- calculateEstimatedCost(): Calculate hourly cost
- handleInputChange(e): Update form fields
- handleSubmit(e): Submit hire request
- handleClose(): Close modal and reset
```

**Validation Rules:**
- ✅ Duration: Must be > 0
- ✅ Start Date: Must be future date
- ✅ Description: Must not be empty
- ✅ Cost: Calculated automatically

**Cost Calculation:**
```javascript
Base = Rate × Hours
Hours = {
  'hours': duration,
  'days': duration × 8,
  'weeks': duration × 40,
  'months': duration × 160
}
Result = Base with toFixed(2)
```

---

## Data Flow

### Add Service (Professional Dashboard)
```
User Input → Form Validation
    ↓
Validation Pass? → YES
    ↓
Create Service Object
    ↓
Update State + LocalStorage
    ↓
Show Success Message
    ↓
Reset Form & Close Modal
```

### Ban User (Admin Dashboard)
```
Click Ban Button → Confirmation Dialog
    ↓
User Confirms → Update User Status
    ↓
Update State
    ↓
Show Updated Table
```

### Send Support Message
```
Type Message → Click Send
    ↓
Create Message Object
    ↓
Update Messages Array
    ↓
Clear Input Field
    ↓
Show Success Message
```

### Hire Professional
```
Click Hire Now → Modal Opens
    ↓
User Fills Form
    ↓
Real-time Cost Calculation
    ↓
User Submits
    ↓
Form Validation
    ↓
Create Hire Record
    ↓
Save to LocalStorage
    ↓
Update Parent State
    ↓
Show Confirmation
```

---

## Error Handling Pattern

### Standard Try-Catch Pattern:
```javascript
try {
  // Operation
} catch (err) {
  console.error('Error context:', err);
  setErrors({ submit: 'User-friendly message' });
  // or alert('User-friendly message');
}
```

### Form Validation Pattern:
```javascript
const validateForm = useCallback(() => {
  const newErrors = {};
  if (!field) newErrors.field = 'Error message';
  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
}, [dependencies]);
```

### Error Display Pattern:
```jsx
{errors.field && (
  <span style={{ color: 'var(--error-color)' }}>
    {errors.field}
  </span>
)}
```

---

## Performance Optimizations

### 1. useCallback for Functions
```javascript
const handleAction = useCallback((param) => {
  // Action logic
}, [dependencies]); // Memoized function
```

### 2. useMemo for Calculations
```javascript
const estimatedCost = useMemo(() => {
  // Expensive calculation
  return result;
}, [dependencies]); // Memoized value
```

### 3. useEffect for Side Effects
```javascript
useEffect(() => {
  // Side effect logic
}, [dependencies]); // Runs when dependencies change
```

---

## CSS Architecture

### Root Variables (`index.css`):
```css
Colors:
- --primary-color: #5B63FF
- --secondary-color: #FF6B6B
- --accent-color: #4ECDC4
- --success-color: #2ECC71
- --warning-color: #F39C12
- --danger-color: #E74C3C
- --error-color: #E74C3C

Typography:
- --font-family: 'Segoe UI'
- --font-weight-normal: 400
- --font-weight-semibold: 600
- --font-weight-bold: 700

Spacing:
- --spacing-xs: 0.25rem
- --spacing-sm: 0.5rem
- --spacing-md: 1rem
- --spacing-lg: 1.5rem
- --spacing-xl: 2rem
- --spacing-2xl: 3rem

Shadows & Radius:
- --shadow-md: 0 4px 6px rgba(0,0,0,0.1)
- --radius-lg: 12px
```

### Responsive Design:
```css
@media (max-width: 768px) {
  /* Mobile styles */
  grid-template-columns: 1fr;
  flex-direction: column;
}
```

---

## LocalStorage Schema

### Professional Services:
```javascript
JSON.parse(localStorage.professionalServices)
= [
  {
    id: Number,
    name: String,
    rate: Number,
    description: String,
    status: String,
    createdAt: ISO8601DateTime
  }
]
```

### Hires:
```javascript
JSON.parse(localStorage.hires)
= [
  {
    id: Number,
    jobSeekerId: Number,
    name: String,
    profilePic: String,
    details: {
      duration: Number,
      durationType: String,
      startDate: String,
      description: String
    },
    estimatedCost: Number,
    createdAt: ISO8601DateTime
  }
]
```

---

## Testing Checklist

### Professional Dashboard
- [ ] Add service with valid data
- [ ] Add service with missing field
- [ ] Delete service with confirmation
- [ ] Toggle service status
- [ ] Services persist on page refresh
- [ ] Multiple services display correctly

### Admin Dashboard
- [ ] Switch between tabs
- [ ] View all users in table
- [ ] Ban/unban user
- [ ] Delete user
- [ ] Stats display correctly
- [ ] Recent activities show

### Support Dashboard
- [ ] Click ticket to view
- [ ] Send message to ticket
- [ ] Resolve ticket
- [ ] Multiple messages display
- [ ] Success messages appear
- [ ] Click quick actions

### Hire Modal
- [ ] Open modal on hire click
- [ ] Calculate cost correctly
- [ ] Show validation errors
- [ ] Submit with valid data
- [ ] Success message appears
- [ ] Data saves to localStorage

---

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

---

## Future Enhancements

1. **Backend Integration**
   - Replace localStorage with API calls
   - Implement real-time updates with WebSockets
   - Add database persistence

2. **Authentication**
   - JWT token-based auth
   - Role-based access control
   - Session management

3. **Advanced Features**
   - Real-time notifications
   - File uploads
   - Payment integration
   - Email notifications

4. **Performance**
   - Code splitting with lazy loading
   - Image optimization
   - Caching strategies

---

## Troubleshooting

### Issue: Data not persisting
**Solution**: Check browser's LocalStorage settings, ensure third-party cookies enabled

### Issue: Styles not loading
**Solution**: Import CSS files, check CSS variable fallbacks

### Issue: Form validation not working
**Solution**: Check dependency array in useCallback, verify validation logic

### Issue: Modal not closing
**Solution**: Ensure onClick handlers properly close modal, check event propagation

---

## Development Server

```bash
# Start development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm lint
```

---

## Conclusion

All components follow React best practices with:
- ✅ Modern hooks (useState, useEffect, useCallback, useMemo)
- ✅ Proper error handling
- ✅ Performance optimization
- ✅ Clean code architecture
- ✅ Professional UI/UX
- ✅ Data persistence
- ✅ Responsive design

**Production-ready code! 🚀**
