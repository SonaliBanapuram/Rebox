# ReBox - Quick Start Guide

## 🚀 Running the Application

### Step 1: Start the Backend Server
Open a terminal and run:
```bash
cd backend
npm start
```
✅ Backend should be running on: http://localhost:5001

### Step 2: Start the Frontend
Open another terminal and run:
```bash
npm start
```
✅ Frontend should open automatically at: http://localhost:3000

## 📋 How to Use

### 1. Create an Account
- Click "Sign Up" in the navigation bar
- Fill in your name, email, and password
- You'll be automatically logged in and redirected to Browse Items

### 2. Browse Items
- View all items shared by the community
- Use filters to search by:
  - Category (Bags, Stationery, Clothes, etc.)
  - AI Category (Reusable/Recyclable)
  - Condition (Excellent, Good, Fair, Poor)
- Click on any item to view details

### 3. Add an Item
- Click "Add Item" in the navigation bar
- Fill in:
  - Item name
  - Description
  - Category
  - Condition
  - Optional: Upload a photo
- Click "Analyze with AI" to get automatic categorization
- Submit the item

### 4. Request an Item
- Browse items and click on one you're interested in
- Click "Request This Item"
- The item owner will see your request with your email
- They can contact you directly via email

### 5. Manage Your Profile
- Click "Profile" to see:
  - Your posted items
  - Items you've requested
  - Your environmental impact stats
- View who has requested your items
- Click "Contact Requester" to email them

## 🤖 AI Categorization

The AI analyzes your item and provides:
- **Category**: Reusable or Recyclable
- **Confidence Score**: How certain the AI is (0-100%)
- **Suggestion**: Tips for sustainability

## 📡 API Endpoints (Backend)

- `POST /api/signup` - Register new user
- `POST /api/login` - Login user
- `GET /api/items` - Get all items
- `POST /api/items` - Add new item
- `POST /api/items/:id/request` - Request an item
- `DELETE /api/items/:id` - Delete an item

## 🔧 Troubleshooting

### Backend not starting?
- Check if port 5001 is available
- Make sure you're in the `backend` directory
- Try `npm install` again

### Frontend not connecting to backend?
- Ensure backend is running on port 5001
- Check `.env` file has: `REACT_APP_API_URL=http://localhost:5001/api`
- Restart the frontend server after changing `.env`

### Port already in use?
- Change the port in `backend/.env`
- Update the port in `.env` (frontend)
- Restart both servers

## 🌟 Project Structure

```
rebox/
├── backend/              # Express.js API server
│   ├── index.js         # Server code
│   └── .env             # PORT=5001
├── src/
│   ├── pages/           # All 7 pages
│   ├── components/      # Reusable components
│   ├── context/         # State management
│   └── utils/           # API calls & AI logic
└── .env                 # Frontend config
```

## 💡 Tips

1. **Always start backend first** before frontend
2. **Use the AI analyzer** before submitting items
3. **Add photos** to make items more appealing
4. **Check your profile** regularly for new requests
5. **Contact requesters** quickly to facilitate exchanges

---

Happy Sharing! ♻️ Together we can make a difference!
