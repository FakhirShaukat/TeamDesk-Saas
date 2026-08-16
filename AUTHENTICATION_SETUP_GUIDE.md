# Authentication System Setup & Testing Guide

## Overview
The complete authentication system for TeamDesk has been set up with:
- Email/Password authentication (Signup, Login, Forgot Password, Reset Password)
- Google OAuth 2.0 integration
- JWT token-based session management
- API error handling and validation
- Comprehensive testing

---

## 📋 Components Created/Updated

### Frontend Components

#### 1. **API Services** (`frontend/src/services/`)
- **apiClient.js** - Axios instance with base configuration
- **authService.js** - Authentication API calls (signup, login, forgot password, etc.)

#### 2. **Authentication Context** (`frontend/src/context/`)
- **AuthContext.jsx** - Global authentication state management with useAuth hook

#### 3. **Pages Updated/Created**
- **LoginPage.jsx** - Email/password login + Google login
- **SignUpPage.jsx** - Email/password signup + Google signup
- **ForgetPasswordPage.jsx** - Password reset email request
- **ResetPasswordPage.jsx** - Password reset with token (NEW)

#### 4. **Main App Wrapper**
- **App.jsx** - Updated with:
  - GoogleOAuthProvider wrapper
  - AuthProvider wrapper
  - New route for reset password page

#### 5. **Testing**
- **frontend/src/tests/authTests.js** - Comprehensive testing guide

### Backend Components

#### 1. **Routes** (`backend/src/routes/`)
- **authRoutes.js** - Added Google login endpoint

#### 2. **Controllers** (`backend/src/controllers/`)
- **authController.js** - Added googleLogin controller

#### 3. **Services** (`backend/src/services/`)
- **authService.js** - Added googleLogin service function

#### 4. **Models** (`backend/src/models/`)
- **User.js** - Added googleId field for Google OAuth

#### 5. **Configuration**
- **backend/.env** - Added GOOGLE_CLIENT_ID variable

#### 6. **Testing**
- **backend/tests/auth.test.js** - Jest tests for all auth endpoints

---

## 🚀 Quick Start

### 1. Install Dependencies
Both have been installed already:
```bash
# Frontend
npm install @react-oauth/google axios

# Backend
npm install google-auth-library
```

### 2. Get Google OAuth Client ID

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URIs:
   - `http://localhost:5173`
   - `http://localhost:3000` (if applicable)
6. Copy the Client ID

### 3. Configure Google Client ID

**Frontend (App.jsx):**
```jsx
<GoogleOAuthProvider clientId="YOUR_GOOGLE_CLIENT_ID_HERE">
```

**Backend (.env):**
```
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_HERE
```

### 4. Start the Application

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Then open http://localhost:5173

---

## 🧪 Testing Guide

### Manual Testing (Browser)

#### Test 1: Email/Password Signup
1. Go to http://localhost:5173/signup
2. Fill in:
   - Name: "Test User"
   - Email: "test@example.com"
   - Password: "TestPassword123"
3. Click "Sign Up"
4. **Expected:** Redirect to /dashboard

#### Test 2: Email/Password Login
1. Go to http://localhost:5173/
2. Fill in:
   - Email: "test@example.com"
   - Password: "TestPassword123"
3. Click "Login"
4. **Expected:** Redirect to /dashboard

#### Test 3: Google Login
1. Go to http://localhost:5173/
2. Click "Continue with Google"
3. Select your Google account
4. Grant permissions
5. **Expected:** Redirect to /dashboard

#### Test 4: Forgot Password
1. Go to http://localhost:5173/forget
2. Enter: "test@example.com"
3. Click "Send Reset Link"
4. **Expected:** Success message, check email for reset link

#### Test 5: Reset Password
1. Click link in reset email
2. Or go to: http://localhost:5173/reset-password/{TOKEN}
3. Fill in new password
4. **Expected:** Success message, redirect to login

#### Test 6: Error Handling
Try these scenarios:
- Wrong password on login
- Non-existent email
- Short password on signup
- Invalid email format

### Automated Testing (Backend)

```bash
cd backend
npm test
```

Or run specific test suite:
```bash
npm test -- --testNamePattern="User Signup"
```

### Browser Console Tests

Open browser DevTools console on any page and run:

```javascript
// Signup
testSignup()

// Login
testLogin()

// Get current user
testGetMe()

// Logout
testLogout()

// Forgot password
testForgotPassword()
```

All functions are exported in `frontend/src/tests/authTests.js`

---

## 🔌 API Endpoints

### Authentication Routes

```
POST /api/auth/signup
  Body: { name, email, password }
  Response: { success, message, data: { user } }
  Status: 201

POST /api/auth/login
  Body: { email, password }
  Response: { success, message, data: { user } }
  Status: 200

POST /api/auth/google-login
  Body: { token }
  Response: { success, message, data: { user } }
  Status: 200

GET /api/auth/me
  Auth: Required
  Response: { success, data: { id, name, email } }
  Status: 200

POST /api/auth/logout
  Response: { success, message }
  Status: 200

POST /api/auth/forgot-password
  Body: { email }
  Response: { success, message }
  Status: 200

POST /api/auth/reset-password/:token
  Body: { password }
  Response: { success, message }
  Status: 200
```

