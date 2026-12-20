import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../App.css';

const ExpenseTracker = () => {
  const [expenses, setExpenses] = useState([]);
  const [formData, setFormData] = useState({
    amount: "",
    description: "",
    category: "Food",
  });
  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const { user, logout, api } = useAuth();

  useEffect(() => {
    console.log('🔍 ExpenseTracker mounted');
    console.log('🔍 Current user:', user);
    console.log('🔍 Token from localStorage:', localStorage.getItem('token'));
    console.log('🔍 API headers:', api.defaults.headers.common);
    
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
  try {
    setLoading(true);
    
    // Get token directly from localStorage
    const token = localStorage.getItem('token');
    console.log('🔍 Fetching expenses with token:', token);
    
    // Create config with authorization header
    const config = {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };

    console.log('🔍 Testing profile access...');
    try {
      const profileTest = await api.get('/auth/profile', config);
      console.log('🔍 Profile test SUCCESS:', profileTest.data);
    } catch (profileError) {
      console.error('🔍 Profile test FAILED:', profileError.response?.data);
    }

    console.log('🔍 Now fetching expenses...');
    const result = await api.get('/expenses', config); // ADD CONFIG HERE
    console.log('🔍 Expenses fetched successfully:', result.data);
    console.log('🔍 Number of expenses:', result.data.length);
    
    setExpenses(result.data);
  } catch (error) {
    console.error("❌ Error fetching expenses:", error);
    console.error("❌ Error details:", {
      status: error.response?.status,
      data: error.response?.data,
      headers: error.config?.headers
    });
    alert("Failed to fetch expenses. Check console for details.");
  } finally {
    setLoading(false);
  }
};

 const handelSubmit = async (e) => {
  e.preventDefault();
  
  const expenseData = {
    amount: parseFloat(formData.amount),
    description: formData.description,
    category: formData.category,
  };

  console.log('🔍 Submitting expense data:', expenseData);

  try {
    // Get the token from localStorage
    const token = localStorage.getItem('token');
    console.log('🔍 Using token:', token);
    
    // Create headers with authorization
    const config = {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };

    if (isEditing) {
      console.log('🔍 Editing expense with ID:', editingId);
      await api.put('/expenses/' + editingId, expenseData, config);
      alert("Expense updated successfully!");
    } else {
      console.log('🔍 Creating new expense');
      await api.post("/expenses", expenseData, config);
      alert("Expense added successfully!");
    }

    // Reset form and refresh list
    setFormData({
      amount: "",
      description: "",
      category: "Food",
    });
    setIsEditing(false);
    setEditingId(null);
    fetchExpenses();
    
  } catch (error) {
    console.error("❌ Error saving expense:", error);
    console.error("❌ Error response data:", error.response?.data);
    console.error("❌ Error status:", error.response?.status);
    alert("Failed to save expense. Check console for details.");
  }
};

  const handleDelete = async (id) => {
  if (window.confirm("Are you sure you want to delete this expense?")) {
    try {
      console.log('🗑️ Deleting expense with ID:', id);
      
      // Get token and create config
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };
      
      await api.delete("/expenses/" + id, config);
      console.log('✅ Expense deleted successfully');
      fetchExpenses();
    } catch (error) {
      console.error("❌ Error deleting expense:", error);
      console.error("❌ Error details:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      alert("Failed to delete expense. Check console for details.");
    }
  }
};

  const handelChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handelEdit = (expense) => {
    setFormData({
      amount: expense.amount.toString(),
      description: expense.description,
      category: expense.category,
    });
    setIsEditing(true);
    setEditingId(expense._id);
  };

  const handelCancelEdit = () => {
    setFormData({
      amount: "",
      description: "",
      category: "Food",
    });
    setIsEditing(false);
    setEditingId(null);
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
    }
  };

  // Calculate statistics
  const totalSpent = expenses.reduce((total, expense) => total + expense.amount, 0);
  const transactionCount = expenses.length;
  const averageSpent = transactionCount > 0 ? totalSpent / transactionCount : 0;

  return (
    <div className="App">
      <header className="App-header">
        <div className="header-content">
          <div>
            <h1>💰 Expense Tracker</h1>
            <p className="welcome-message">Welcome, {user.username}!</p>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="main-container">
        {/* Statistics Section */}
        <section className="stats-section">
          <h2>Your Financial Summary</h2>
          <div className="stats-cards">
            <div className="stat-card">
              <h3>Total Spent</h3>
              <p>Rs.{totalSpent.toFixed(2)}</p>
            </div>
            <div className="stat-card">
              <h3>Transactions</h3>
              <p>{transactionCount}</p>
            </div>
            <div className="stat-card">
              <h3>Average</h3>
              <p>Rs.{averageSpent.toFixed(2)}</p>
            </div>
          </div>
        </section>

        {/* Expense Form */}
        <section className="form-section">
          <h2>{isEditing ? 'Edit Expense' : 'Add New Expense'}</h2>
          <form onSubmit={handelSubmit} className="expense-form">
            <input
              type="number"
              placeholder="Amount"
              value={formData.amount}
              onChange={handelChange}
              name="amount"
              step="0.01"
              min="0"
              required
            />
            <input
              type="text"
              placeholder="Description"
              value={formData.description}
              onChange={handelChange}
              name="description"
              required
            />
            <select
              name="category"
              value={formData.category}
              onChange={handelChange}
            >
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Bills">Bills</option>
              <option value="Shopping">Shopping</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Other">Other</option>
            </select>
            <div className="form-buttons">
              <button type="submit">
                {isEditing ? 'Update Expense' : 'Add Expense'}
              </button>
              {isEditing && (
                <button 
                  type="button"
                  onClick={handelCancelEdit}
                  className="cancel-button"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Expenses List */}
        <section className="list-section">
          <h2>Your Recent Expenses</h2>
          {loading ? (
            <div className="loading">Loading expenses...</div>
          ) : (
            <div className="expenses-list">
              {expenses.map((expense) => (
                <div key={expense._id} className="expense-item">
                  <div className="expense-info">
                    <span className="amount">Rs.{expense.amount}</span>
                    <span className="description">{expense.description}</span>
                    <span className="category">{expense.category}</span>
                    <span className="date">
                      {new Date(expense.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="expense-actions">
                    <button 
                      onClick={() => handelEdit(expense)}
                      className="edit-btn"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(expense._id)}
                      className="delete-btn"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {expenses.length === 0 && (
                <div className="no-expenses">
                  <p>No expenses yet. Add your first expense above!</p>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default ExpenseTracker;