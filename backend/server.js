const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth");

require("dotenv").config();

const connectDB = require("./config/database");
const expenseRoutes = require("./routes/expenses");

// Connect to database
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;


// **FIXED CORS CONFIGURATION**
app.use(cors());

// Middleware
app.use(express.json());


//Routes
app.use("/api/expenses", expenseRoutes);
app.use("/api/auth",authRoutes);

// DEBUG ROUTE - REMOVE LATER
app.get('/api/debug/expenses', async (req, res) => {
  try {
    const Expense = require('./models/expense');
    const allExpenses = await Expense.find().populate('user', 'username email');
    
    res.json({
      totalExpenses: allExpenses.length,
      expenses: allExpenses
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//basic health check
app.get("/api/health", (req, res) => {
  res.json({ message: "Expense Tracker API is running" });
});

// Test route for auth
app.get('/api/auth/test', (req, res) => {
  res.json({ message: 'Auth test route works!' });
});
app.listen(PORT, () => {
  console.log(`Server running on Port ${PORT}`);
});
