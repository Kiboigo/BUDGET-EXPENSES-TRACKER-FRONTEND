# API Integration Guide - Frontend Backend Connectivity

This document explains the changes made to ensure your frontend can fetch data from the backend.

## 🔧 Changes Made

### 1. Fixed Redux Store Configuration
**File: `src/app/store.ts`**
- Added RTK Query API slices to the Redux store
- Configured middleware for all API endpoints
- Added proper reducer paths for:
  - `usersAPI` (User management endpoints)
  - `authApi` (Login endpoint)
  - `registrationAPI` (Registration endpoint)

### 2. Enhanced Authentication Context
**File: `src/context/AuthContext.tsx`**
- Removed demo mode implementation
- Integrated real API calls using RTK Query hooks
- Updated login function to use `loginMutation` hook
- Updated register function to use `registerMutation` hook
- Added proper error handling and loading states
- Proper token management and localStorage persistence

### 3. Created API Testing Component
**File: `src/components/shared/ApiTestComponent.tsx`**
- Interactive UI component for testing backend connectivity
- Tests multiple endpoints:
  - Backend health check (`/health`)
  - Authentication endpoint (`/auth/signin`)
  - Users endpoint (`/users/get-all`)
- Provides visual feedback on test results

### 4. Added API Test Utilities
**File: `src/utils/apiTest.ts`**
- Backend connectivity testing functions
- Individual endpoint testing utilities
- Comprehensive test runner with detailed logging
- Toast notifications for test results

### 5. Added API Test Route
**File: `src/App.tsx`**
- Added `/app/api-test` route for accessing the API test component
- Route is protected and requires authentication

## 🚀 How to Test Backend Connectivity

### Method 1: Using the Web Interface
1. Start your frontend application: `npm run dev`
2. Navigate to `http://localhost:5173/app/api-test` (after login)
3. Click "Run API Tests" button
4. Check the console for detailed logs and the UI for results

### Method 2: Programmatic Testing
```javascript
// Import and run tests in browser console
import { runAllApiTests } from './src/utils/apiTest';

// Run all tests
await runAllApiTests();
```

### Method 3: Individual Endpoint Testing
```javascript
// Test specific endpoints
import { 
  testBackendConnection, 
  testAuthEndpoint, 
  testUsersEndpoint 
} from './src/utils/apiTest';

// Test each endpoint individually
await testBackendConnection();
await testAuthEndpoint();
await testUsersEndpoint();
```

## 🔗 Backend Requirements

Your backend should provide these endpoints:

### Authentication Endpoints
- `POST /auth/signin` - User login
  ```json
  Request: { "email": "string", "password": "string" }
  Response: { "user": User, "token": "string" }
  ```

- `POST /auth/register` - User registration
  ```json
  Request: { "name": "string", "email": "string", "password": "string", "phone": "string", "currency": "string" }
  Response: User
  ```

### User Management Endpoints
- `GET /users/get-all` - Get all users (requires authentication)
- `GET /users/get-user/:id` - Get specific user (requires authentication)
- `POST /users/create-user` - Create new user (requires authentication)
- `PUT /users/update-user/:id` - Update user (requires authentication)
- `DELETE /users/delete-user/:id` - Delete user (requires authentication)

### Health Check Endpoint
- `GET /health` - Backend health check (optional)

## 🔐 Authentication Requirements

- All authenticated endpoints expect a Bearer token in the Authorization header
- Token format: `Authorization: Bearer <token>`
- Tokens are automatically added by the `baseQueryWithAuth` function
- Invalid/expired tokens trigger automatic logout and localStorage cleanup

## 🔍 Configuration

**File: `.env`**
```env
VITE_API_BASE_URL=http://localhost:3000
```

## 🐛 Troubleshooting

### Common Issues:

1. **CORS Errors**
   - Ensure your backend allows requests from your frontend domain
   - Check that CORS headers are properly configured

2. **Authentication Failures**
   - Verify your backend expects Bearer tokens
   - Check that token format matches backend requirements

3. **Network Connectivity**
   - Confirm your backend is running on the expected port
   - Check firewall settings and network connectivity

4. **API Endpoints Not Found**
   - Verify all required endpoints are implemented
   - Check endpoint URL patterns match your frontend calls

### Debug Steps:
1. Open browser Developer Tools (F12)
2. Check Network tab for API requests
3. Look for failed requests (red status codes)
4. Check Console tab for error messages
5. Use the API Test Component to identify specific issues

## 📝 Next Steps

1. **Start your backend server** on the configured port
2. **Run the API tests** using the web interface or programmatic methods
3. **Fix any failing endpoints** based on the test results
4. **Update endpoints** if your backend uses different URL patterns
5. **Test authentication flow** by logging in through the frontend

## 🎯 Success Indicators

- All API tests show ✅ PASSED status
- Authentication works through the frontend
- User data is properly fetched and displayed
- No console errors related to API calls
- Network tab shows successful API responses (200-299 status codes)

Your frontend is now properly configured to communicate with your backend API!