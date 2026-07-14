'use client';
import React from 'react';
import { useApp } from '@/context/AppContext';

export default function Planner() {
  const { salary, setSalary, allocations, setAllocations } = useApp();

  const handleSalaryChange = (e) => {
    const val = e.target.value === '' ? null : parseFloat(e.target.value);
    setSalary(val);
  };

  const handleSliderChange = (target, value) => {
    const numericValue = parseInt(value) || 0;
    const newAllocations = {
      ...allocations,
      [target]: numericValue
    };
    setAllocations(newAllocations);
  };

  // Calculations
  const currentSalary = salary || 0;
  const needsAmount = (currentSalary * (allocations.needs / 100));
  const wantsAmount = (currentSalary * (allocations.wants / 100));
  const savingsAmount = (currentSalary * (allocations.savings / 100));
  
  const totalAllocatedPct = allocations.needs + allocations.wants + allocations.savings;
  const unallocatedAmount = currentSalary * ((100 - totalAllocatedPct) / 100);
  const dailySpend = wantsAmount / 30;

  const isOverAllocated = totalAllocatedPct > 100;

  return (
    <main className="pt-24 pb-32 px-[20px] max-w-[1200px] mx-auto space-y-16">
      {/* Monthly Salary Input Section */}
      <section className="space-y-6">
        <div className="flex flex-col space-y-2">
          <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-widest">Financial Foundation</span>
          <h2 className="text-2xl md:text-3xl font-bold text-secondary">Monthly Salary Input</h2>
        </div>
        
        <div className="glass-card inner-glow p-8 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[60px] rounded-full -mr-16 -mt-16"></div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-end gap-6">
            <div className="flex-1 space-y-2">
              <label className="text-[12px] font-semibold tracking-wider text-primary uppercase" htmlFor="salary-input">
                Amount (MYR)
              </label>
              <div className="relative">
                <span className="absolute left-0 bottom-3 text-primary text-3xl font-semibold">RM</span>
                <input 
                  className="w-full bg-transparent border-0 border-b border-white/10 pb-3 pl-12 text-3xl md:text-4xl font-semibold text-secondary focus:outline-none focus:border-primary transition-all appearance-none" 
                  id="salary-input" 
                  placeholder="0.00" 
                  type="number" 
                  value={salary === null ? '' : salary}
                  onChange={handleSalaryChange}
                />
              </div>
            </div>
            <div className="hidden md:block pb-4 text-on-surface-variant text-[14px] italic">
              Adjusting this updates your allocations in real-time.
            </div>
          </div>
        </div>
      </section>

      {/* Allocation Breakdown Section */}
      <section className="space-y-8">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-secondary">Allocation Strategy</h2>
            <p className="text-on-surface-variant text-[14px]">Optimized for 50/30/20 mindful distribution.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Needs Card */}
          <div className="glass-card inner-glow p-6 rounded-xl space-y-6 group">
            <div className="flex justify-between items-start">
              <div className="p-3 rounded-lg bg-surface-container-highest/50">
                <span className="material-symbols-outlined text-primary">home_work</span>
              </div>
              <span className="text-3xl font-bold text-primary/45 group-hover:text-primary transition-colors">
                {allocations.needs}%
              </span>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-secondary">Essential Needs</h3>
                <p className="text-on-surface-variant text-[14px] mt-1">Rent, Utilities, Insurance, Food.</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">Allocated</span>
                  <span className="text-secondary font-semibold text-lg">
                    RM {needsAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <input 
                  className="w-full h-1 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary" 
                  max="100" 
                  min="0" 
                  type="range" 
                  value={allocations.needs}
                  onChange={(e) => handleSliderChange('needs', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Wants Card */}
          <div className="glass-card inner-glow p-6 rounded-xl space-y-6 group">
            <div className="flex justify-between items-start">
              <div className="p-3 rounded-lg bg-surface-container-highest/50">
                <span className="material-symbols-outlined text-primary">redeem</span>
              </div>
              <span className="text-3xl font-bold text-primary/45 group-hover:text-primary transition-colors">
                {allocations.wants}%
              </span>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-secondary">Lifestyle & Wants</h3>
                <p className="text-on-surface-variant text-[14px] mt-1">Dining, Travel, Hobbies, Fashion.</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">Allocated</span>
                  <span className="text-secondary font-semibold text-lg">
                    RM {wantsAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <input 
                  className="w-full h-1 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary" 
                  max="100" 
                  min="0" 
                  type="range" 
                  value={allocations.wants}
                  onChange={(e) => handleSliderChange('wants', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Savings Card */}
          <div className="glass-card inner-glow p-6 rounded-xl space-y-6 group border-primary/20 bg-primary/5">
            <div className="flex justify-between items-start">
              <div className="p-3 rounded-lg bg-primary/10">
                <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  savings
                </span>
              </div>
              <span className="text-3xl font-bold text-primary">
                {allocations.savings}%
              </span>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-secondary">Future Savings</h3>
                <p className="text-on-surface-variant text-[14px] mt-1">Investing, Emergency, Retirement.</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">Allocated</span>
                  <span className="text-secondary font-semibold text-lg">
                    RM {savingsAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <input 
                  className="w-full h-1 bg-primary/20 rounded-lg appearance-none cursor-pointer accent-primary" 
                  max="100" 
                  min="0" 
                  type="range" 
                  value={allocations.savings}
                  onChange={(e) => handleSliderChange('savings', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Real-time Available to Spend */}
      <section className={`glass-card p-6 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-4 transition-colors duration-300 ${
        isOverAllocated ? 'border-error/45 bg-error/5' : 'border-primary/20 bg-primary/5'
      }`}>
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-full bg-primary/10">
            <span className="material-symbols-outlined text-primary">account_balance_wallet</span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-secondary">Zero-Based Budgeting</h3>
            <p className="text-on-surface-variant text-[14px]">Assign every dollar to a category.</p>
          </div>
        </div>
        <div className="text-center md:text-right">
          <span className={`text-[12px] font-semibold uppercase tracking-wider ${isOverAllocated ? 'text-error' : 'text-primary'}`}>
            {isOverAllocated ? 'Over-allocated' : 'Unallocated'}
          </span>
          <div className={`text-2xl font-bold ${isOverAllocated ? 'text-error' : 'text-secondary'}`}>
            {isOverAllocated ? `-${Math.abs(100 - totalAllocatedPct)}%` : `RM ${unallocatedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          </div>
        </div>
      </section>

      {/* Daily Liquidity card */}
      <section className="glass-card p-10 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-8 border-primary/10 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-2xl">
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-primary/5 blur-[100px] rounded-full"></div>
        </div>
        <div className="space-y-2 text-center md:text-left relative z-10">
          <span className="text-[12px] font-semibold text-primary tracking-[0.2em] uppercase">Daily Liquidity</span>
          <h2 className="text-2xl md:text-3xl text-secondary opacity-60 font-semibold">Available to Spend</h2>
          <p className="text-on-surface-variant text-[14px] max-w-xs">
            Your recommended daily budget after all automated allocations are satisfied.
          </p>
        </div>
        <div className="text-center md:text-right relative z-10">
          <div className={`text-4xl md:text-5xl font-bold tracking-tighter leading-none mb-2 ${isOverAllocated ? 'text-error' : 'text-secondary'}`}>
            RM {dailySpend >= 0 ? dailySpend.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
          </div>
          <span className="text-[12px] font-semibold text-on-surface-variant">per day / 30 day avg</span>
        </div>
      </section>

      {/* Reset App Data Section */}
      <section className="glass-card p-6 rounded-xl border border-error/20 bg-error/5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-full bg-error/10">
            <span className="material-symbols-outlined text-error">delete_forever</span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-secondary">Reset Application Data</h3>
            <p className="text-on-surface-variant text-[14px]">Clear all salaries, allocations, goals, and transaction logs to start fresh.</p>
          </div>
        </div>
        <button 
          onClick={() => {
            if (confirm("Are you sure you want to reset all data? This cannot be undone.")) {
              localStorage.clear();
              window.location.href = '/';
            }
          }}
          className="px-6 py-3 bg-error text-white font-bold text-[12px] tracking-widest rounded-xl hover:bg-error/80 active:scale-[0.97] transition-all uppercase cursor-pointer"
        >
          Reset App
        </button>
      </section>

      {/* Visual Context Image (Premium) */}
      <section className="rounded-2xl overflow-hidden h-64 w-full relative">
        <img 
          className="w-full h-full object-cover grayscale" 
          alt="Luxury office context" 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBAC8R6b4Xg5LPgx1W334V2fxFyoAPTDsH12fNxGeiC1CqehSiZSxiCTNg6dpdn3MDc7jEBkCzlcd5WtVcTHwA44iyKYKifBdo32o3vorECVIKwIRz50hPwcfcPwx961wk4TEZPvsmVEvNEfO6aVFw9NVJOPh9XS4bN1WUj-lzcmJDOyJKuKZwxZzeoCAZLq4pPvwI7MFTyqanotyQbceQj4iK-mbt3mOblYvdc6pxU6gWPArtHTkYQBw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex items-end p-8">
          <div className="space-y-1">
            <h4 className="text-lg md:text-xl font-bold text-secondary">Secure Financial Peace</h4>
            <p className="text-on-surface-variant text-[14px]">Your data is encrypted with enterprise-grade burgundy protocols.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