---

## 🔐 Security Features

✅ Password hashing with bcrypt (12 rounds)
✅ JWT tokens in HTTP-only cookies
✅ CORS protection with credentials
✅ Password reset tokens (expire in 15 minutes)
✅ Email verification for password reset
✅ Google OAuth 2.0 token verification
✅ Input validation with Zod schemas
✅ Rate limiting support (configured in backend)
✅ Helmet security headers (configured in backend)

---

## 📝 Validation Rules

### Signup
- Name: 2+ characters
- Email: Valid email format
- Password: 8+ characters

### Login
- Email: Valid email format
- Password: 8+ characters

### Reset Password
- Password: 6+ characters

### Forgot Password
- Email: Valid email format

---

## 🐛 Troubleshooting

### Issue: "CORS error" or "Cookie not being sent"
**Solution:**
- Ensure `withCredentials: true` in apiClient.js ✅ (Already set)
- Backend has CORS configured with credentials ✅
- Check browser DevTools > Network tab for Set-Cookie headers

### Issue: "Google login not working"
**Solution:**
- Verify Google Client ID is set in both frontend and backend
- Check Google Client ID matches your OAuth credentials
- Ensure redirect URIs are configured in Google Console
- Check browser console for error messages

### Issue: "Password reset link not working"
**Solution:**
- Check email inbox and spam folder
- Verify email is being sent (check backend console logs)
- Reset link expires in 15 minutes
- Ensure CLIENT_URL in .env matches your frontend URL

### Issue: "Tests failing"
**Solution:**
- Ensure MongoDB is running
- Clear test database before running tests
- Check that no other instance is running on port 5000/5173
- Update database connection string if needed

---

## 📦 Dependencies Added

### Frontend
```json
{
  "@react-oauth/google": "^latest",
  "axios": "^latest"
}
```

### Backend
```json
{
  "google-auth-library": "^latest"
}
```

---

## 🔄 Next Steps

1. **Update Google Client ID**
   - Add your actual Google Client ID to:
     - `frontend/src/App.jsx` (GoogleOAuthProvider)
     - `backend/.env` (GOOGLE_CLIENT_ID)

2. **Test All Flows**
   - Follow the testing guide above
   - Use browser console tests for quick verification

3. **Deploy**
   - Update CLIENT_URL in .env for production
   - Update Google OAuth redirect URIs for production domain
   - Set NODE_ENV=production
   - Use secure cookies (set secure: true in production)

4. **Monitor**
   - Check email logs for password reset emails
   - Monitor authentication failures
   - Track Google OAuth issues

---

## 📚 File Structure

```
frontend/
├── src/
│   ├── services/
│   │   ├── apiClient.js        (NEW)
│   │   └── authService.js      (NEW)
│   ├── context/
│   │   └── AuthContext.jsx     (NEW)
│   ├── pages/
│   │   ├── LoginPage.jsx       (UPDATED)
│   │   ├── SignUpPage.jsx      (UPDATED)
│   │   ├── ForgetPasswordPage.jsx (UPDATED)
│   │   └── ResetPasswordPage.jsx (NEW)
│   ├── tests/
│   │   └── authTests.js        (NEW)
│   └── App.jsx                 (UPDATED)

backend/
├── src/
│   ├── controllers/
│   │   └── authController.js   (UPDATED)
│   ├── services/
│   │   └── authService.js      (UPDATED)
│   ├── routes/
│   │   └── authRoutes.js       (UPDATED)
│   └── models/
│       └── User.js             (UPDATED)
├── tests/
│   └── auth.test.js            (NEW)
├── .env                        (UPDATED)
└── package.json                (UPDATED)
```

---

## ✅ Checklist

- [x] Frontend & Backend dependencies installed
- [x] API services created
- [x] Authentication pages wired with backend
- [x] AuthContext for global state management
- [x] Google OAuth setup (awaiting client ID)
- [x] Password reset flow implemented
- [x] Error handling and validation
- [x] Comprehensive testing guides created
- [x] Security best practices implemented
- [ ] Google Client ID added (ACTION NEEDED)
- [ ] Manual testing completed
- [ ] Automated tests passing

---

## 🆘 Support

If you encounter any issues:

1. Check the Troubleshooting section
2. Review browser console for error messages
3. Check backend server logs
4. Verify all environment variables are set
5. Ensure MongoDB connection is working

---

## 📄 Notes

- All passwords are hashed with bcrypt
- JWT tokens last 7 days (configurable in .env)
- Password reset tokens expire in 15 minutes
- Email functionality requires SMTP credentials (already configured)
- Google OAuth requires internet connection for token verification
