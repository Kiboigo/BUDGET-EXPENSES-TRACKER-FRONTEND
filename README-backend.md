# Budget Tracker Backend API

A comprehensive REST API for the Budget Tracker Pro application built with Node.js, Express, and MongoDB.

## 🚀 Features

- **User Authentication** - JWT-based authentication with bcrypt password hashing
- **Transaction Management** - Full CRUD operations for income/expense transactions
- **Account Management** - Multiple account types with balance tracking
- **Budget Tracking** - Category-based budget management
- **Goal Setting** - Financial goal tracking and progress monitoring
- **Categories** - Customizable income and expense categories
- **Transaction Templates** - Save and reuse common transactions
- **Bill Reminders** - Automated bill payment reminders
- **Bulk Operations** - Batch delete and update transactions
- **Data Export/Import** - JSON-based data backup and restore

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **CORS**: Enabled for cross-origin requests

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

## 🚀 Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.backend .env
   ```

   Update the `.env` file with your configuration:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/budget-tracker
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   ```

3. **Start MongoDB**
   Make sure MongoDB is running on your system:
   ```bash
   # On macOS with Homebrew
   brew services start mongodb/brew/mongodb-community

   # On Ubuntu/Debian
   sudo systemctl start mongod

   # Or use MongoDB Atlas for cloud database
   ```

4. **Start the Server**
   ```bash
   # Development mode (with nodemon)
   npm run dev

   # Production mode
   npm start
   ```

The API will be available at `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword",
  "phone": "+1234567890",
  "currency": "USD"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword"
}
```

### Transaction Endpoints

#### Get User Transactions
```http
GET /api/users/:userId/transactions
Authorization: Bearer <jwt_token>
```

Query Parameters:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 50)
- `type`: Filter by 'income' or 'expense'
- `category`: Filter by category
- `startDate`: Filter from date (ISO format)
- `endDate`: Filter to date (ISO format)

#### Create Transaction
```http
POST /api/users/:userId/transactions
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "description": "Grocery shopping",
  "amount": 85.50,
  "type": "expense",
  "category": "food",
  "accountId": "account_id_here",
  "date": "2024-01-15T10:00:00Z",
  "notes": "Weekly groceries",
  "tags": ["food", "essentials"]
}
```

#### Update Transaction
```http
PUT /api/users/:userId/transactions/:id
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "description": "Updated grocery shopping",
  "amount": 90.00
}
```

#### Delete Transaction
```http
DELETE /api/users/:userId/transactions/:id
Authorization: Bearer <jwt_token>
```

#### Bulk Delete Transactions
```http
POST /api/users/:userId/transactions/bulk-delete
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "transactionIds": ["id1", "id2", "id3"]
}
```

#### Bulk Update Transactions
```http
PUT /api/users/:userId/transactions/bulk-update
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "transactionIds": ["id1", "id2"],
  "updates": {
    "category": "food"
  }
}
```

### Account Endpoints

#### Get User Accounts
```http
GET /api/users/:userId/accounts
Authorization: Bearer <jwt_token>
```

#### Create Account
```http
POST /api/users/:userId/accounts
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Main Checking",
  "type": "checking",
  "balance": 2500.00,
  "currency": "USD",
  "isActive": true
}
```

### Budget Endpoints

#### Get User Budgets
```http
GET /api/users/:userId/budgets
Authorization: Bearer <jwt_token>
```

#### Create Budget
```http
POST /api/users/:userId/budgets
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Monthly Food Budget",
  "category": "food",
  "amount": 600.00,
  "period": "monthly",
  "isActive": true
}
```

### Goal Endpoints

#### Get User Goals
```http
GET /api/users/:userId/goals
Authorization: Bearer <jwt_token>
```

#### Create Goal
```http
POST /api/users/:userId/goals
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Emergency Fund",
  "description": "6 months of expenses",
  "targetAmount": 15000.00,
  "currentAmount": 2500.00,
  "targetDate": "2024-12-31T00:00:00Z",
  "category": "savings"
}
```

### Category Endpoints

#### Get User Categories
```http
GET /api/users/:userId/categories
Authorization: Bearer <jwt_token>
```

### Template Endpoints

#### Get User Templates
```http
GET /api/users/:userId/templates
Authorization: Bearer <jwt_token>
```

#### Create Template
```http
POST /api/users/:userId/templates
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Monthly Rent",
  "description": "Apartment rent payment",
  "amount": 1200.00,
  "type": "expense",
  "category": "rent",
  "accountId": "account_id_here",
  "isFavorite": true
}
```

### Bill Reminder Endpoints

#### Get User Bill Reminders
```http
GET /api/users/:userId/bill-reminders
Authorization: Bearer <jwt_token>
```

#### Create Bill Reminder
```http
POST /api/users/:userId/bill-reminders
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Electricity Bill",
  "amount": 85.00,
  "dueDate": "2024-01-25T00:00:00Z",
  "frequency": "monthly",
  "category": "utilities",
  "isRecurring": true,
  "reminderDays": 3
}
```

## 🔐 Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## 📊 Data Models

### User
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  currency: String,
  preferences: Object,
  createdAt: Date
}
```

### Transaction
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  description: String,
  amount: Number,
  type: String (income/expense),
  category: String,
  accountId: ObjectId (ref: Account),
  date: Date,
  notes: String,
  tags: [String],
  isRecurring: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Testing the API

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Register a User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## 🚀 Deployment

### Environment Variables for Production
```env
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/budget-tracker
JWT_SECRET=your-production-jwt-secret-key
NODE_ENV=production
```

### Using PM2 for Production
```bash
npm install -g pm2
pm2 start server.js --name "budget-tracker-api"
pm2 startup
pm2 save
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the ISC License.

## 🆘 Support

For support or questions, please open an issue in the repository.