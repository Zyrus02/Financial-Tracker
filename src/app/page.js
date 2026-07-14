'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';

export default function Dashboard() {
  const { salary, setSalary, allocations, setAllocations, ledger, tabungBalance, totalIncome, totalExpenses, addTransaction } = useApp();
  
  // Onboarding States
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [tempSalary, setTempSalary] = useState('');
  const [tempAllocations, setTempAllocations] = useState({
    needs: 50,
    wants: 30,
    savings: 20
  });

  // Log Transaction Modal States
  const [isAddTransactionOpen, setIsAddTransactionOpen] = useState(false);
  const [txTitle, setTxTitle] = useState('');
  const [txType, setTxType] = useState('expense'); // 'expense' or 'income'
  const [txCategory, setTxCategory] = useState('Food');
  const [txAmount, setTxAmount] = useState('');

  const handleAddTxSubmit = () => {
    if (!txTitle || !txAmount) {
      alert('Please fill in all transaction fields.');
      return;
    }
    addTransaction(txTitle, txCategory, parseFloat(txAmount), txType);
    
    // Reset states and close
    setTxTitle('');
    setTxAmount('');
    setTxCategory(txType === 'income' ? 'Income' : 'Food');
    setIsAddTransactionOpen(false);
  };

  // Helper calculations
  const totalLedgerExpenses = ledger.filter(item => item.type === 'expense').reduce((acc, curr) => acc + Math.abs(curr.amount), 0);
  const availableBalance = salary === null ? 0 : salary - totalLedgerExpenses;

  // Get recent ledger entries
  const recentEntries = ledger.slice(0, 3);
  const circumference = 251.3;
  
  // Category allocation calculations
  const getCategoryAmount = (catNames) => {
    return ledger
      .filter(item => item.type === 'expense' && catNames.includes(item.category))
      .reduce((sum, item) => sum + Math.abs(item.amount), 0);
  };

  const foodAmount = getCategoryAmount(['Food', 'Dining', 'Food & Dining']);
  const transportAmount = getCategoryAmount(['Transport']);
  const utilitiesAmount = getCategoryAmount(['Utilities']);
  const entertainmentAmount = getCategoryAmount(['Entertainment', 'Lifestyle']);
  const commitmentsAmount = getCategoryAmount(['Commitments']);
  // Combine Investment and Savings goals logged this month
  const investmentAmount = getCategoryAmount(['Investment', 'Savings']);
  
  const totalCatExpenses = foodAmount + transportAmount + utilitiesAmount + entertainmentAmount + commitmentsAmount + investmentAmount;
  
  const foodPercent = totalCatExpenses > 0 ? Math.round((foodAmount / totalCatExpenses) * 100) : 0;
  const transportPercent = totalCatExpenses > 0 ? Math.round((transportAmount / totalCatExpenses) * 100) : 0;
  const utilitiesPercent = totalCatExpenses > 0 ? Math.round((utilitiesAmount / totalCatExpenses) * 100) : 0;
  const entertainmentPercent = totalCatExpenses > 0 ? Math.round((entertainmentAmount / totalCatExpenses) * 100) : 0;
  const commitmentsPercent = totalCatExpenses > 0 ? Math.round((commitmentsAmount / totalCatExpenses) * 100) : 0;
  const investmentPercent = totalCatExpenses > 0 ? Math.round((investmentAmount / totalCatExpenses) * 100) : 0;

  const categories = [
    { name: 'Food', amount: foodAmount, color: 'bg-primary', stroke: 'var(--primary)', percent: foodPercent },
    { name: 'Transport', amount: transportAmount, color: 'bg-secondary', stroke: 'var(--secondary)', percent: transportPercent },
    { name: 'Utilities', amount: utilitiesAmount, color: 'bg-outline', stroke: 'var(--outline)', percent: utilitiesPercent },
    { name: 'Entertainment', amount: entertainmentAmount, color: 'bg-on-surface-variant', stroke: 'var(--on-surface-variant)', percent: entertainmentPercent },
    { name: 'Commitments', amount: commitmentsAmount, color: 'bg-primary-light', stroke: 'var(--primary-light)', percent: commitmentsPercent },
    { name: 'Future Savings', amount: investmentAmount, color: 'bg-primary-dark', stroke: 'var(--primary-dark)', percent: investmentPercent },
  ];

  const sortedCategories = [...categories].sort((a, b) => b.amount - a.amount);
  const topCategory = sortedCategories[0] && sortedCategories[0].amount > 0 ? sortedCategories[0] : null;

  // Allocation Warning calculations
  const getBucketInfo = (category) => {
    const needsCategories = ['Food', 'Transport', 'Utilities', 'Commitments'];
    const wantsCategories = ['Entertainment'];
    const savingsCategories = ['Investment', 'Savings'];

    let bucketName = '';
    let bucketAllocPercent = 0;
    let bucketSpent = 0;

    if (needsCategories.includes(category)) {
      bucketName = 'Essential Needs';
      bucketAllocPercent = allocations?.needs || 0;
      bucketSpent = foodAmount + transportAmount + utilitiesAmount + commitmentsAmount;
    } else if (wantsCategories.includes(category)) {
      bucketName = 'Lifestyle & Wants';
      bucketAllocPercent = allocations?.wants || 0;
      bucketSpent = entertainmentAmount;
    } else if (savingsCategories.includes(category)) {
      bucketName = 'Future Savings';
      bucketAllocPercent = allocations?.savings || 0;
      bucketSpent = investmentAmount;
    }

    if (!bucketName) return null;

    const bucketLimit = (salary * bucketAllocPercent) / 100;
    const bucketRemaining = bucketLimit - bucketSpent;
    return { bucketName, bucketLimit, bucketRemaining, bucketSpent, bucketAllocPercent };
  };

  const currentBucket = getBucketInfo(txCategory);
  const exceedsAllocation = currentBucket && txType === 'expense' && parseFloat(txAmount || 0) > currentBucket.bucketRemaining;

  // Onboarding Logic
  const handleProceedStep2 = () => {
    const parsed = parseFloat(tempSalary);
    if (!isNaN(parsed) && parsed > 0) {
      setOnboardingStep(2);
    } else {
      alert('Please enter a valid salary amount.');
    }
  };

  const handleSliderChange = (target, value) => {
    const val = parseInt(value) || 0;
    setTempAllocations({
      ...tempAllocations,
      [target]: val
    });
  };

  const totalAllocatedPct = tempAllocations.needs + tempAllocations.wants + tempAllocations.savings;
  const isAllocationValid = totalAllocatedPct === 100;

  const handleCompleteOnboarding = () => {
    if (!isAllocationValid) {
      alert('The total allocation must sum up to exactly 100%.');
      return;
    }
    setSalary(parseFloat(tempSalary));
    setAllocations(tempAllocations);
  };

  // If salary is null, show the Onboarding landing setup
  if (salary === null) {
    return (
      <main className="min-h-[85vh] flex items-center justify-center px-[20px] py-12 mt-20">
        <div className="glass-card w-full max-w-lg rounded-2xl p-8 shadow-2xl relative inner-glow space-y-8">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[60px] rounded-full -mr-16 -mt-16"></div>
          
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-secondary tracking-tight">Setup your Tabung</h2>
            <p className="text-[14px] text-on-surface-variant mt-1">
              Initialize your quiet-luxury financial dashboard in two quick steps.
            </p>
          </div>

          {/* Stepper indicator */}
          <div className="flex gap-2">
            <div className={`h-1.5 flex-1 rounded-full ${onboardingStep >= 1 ? 'bg-primary' : 'bg-white/10'}`}></div>
            <div className={`h-1.5 flex-1 rounded-full ${onboardingStep >= 2 ? 'bg-primary' : 'bg-white/10'}`}></div>
          </div>

          {onboardingStep === 1 ? (
            /* Step 1: Input Salary */
            <div className="space-y-8">
              <div className="space-y-4">
                <label className="text-[12px] font-semibold text-primary uppercase tracking-wider block">
                  Step 1: Enter Monthly Salary (MYR)
                </label>
                <div className="flex items-baseline gap-2 border-b border-white/10 py-2 focus-within:border-primary transition-colors">
                  <span className="text-primary text-3xl font-semibold">RM</span>
                  <input 
                    className="bg-transparent border-none p-0 text-3xl font-semibold text-secondary w-full focus:ring-0 placeholder:text-white/10 focus:outline-none" 
                    placeholder="0.00" 
                    type="number"
                    value={tempSalary}
                    onChange={(e) => setTempSalary(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleProceedStep2();
                    }}
                    autoFocus
                  />
                </div>
                <p className="text-[12px] text-on-surface-variant opacity-60">
                  This salary will act as your financial baseline for all calculations.
                </p>
              </div>

              <button 
                className="w-full py-4 rounded-xl burgundy-gradient text-white font-bold text-[12px] tracking-widest burgundy-glow active:scale-[0.97] transition-all uppercase"
                onClick={handleProceedStep2}
              >
                Proceed to Allocations
              </button>
            </div>
          ) : (
            /* Step 2: Sliders Allocation */
            <div className="space-y-6">
              <div className="flex justify-between items-center text-[14px]">
                <span className="text-on-surface-variant">Monthly Salary:</span>
                <span className="font-bold text-primary">RM {parseFloat(tempSalary).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>

              <div className="space-y-6 pt-2">
                <label className="text-[12px] font-semibold text-primary uppercase tracking-wider block">
                  Step 2: Allocate Monthly Income
                </label>

                {/* Needs Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-[14px]">
                    <span className="font-semibold text-secondary">Essential Needs ({tempAllocations.needs}%)</span>
                    <span className="text-on-surface-variant">
                      RM {(parseFloat(tempSalary) * (tempAllocations.needs / 100)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <input 
                    className="w-full h-1 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary" 
                    max="100" min="0" type="range" 
                    value={tempAllocations.needs} 
                    onChange={(e) => handleSliderChange('needs', e.target.value)}
                  />
                </div>

                {/* Wants Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-[14px]">
                    <span className="font-semibold text-secondary">Lifestyle & Wants ({tempAllocations.wants}%)</span>
                    <span className="text-on-surface-variant">
                      RM {(parseFloat(tempSalary) * (tempAllocations.wants / 100)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <input 
                    className="w-full h-1 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary" 
                    max="100" min="0" type="range" 
                    value={tempAllocations.wants} 
                    onChange={(e) => handleSliderChange('wants', e.target.value)}
                  />
                </div>

                {/* Savings Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-[14px]">
                    <span className="font-semibold text-secondary">Future Savings ({tempAllocations.savings}%)</span>
                    <span className="text-on-surface-variant">
                      RM {(parseFloat(tempSalary) * (tempAllocations.savings / 100)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <input 
                    className="w-full h-1 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary" 
                    max="100" min="0" type="range" 
                    value={tempAllocations.savings} 
                    onChange={(e) => handleSliderChange('savings', e.target.value)}
                  />
                </div>
              </div>

              {/* Status and Warning */}
              <div className={`p-4 rounded-xl text-center text-[13px] border ${
                isAllocationValid ? 'border-primary/20 bg-primary/5 text-secondary' : 'border-error/20 bg-error/5 text-error'
              }`}>
                Total Allocated: <span className="font-bold">{totalAllocatedPct}%</span>
                {!isAllocationValid && (
                  <p className="mt-1 text-[11px] opacity-80">
                    Allocations must sum to exactly 100% (currently {totalAllocatedPct < 100 ? `${100 - totalAllocatedPct}% unallocated` : `${totalAllocatedPct - 100}% over-allocated`}).
                  </p>
                )}
              </div>

              <div className="flex gap-4">
                <button 
                  className="flex-1 py-4 rounded-xl border border-white/10 hover:bg-white/5 text-[12px] font-bold tracking-widest text-secondary active:scale-[0.97] transition-all uppercase"
                  onClick={() => setOnboardingStep(1)}
                >
                  Back
                </button>
                <button 
                  disabled={!isAllocationValid}
                  className={`flex-1 py-4 rounded-xl font-bold text-[12px] tracking-widest transition-all uppercase text-white ${
                    isAllocationValid ? 'burgundy-gradient burgundy-glow active:scale-[0.97] cursor-pointer' : 'bg-white/10 cursor-not-allowed opacity-50'
                  }`}
                  onClick={handleCompleteOnboarding}
                >
                  Unlock Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    );
  }

  // Dashboard Page Content (if salary is set)
  let currentOffset = 0;
  return (
    <main className="mt-24 px-[20px] max-w-[1200px] mx-auto space-y-16 pb-12">
      {/* Summary Bento Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="glass-card rounded-xl p-6 relative overflow-hidden group inner-glow">
          <div className="absolute top-0 left-0 w-1 h-full bg-secondary"></div>
          <div className="flex justify-between items-start mb-4">
            <span className="text-[12px] font-semibold tracking-wider text-on-surface-variant uppercase">Total Income</span>
            <span className="material-symbols-outlined text-secondary">arrow_upward</span>
          </div>
          <div className="text-2xl md:text-3xl font-bold text-secondary">
            RM {totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2 text-[14px] text-on-surface-variant opacity-60">+12.5% from last month</div>
        </div>

        {/* Total Expenses */}
        <div className="glass-card rounded-xl p-6 relative overflow-hidden group inner-glow">
          <div className="absolute top-0 left-0 w-1 h-full bg-error"></div>
          <div className="flex justify-between items-start mb-4">
            <span className="text-[12px] font-semibold tracking-wider text-on-surface-variant uppercase">Total Expenses</span>
            <span className="material-symbols-outlined text-error">arrow_downward</span>
          </div>
          <div className="text-2xl md:text-3xl font-bold text-error">
            RM {totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2 text-[14px] text-on-surface-variant opacity-60">Within planned budget</div>
        </div>

        {/* Tabung Balance */}
        <div className="glass-card rounded-xl p-6 relative overflow-hidden group inner-glow">
          <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
          <div className="flex justify-between items-start mb-4">
            <span className="text-[12px] font-semibold tracking-wider text-on-surface-variant uppercase">Tabung Balance</span>
            <span className="material-symbols-outlined text-primary">account_balance_wallet</span>
          </div>
          <div className="text-2xl md:text-3xl font-bold text-primary">
            RM {tabungBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2 text-[14px] text-on-surface-variant opacity-60">Mindful saving active</div>
        </div>

        {/* Available Balance */}
        <div className="glass-card rounded-xl p-6 relative overflow-hidden group inner-glow">
          <div className="absolute top-0 left-0 w-1 h-full bg-primary-light"></div>
          <div className="flex justify-between items-start mb-4">
            <span className="text-[12px] font-semibold tracking-wider text-on-surface-variant uppercase">Available Balance</span>
            <span className="material-symbols-outlined text-primary-light">account_balance</span>
          </div>
          <div className="text-2xl md:text-3xl font-bold text-primary-light">
            RM {availableBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2 text-[14px] text-on-surface-variant opacity-60">Remaining from this month's salary</div>
        </div>
      </section>

      {/* Visualization Section */}
      <section className="glass-card rounded-xl p-6 flex flex-col md:flex-row items-center gap-10 inner-glow">
        <div className="relative w-64 h-64 flex-shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background Circle */}
            <circle cx="50" cy="50" fill="transparent" r="40" stroke="#1C1C1C" strokeWidth="8"></circle>
            
            {/* Donut Chart Segments */}
            {categories.map((cat) => {
              const dashArray = `${(cat.percent / 100) * circumference} ${circumference}`;
              const dashOffset = -currentOffset;
              currentOffset += (cat.percent / 100) * circumference;

              return (
                <circle
                  key={cat.name}
                  className="transition-all duration-500 ease-in-out"
                  cx="50"
                  cy="50"
                  fill="transparent"
                  r="40"
                  stroke={cat.stroke}
                  strokeWidth="8"
                  strokeDasharray={dashArray}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                ></circle>
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[12px] font-semibold tracking-wider text-on-surface-variant opacity-60 uppercase">TOP SPEND</span>
            <span className="text-xl font-semibold text-primary">{topCategory ? topCategory.name : '—'}</span>
            <span className="text-[14px] font-semibold text-secondary">{topCategory ? `${topCategory.percent}%` : '0%'}</span>
          </div>
        </div>

        <div className="flex-grow w-full space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-2 text-secondary">Spending Categories</h2>
            <p className="text-[14px] text-on-surface-variant">A refined breakdown of your monthly distribution.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {categories.map((cat) => (
              <div className="flex items-center gap-3" key={cat.name}>
                <div className={`w-3 h-3 rounded-full ${cat.color}`}></div>
                <div className="flex flex-col">
                  <span className="text-[12px] font-semibold uppercase tracking-wider">{cat.name}</span>
                  <span className="text-[14px] text-on-surface-variant">
                    RM {cat.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-white/5">
            <Link href="/ledger" className="block w-full py-3 px-4 rounded-xl border border-outline hover:bg-white/5 transition-colors text-[12px] font-semibold tracking-widest uppercase text-center">
              View Detailed Ledger
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Ledger Entries */}
      <section className="space-y-4">
        <h3 className="text-xl font-semibold text-secondary">Ledger Entries</h3>
        <div className="space-y-4">
          {recentEntries.map((entry) => {
            const isNegative = entry.amount < 0;
            return (
              <div 
                key={entry.id} 
                className="glass-card p-4 rounded-xl flex justify-between items-center group hover:bg-surface-container-high transition-colors cursor-pointer inner-glow"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined">
                      {entry.icon || 'payments'}
                    </span>
                  </div>
                  <div>
                    <div className="text-lg font-medium text-secondary">{entry.title}</div>
                    <div className="text-[14px] text-on-surface-variant">
                      {entry.category} • {entry.date}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-xl font-semibold ${isNegative ? 'text-secondary' : 'text-primary-light'}`}>
                    {isNegative ? '-' : '+'}RM {Math.abs(entry.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-[14px] text-on-surface-variant">
                    {entry.category === 'Income' ? 'Main Account' : 'Tabung Basic'}
                  </div>
                </div>
              </div>
            );
          })}
          {recentEntries.length === 0 && (
            <div className="text-center py-8 text-on-surface-variant text-[14px]">
              No transactions logged yet. Add your salary or transfer to savings goals to see ledger entries.
            </div>
          )}
        </div>
      </section>

      {/* Floating Action Button */}
      <button 
        onClick={() => setIsAddTransactionOpen(true)}
        className="fixed right-6 bottom-28 w-16 h-16 burgundy-gradient rounded-full shadow-2xl flex items-center justify-center z-50 hover:scale-105 active:scale-95 transition-all duration-300 group burgundy-glow cursor-pointer"
      >
        <span className="material-symbols-outlined text-white text-3xl font-bold group-hover:rotate-90 transition-transform duration-300">
          add
        </span>
        <div className="absolute inset-0 rounded-full bg-white/10 blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
      </button>

      {/* Add Transaction Modal */}
      {isAddTransactionOpen && (
        <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-6">
          <div className="glass-card w-full max-w-md rounded-2xl p-8 shadow-2xl relative inner-glow">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl md:text-2xl font-bold text-secondary">Log Transaction</h3>
              <button 
                className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer" 
                onClick={() => setIsAddTransactionOpen(false)}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Description Input */}
              <div className="space-y-2">
                <label className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider block">
                  Description
                </label>
                <input 
                  className="w-full bg-transparent border-b border-white/10 pb-2 text-secondary focus:outline-none focus:border-primary transition-colors text-lg"
                  type="text" 
                  placeholder="e.g. Starbucks, Bistro Dinner"
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                />
              </div>

              {/* Type Toggle */}
              <div className="space-y-2">
                <label className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider block">
                  Type
                </label>
                <div className="flex gap-2">
                  <button 
                    className={`flex-1 py-2.5 rounded-lg text-[12px] font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                      txType === 'expense' 
                        ? 'bg-primary/20 border-primary text-primary font-bold' 
                        : 'bg-white/5 border-white/10 text-on-surface-variant hover:border-white/20'
                    }`}
                    onClick={() => {
                      setTxType('expense');
                      setTxCategory('Food');
                    }}
                  >
                    Expense
                  </button>
                  <button 
                    className={`flex-1 py-2.5 rounded-lg text-[12px] font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                      txType === 'income' 
                        ? 'bg-primary/20 border-primary text-primary font-bold' 
                        : 'bg-white/5 border-white/10 text-on-surface-variant hover:border-white/20'
                    }`}
                    onClick={() => {
                      setTxType('income');
                      setTxCategory('Income');
                    }}
                  >
                    Income
                  </button>
                </div>
              </div>

              {/* Category Selector */}
              <div className="space-y-2">
                <label className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider block">
                  Category
                </label>
                {txType === 'expense' ? (
                  <div className="grid grid-cols-2 gap-2">
                    {['Food', 'Transport', 'Utilities', 'Entertainment', 'Commitments', 'Investment'].map((cat) => (
                      <button 
                        key={cat}
                        className={`py-2 rounded-lg text-[12px] font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                          txCategory === cat 
                            ? 'bg-primary/20 border-primary text-primary font-bold' 
                            : 'bg-white/5 border-white/10 text-on-surface-variant hover:border-white/20'
                        }`}
                        onClick={() => setTxCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {['Income'].map((cat) => (
                      <button 
                        key={cat}
                        className={`py-2 rounded-lg text-[12px] font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                          txCategory === cat 
                            ? 'bg-primary/20 border-primary text-primary font-bold' 
                            : 'bg-white/5 border-white/10 text-on-surface-variant hover:border-white/20'
                        }`}
                        onClick={() => setTxCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Amount Input */}
              <div className="space-y-2">
                <label className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider block">
                  Amount (MYR)
                </label>
                <div className="flex items-baseline gap-2 border-b border-white/10 py-1 focus-within:border-primary transition-colors">
                  <span className="text-primary text-2xl font-semibold">RM</span>
                  <input 
                    className="bg-transparent border-none p-0 text-2xl font-semibold text-secondary w-full focus:ring-0 placeholder:text-white/10 focus:outline-none" 
                    placeholder="0.00" 
                    type="number"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                  />
                </div>
              </div>

              {/* Allocation Warning */}
              {txType === 'expense' && currentBucket && (
                <div className={`p-4 rounded-xl border text-[12px] transition-colors ${exceedsAllocation ? 'bg-error/10 border-error/20 text-error' : 'bg-white/5 border-white/10 text-on-surface-variant'}`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold uppercase tracking-wider">{currentBucket.bucketName}</span>
                    <span>{currentBucket.bucketAllocPercent}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Remaining</span>
                    <span className="font-semibold text-[14px]">RM {currentBucket.bucketRemaining.toLocaleString('en-US', { minimumFractionDigits: 2 })} / RM {currentBucket.bucketLimit.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                  {exceedsAllocation && (
                    <div className="mt-2 flex items-start gap-1 font-semibold">
                      <span className="material-symbols-outlined text-[14px]">warning</span>
                      <span>This exceeds your allocated budget.</span>
                    </div>
                  )}
                </div>
              )}

              <button 
                className="w-full mt-4 burgundy-gradient text-white py-4 rounded-xl font-bold text-[12px] tracking-widest burgundy-glow active:scale-[0.97] transition-all uppercase cursor-pointer"
                onClick={handleAddTxSubmit}
              >
                Log Transaction
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
