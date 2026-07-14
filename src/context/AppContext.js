'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppContextProvider = ({ children }) => {
  const [theme, setTheme] = useState('dark');
  // Load initial state or localStorage (default salary is null)
  const [salary, setSalary] = useState(null);
  const [allocations, setAllocations] = useState({
    needs: 50,
    wants: 30,
    savings: 20
  });

  // Start with clean goals (0 saved)
  const [goals, setGoals] = useState([
    {
      id: 'porsche',
      title: 'New Car',
      subtitle: 'BMW F30 320i M Sport',
      target: 35000,
      saved: 0,
      icon: 'directions_car',
      tag: ''
    },
    {
      id: 'europe',
      title: 'Japan Trip',
      subtitle: 'Summer in Amalfi Coast',
      target: 6000,
      saved: 0,
      icon: 'flight_takeoff',
      tag: ''
    },
    {
      id: 'emergency',
      title: 'Emergency Fund',
      subtitle: '6 Months Safety Net',
      target: 50000,
      saved: 0,
      icon: 'check_circle',
      tag: ''
    },
    {
      id: 'watch',
      title: 'Marriage',
      subtitle: 'Marriage and Honeymoon Fund',
      target: 45000,
      saved: 0,
      icon: 'watch',
      tag: ''
    }
  ]);

  // Start with clean ledger (only Monthly Salary entry)
  const [ledger, setLedger] = useState([
    {
      id: 7,
      title: 'Monthly Salary',
      category: 'Income',
      amount: 0,
      date: 'Today',
      time: '09:00',
      icon: 'payments',
      type: 'income'
    }
  ]);

  // Load from localStorage on mount
  useEffect(() => {
    const localSalary = localStorage.getItem('tabung_salary');
    const localAllocations = localStorage.getItem('tabung_allocations');
    const localGoals = localStorage.getItem('tabung_goals');
    const localLedger = localStorage.getItem('tabung_ledger');
    const localTheme = localStorage.getItem('tabung_theme');

    if (localSalary && localSalary !== 'null') {
      setSalary(parseFloat(localSalary));
    }
    if (localAllocations) setAllocations(JSON.parse(localAllocations));
    if (localGoals) setGoals(JSON.parse(localGoals));
    if (localLedger) setLedger(JSON.parse(localLedger));
    
    if (localTheme) {
      setTheme(localTheme);
      document.documentElement.setAttribute('data-theme', localTheme);
    }
  }, []);

  // Save to localStorage when state changes
  const saveSalary = (val) => {
    setSalary(val);
    localStorage.setItem('tabung_salary', val === null ? 'null' : val.toString());
  };

  const saveAllocations = (val) => {
    setAllocations(val);
    localStorage.setItem('tabung_allocations', JSON.stringify(val));
  };

  const saveGoals = (val) => {
    setGoals(val);
    localStorage.setItem('tabung_goals', JSON.stringify(val));
  };

  const saveLedger = (val) => {
    setLedger(val);
    localStorage.setItem('tabung_ledger', JSON.stringify(val));
  };

  const resetApp = () => {
    localStorage.removeItem('tabung_salary');
    localStorage.removeItem('tabung_allocations');
    localStorage.removeItem('tabung_goals');
    localStorage.removeItem('tabung_ledger');
    // We intentionally don't clear the theme, it's a global preference
    
    // Hard refresh to reload initial state from code
    window.location.href = '/';
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('tabung_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const transferToGoal = (goalId, amount) => {
    const numericAmount = parseFloat(amount) || 0;
    if (numericAmount <= 0) return;

    // Update goals
    const updatedGoals = goals.map(g => {
      if (g.id === goalId) {
        const newSaved = Math.min(g.target, g.saved + numericAmount);
        const reached = newSaved >= g.target;
        return {
          ...g,
          saved: newSaved,
          tag: reached ? 'GOAL REACHED' : (newSaved / g.target >= 0.75 ? 'FINAL STRETCH' : g.tag)
        };
      }
      return g;
    });
    saveGoals(updatedGoals);

    // Add entry to Ledger
    const targetGoal = goals.find(g => g.id === goalId);
    const newEntry = {
      id: Date.now(),
      title: `Saved for ${targetGoal ? targetGoal.title : 'Goal'}`,
      category: 'Savings',
      amount: -numericAmount,
      date: 'Today',
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      icon: 'savings',
      type: 'expense'
    };
    saveLedger([newEntry, ...ledger]);
  };

  const addGoal = (title, subtitle, target, icon = 'savings') => {
    const newGoal = {
      id: `goal_${Date.now()}`,
      title,
      subtitle: subtitle || 'Custom Tabung',
      target: parseFloat(target) || 0,
      saved: 0,
      icon,
      tag: ''
    };
    saveGoals([...goals, newGoal]);
  };

  const updateGoal = (id, title, subtitle, target, saved) => {
    const updatedGoals = goals.map(g => {
      if (g.id === id) {
        const newSaved = parseFloat(saved) || 0;
        const newTarget = parseFloat(target) || 0;
        const reached = newSaved >= newTarget;
        return {
          ...g,
          title,
          subtitle: subtitle || g.subtitle,
          target: newTarget,
          saved: newSaved,
          tag: reached ? 'GOAL REACHED' : (newSaved / newTarget >= 0.75 ? 'FINAL STRETCH' : '')
        };
      }
      return g;
    });
    saveGoals(updatedGoals);
  };

  const addTransaction = (title, category, amount, type) => {
    const numericAmount = parseFloat(amount) || 0;
    if (numericAmount <= 0 || !title || !category) return;

    const getIconForCategory = (cat) => {
      switch (cat) {
        case 'Food':
        case 'Dining':
        case 'Food & Dining':
          return 'restaurant';
        case 'Transport':
          return 'directions_car';
        case 'Utilities':
          return 'build';
        case 'Entertainment':
        case 'Lifestyle':
          return 'local_activity';
        case 'Income':
          return 'payments';
        case 'Investment':
          return 'trending_up';
        case 'Commitments':
          return 'handshake';
        default:
          return 'receipt_long';
      }
    };

    const newEntry = {
      id: Date.now(),
      title,
      category,
      amount: type === 'expense' ? -numericAmount : numericAmount,
      date: 'Today',
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      icon: getIconForCategory(category),
      type
    };

    saveLedger([newEntry, ...ledger]);
  };

  const updateTransaction = (id, title, category, amount, type) => {
    const numericAmount = parseFloat(amount) || 0;
    if (!title || !category) return;
    
    const getIconForCategory = (cat) => {
      switch (cat) {
        case 'Food':
        case 'Dining':
        case 'Food & Dining':
          return 'restaurant';
        case 'Transport':
          return 'directions_car';
        case 'Utilities':
          return 'build';
        case 'Entertainment':
        case 'Lifestyle':
          return 'local_activity';
        case 'Income':
          return 'payments';
        case 'Investment':
          return 'trending_up';
        case 'Commitments':
          return 'handshake';
        default:
          return 'receipt_long';
      }
    };

    const updatedLedger = ledger.map(item => {
      if (item.id === id) {
        return {
          ...item,
          title,
          category,
          amount: type === 'expense' ? -Math.abs(numericAmount) : Math.abs(numericAmount),
          icon: getIconForCategory(category),
          type
        };
      }
      return item;
    });

    saveLedger(updatedLedger);
  };

  // Helper to map ledger entries dynamically based on monthly salary input
  const dynamicLedger = ledger.map(item => {
    if (item.title === 'Monthly Salary') {
      return { ...item, amount: salary || 0 };
    }
    return item;
  });

  // Helper values
  const totalSaved = goals.reduce((acc, curr) => acc + curr.saved, 0);
  const totalIncome = dynamicLedger.filter(item => item.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpenses = dynamicLedger.filter(item => item.type === 'expense' && item.category !== 'Savings').reduce((acc, curr) => acc + Math.abs(curr.amount), 0);
  const tabungBalance = totalSaved; // Tabung balance is the total saved across goals

  return (
    <AppContext.Provider value={{
      salary,
      setSalary: saveSalary,
      allocations,
      setAllocations: saveAllocations,
      goals,
      setGoals: saveGoals,
      addGoal,
      updateGoal,
      ledger: dynamicLedger,
      setLedger: saveLedger,
      transferToGoal,
      addTransaction,
      updateTransaction,
      theme,
      toggleTheme,
      resetApp,
      totalSaved,
      totalIncome,
      totalExpenses,
      tabungBalance
    }}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContextProvider;

export const useApp = () => useContext(AppContext);
