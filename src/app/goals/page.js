'use client';
import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';

export default function Goals() {
  const { goals, totalSaved, transferToGoal, addGoal, updateGoal } = useApp();
  
  // Modal state
  const [modalMode, setModalMode] = useState(null); // 'transfer', 'create', 'edit', or null
  const [selectedGoalId, setSelectedGoalId] = useState('');
  
  // Form states
  const [transferAmount, setTransferAmount] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalSubtitle, setGoalSubtitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalSaved, setGoalSaved] = useState('');

  const openTransferModal = (goalId = null) => {
    setSelectedGoalId(goalId || goals[0]?.id || '');
    setTransferAmount('');
    setModalMode('transfer');
  };

  const openCreateModal = () => {
    setGoalTitle('');
    setGoalSubtitle('');
    setGoalTarget('');
    setModalMode('create');
  };

  const openEditModal = (e, goal) => {
    e.stopPropagation();
    setSelectedGoalId(goal.id);
    setGoalTitle(goal.title);
    setGoalSubtitle(goal.subtitle || '');
    setGoalTarget(goal.target.toString());
    setGoalSaved(goal.saved.toString());
    setModalMode('edit');
  };

  const handleCloseModal = () => {
    setModalMode(null);
  };

  const handleSubmit = () => {
    if (modalMode === 'transfer') {
      const amount = parseFloat(transferAmount);
      if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid transfer amount.');
        return;
      }
      transferToGoal(selectedGoalId, amount);
    } else if (modalMode === 'create') {
      if (!goalTitle || !goalTarget) {
        alert('Please fill in all required goal fields (Title, Target).');
        return;
      }
      addGoal(goalTitle, goalSubtitle, goalTarget);
    } else if (modalMode === 'edit') {
      if (!goalTitle || !goalTarget || !goalSaved) {
        alert('Please fill in all required goal fields (Title, Target, Saved).');
        return;
      }
      updateGoal(selectedGoalId, goalTitle, goalSubtitle, goalTarget, goalSaved);
    }
    handleCloseModal();
  };

  return (
    <main className="pt-24 pb-32 px-[20px] max-w-[1200px] mx-auto">
      {/* Header Section */}
      <header className="mb-16">
        <div className="flex justify-between items-end mb-4">
          <div>
            <p className="text-[12px] font-semibold tracking-wider text-on-surface-variant mb-2 uppercase">SAVINGS OVERVIEW</p>
            <h2 className="text-2xl md:text-3xl font-bold text-secondary">Your Goals</h2>
          </div>
          <div className="text-right">
            <p className="text-[12px] font-semibold tracking-wider text-on-surface-variant mb-1 uppercase">TOTAL SAVED</p>
            <p className="text-xl font-bold text-primary">
              RM {totalSaved.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
        {/* Quick Action Button */}
        <button 
          className="w-full glass-card py-4 rounded-xl flex items-center justify-center gap-2 text-primary font-semibold text-[12px] tracking-widest border border-primary/20 hover:bg-primary/5 transition-all active:scale-[0.98]"
          onClick={() => openTransferModal()}
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          TRANSFER TO TABUNG
        </button>
      </header>

      {/* Bento Grid of Tabung Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {goals.map((goal) => {
          const isReached = goal.saved >= goal.target;
          const percent = Math.round((goal.saved / goal.target) * 100);

          // Render finished goal with full solid burgundy gradient
          if (isReached) {
            return (
              <div 
                key={goal.id} 
                className="burgundy-gradient p-6 rounded-xl flex flex-col justify-between h-64 group cursor-pointer burgundy-glow transition-all relative overflow-hidden"
                onClick={() => openTransferModal(goal.id)}
              >
                <div className="absolute inset-0 bg-white/5 opacity-20 pointer-events-none"></div>
                <div className="flex justify-between items-start relative z-10">
                  <div className="p-3 rounded-lg bg-white/20">
                    <span className="material-symbols-outlined text-white">check_circle</span>
                  </div>
                  <button onClick={(e) => openEditModal(e, goal)} className="z-20 cursor-pointer">
                    <span className="material-symbols-outlined text-white/60 opacity-0 group-hover:opacity-100 transition-opacity">
                      more_vert
                    </span>
                  </button>
                </div>
                <div className="relative z-10">
                  <div className="mb-2">
                    <span className="px-2 py-1 rounded-full bg-white/20 border border-white/30 text-[10px] font-semibold text-white tracking-widest uppercase">
                      GOAL REACHED
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">{goal.title}</h3>
                  <p className="text-[14px] text-white/80 mb-4">{goal.subtitle}</p>
                  <div className="flex justify-between text-[14px] font-semibold text-white tracking-wide mb-2">
                    <span>RM {goal.saved.toLocaleString()}</span>
                    <span className="text-white/60">/ RM {goal.target.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white" style={{ width: '100%' }}></div>
                  </div>
                </div>
              </div>
            );
          }

          // Otherwise render normal glass card
          return (
            <div 
              key={goal.id} 
              className="glass-card p-6 rounded-xl flex flex-col justify-between h-64 group cursor-pointer hover:border-primary/30 transition-all inner-glow"
              onClick={() => openTransferModal(goal.id)}
            >
              <div className="flex justify-between items-start">
                <div className="p-3 rounded-lg bg-surface-container-highest">
                  <span className="material-symbols-outlined text-primary">{goal.icon}</span>
                </div>
                <button onClick={(e) => openEditModal(e, goal)} className="z-20 cursor-pointer">
                  <span className="material-symbols-outlined text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity">
                    more_vert
                  </span>
                </button>
              </div>
              {goal.tag && (
                <div className="mt-2 mb-2">
                  <span className="px-2 py-0.5 rounded-full bg-primary/20 border border-primary/30 text-[10px] font-semibold text-primary tracking-widest uppercase">
                    {goal.tag}
                  </span>
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold text-secondary mb-1">{goal.title}</h3>
                <p className="text-[14px] text-on-surface-variant mb-4">{goal.subtitle}</p>
                <div className="flex justify-between text-[14px] font-semibold tracking-wide mb-2">
                  <span className="text-primary">RM {goal.saved.toLocaleString()}</span>
                  <span className="text-on-surface-variant">/ RM {goal.target.toLocaleString()}</span>
                </div>
                <div className="w-full h-1.5 bg-surface-container-lowest rounded-full overflow-hidden">
                  <div 
                    className="h-full burgundy-gradient burgundy-glow" 
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add New Goal Card */}
        <div 
          className="border-2 border-dashed border-white/10 p-6 rounded-xl flex flex-col items-center justify-center h-64 group cursor-pointer hover:border-primary/50 transition-all hover:bg-white/[0.02]"
          onClick={openCreateModal}
        >
          <div className="w-12 h-12 rounded-full flex items-center justify-center border border-white/10 mb-4 group-hover:scale-110 transition-transform">
            <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">
              add
            </span>
          </div>
          <p className="text-[12px] font-semibold text-on-surface-variant tracking-wider uppercase">CREATE NEW TABUNG</p>
        </div>
      </div>

      {/* Atmospheric Element */}
      <div className="mt-16 flex flex-col sm:flex-row items-start sm:items-center justify-between p-8 rounded-3xl overflow-hidden relative min-h-[160px] gap-6">
        <div className="absolute inset-0 bg-primary/5 -z-10"></div>
        <div className="relative z-10 space-y-2">
          <h4 className="text-lg font-bold text-primary">Smart Allocation</h4>
          <p className="max-w-md text-[14px] text-on-surface-variant">
            Your savings are currently earning 4.25% APY. Based on your spending, you could reach 'Europe Trip' 3 weeks early.
          </p>
        </div>
        <button className="relative z-10 px-6 py-3 rounded-full border border-primary text-primary font-semibold text-[12px] hover:bg-primary hover:text-white transition-all">
          OPTIMIZE
        </button>
      </div>

      {/* Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-6 transition-opacity duration-300">
          <div className="glass-card w-full max-w-md rounded-2xl p-8 transform transition-transform duration-300 shadow-2xl relative inner-glow max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl md:text-2xl font-bold text-secondary">
                {modalMode === 'transfer' ? 'Transfer to Tabung' : modalMode === 'create' ? 'Create New Tabung' : 'Edit Tabung'}
              </h3>
              <button className="text-on-surface-variant hover:text-primary transition-colors" onClick={handleCloseModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="space-y-8">
              {modalMode === 'transfer' && (
                <>
                  <div>
                    <label className="text-[12px] font-semibold text-on-surface-variant block mb-4 uppercase tracking-wider">
                      SELECT DESTINATION
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {goals.map((g) => (
                        <button 
                          key={g.id}
                          className={`px-4 py-2 rounded-full text-[12px] font-semibold uppercase tracking-wider transition-colors ${
                            selectedGoalId === g.id
                              ? 'bg-primary/20 border border-primary text-primary'
                              : 'bg-white/5 border border-white/10 text-on-surface-variant hover:border-white/20'
                          }`}
                          onClick={() => setSelectedGoalId(g.id)}
                        >
                          {g.title}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-[12px] font-semibold text-on-surface-variant block mb-4 uppercase tracking-wider">
                      AMOUNT
                    </label>
                    <div className="flex items-baseline gap-2 border-b border-white/10 py-2 focus-within:border-primary transition-colors">
                      <span className="text-primary text-3xl font-semibold">RM</span>
                      <input 
                        className="bg-transparent border-none p-0 text-3xl font-semibold text-secondary w-full focus:ring-0 placeholder:text-white/10 focus:outline-none" 
                        placeholder="0.00" 
                        type="number"
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(e.target.value)}
                      />
                    </div>
                    <div className="flex justify-between mt-2 text-[14px] text-on-surface-variant">
                      <span>Allocation Available</span>
                      <button 
                        className="text-primary hover:underline"
                        onClick={() => setTransferAmount('5000')}
                      >
                        Set RM 5,000
                      </button>
                    </div>
                  </div>
                </>
              )}

              {(modalMode === 'create' || modalMode === 'edit') && (
                <>
                  <div>
                    <label className="text-[12px] font-semibold text-on-surface-variant block mb-2 uppercase tracking-wider">
                      Tabung Name
                    </label>
                    <input 
                      className="bg-transparent border-b border-white/10 p-2 text-lg text-secondary w-full focus:border-primary focus:outline-none transition-colors" 
                      placeholder="e.g. Dream House" 
                      type="text"
                      value={goalTitle}
                      onChange={(e) => setGoalTitle(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-[12px] font-semibold text-on-surface-variant block mb-2 uppercase tracking-wider">
                      Tabung Subtitle (Optional)
                    </label>
                    <input 
                      className="bg-transparent border-b border-white/10 p-2 text-lg text-secondary w-full focus:border-primary focus:outline-none transition-colors" 
                      placeholder="e.g. For our marriage and honeymoon" 
                      type="text"
                      value={goalSubtitle}
                      onChange={(e) => setGoalSubtitle(e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="text-[12px] font-semibold text-on-surface-variant block mb-2 uppercase tracking-wider">
                      Target Amount (RM)
                    </label>
                    <input 
                      className="bg-transparent border-b border-white/10 p-2 text-lg text-secondary w-full focus:border-primary focus:outline-none transition-colors" 
                      placeholder="0.00" 
                      type="number"
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(e.target.value)}
                    />
                  </div>

                  {modalMode === 'edit' && (
                    <div>
                      <label className="text-[12px] font-semibold text-on-surface-variant block mb-2 uppercase tracking-wider">
                        Current Saved (RM)
                      </label>
                      <input 
                        className="bg-transparent border-b border-white/10 p-2 text-lg text-secondary w-full focus:border-primary focus:outline-none transition-colors" 
                        placeholder="0.00" 
                        type="number"
                        value={goalSaved}
                        onChange={(e) => setGoalSaved(e.target.value)}
                      />
                    </div>
                  )}
                </>
              )}
              
              <button 
                className="w-full burgundy-gradient text-white py-4 rounded-xl font-bold text-[12px] tracking-widest burgundy-glow active:scale-[0.97] transition-all uppercase"
                onClick={handleSubmit}
              >
                {modalMode === 'transfer' ? 'CONFIRM TRANSFER' : modalMode === 'create' ? 'CREATE TABUNG' : 'SAVE CHANGES'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
