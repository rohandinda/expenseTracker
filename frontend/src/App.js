import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './components/Login';
import Register from './components/Register';
import ExpenseTracker from './components/ExpenseTracker';
import './App.css';

function App() {
  const { user, logout, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);

  // Debug effect
  useEffect(() => {
    console.log('App - Auth state updated:', { user, loading });
  }, [user, loading]);

  if (loading) {
    console.log('App - Showing loading state');
    return (
      <div className="App">
        <div style={{ padding: '50px', textAlign: 'center' }}>
          <h2>Loading application...</h2>
        </div>
      </div>
    );
  }

  // Show auth forms if not logged in
  if (!user) {
    console.log('App - No user, showing auth forms');
    return (
      <div className="App">
        <header className="App-header">
          <h1>💰 Expense Tracker</h1>
          <p>Track your expenses securely</p>
        </header>
        <main>
          {isLogin ? (
            <Login switchToRegister={() => setIsLogin(false)} />
          ) : (
            <Register switchToLogin={() => setIsLogin(true)} />
          )}
        </main>
      </div>
    );
  }

  // Show expense tracker if logged in
  console.log('App - User exists, showing ExpenseTracker');
  return (
    <ProtectedRoute>
      <ExpenseTracker />
    </ProtectedRoute>
  );
}

export default App;