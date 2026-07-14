'use client';
import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';

export default function Ledger() {
  const { ledger, updateTransaction } = useApp();
  const [filterType, setFilterType] = useState('all'); // 'all', 'income', 'expense'
  const [filterCategory, setFilterCategory] = useState('all'); // 'all', 'Dining', 'Lifestyle', etc.
  const [sortByAmount, setSortByAmount] = useState(false); // true/false

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editId, setEditId] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editType, setEditType] = useState('expense');

  const openEditModal = (item) => {
    setEditId(item.id);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditAmount(Math.abs(item.amount).toString());
    setEditType(item.type || (item.amount < 0 ? 'expense' : 'income'));
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditId('');
  };

  const handleUpdate = () => {
    if (!editTitle || !editAmount || !editCategory) {
      alert('Please fill in all fields');
      return;
    }
    updateTransaction(editId, editTitle, editCategory, editAmount, editType);
    closeEditModal();
  };

  // Get list of unique categories
  const categories = ['all', ...new Set(ledger.map(item => item.category))];

  // Filter items
  let filteredItems = ledger.filter((item) => {
    const matchesType = 
      filterType === 'all' || 
      (filterType === 'income' && item.type === 'income') ||
      (filterType === 'expense' && item.type === 'expense');

    const matchesCategory = 
      filterCategory === 'all' || 
      item.category === filterCategory;

    return matchesType && matchesCategory;
  });

  // Sort items if sort active
  if (sortByAmount) {
    filteredItems = [...filteredItems].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
  }

  // Group items by date
  const groupedItems = filteredItems.reduce((acc, item) => {
    const dateLabel = item.date;
    if (!acc[dateLabel]) {
      acc[dateLabel] = [];
    }
    acc[dateLabel].push(item);
    return acc;
  }, {});

  // Date label headers ordering helper
  const dateOrder = ['Today', 'Yesterday', 'Earlier'];

  return (
    <main className="pt-24 pb-32 px-[20px] max-w-[1200px] mx-auto">
      {/* Section: Filters */}
      <div className="flex items-center gap-4 mb-8 overflow-x-auto pb-2 no-scrollbar">
        {/* Type Filter */}
        <div className="flex gap-2">
          <button 
            className={`glass-card flex items-center gap-2 px-4 py-2.5 rounded-full text-[12px] font-semibold uppercase tracking-wider transition-all active:scale-95 ${
              filterType === 'all' ? 'bg-primary text-white border-primary' : 'text-on-surface-variant hover:text-primary/70'
            }`}
            onClick={() => setFilterType('all')}
          >
            All Types
          </button>
          <button 
            className={`glass-card flex items-center gap-2 px-4 py-2.5 rounded-full text-[12px] font-semibold uppercase tracking-wider transition-all active:scale-95 ${
              filterType === 'income' ? 'bg-primary text-white border-primary' : 'text-on-surface-variant hover:text-primary/70'
            }`}
            onClick={() => setFilterType('income')}
          >
            Money In
          </button>
          <button 
            className={`glass-card flex items-center gap-2 px-4 py-2.5 rounded-full text-[12px] font-semibold uppercase tracking-wider transition-all active:scale-95 ${
              filterType === 'expense' ? 'bg-primary text-white border-primary' : 'text-on-surface-variant hover:text-primary/70'
            }`}
            onClick={() => setFilterType('expense')}
          >
            Money Out
          </button>
        </div>

        <div className="h-6 w-px bg-white/10"></div>

        {/* Amount Sort */}
        <button 
          className={`glass-card flex items-center gap-2 px-4 py-2.5 rounded-full text-[12px] font-semibold uppercase tracking-wider transition-all active:scale-95 ${
            sortByAmount ? 'bg-primary text-white border-primary' : 'text-on-surface-variant hover:text-primary/70'
          }`}
          onClick={() => setSortByAmount(!sortByAmount)}
        >
          <span className="material-symbols-outlined text-[18px]">filter_list</span>
          <span>Sort by High Value</span>
        </button>

        <div className="h-6 w-px bg-white/10"></div>

        {/* Category Select */}
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider whitespace-nowrap">Category:</span>
          <select 
            className="bg-[#1C1C1C] border border-white/10 rounded-full px-4 py-2 text-[12px] font-semibold uppercase tracking-wider text-secondary focus:outline-none focus:border-primary cursor-pointer"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Ledger Content */}
      <div className="space-y-12">
        {/* Render groups based on pre-defined sort helper order, or keys */}
        {dateOrder.map((dateKey) => {
          const items = groupedItems[dateKey];
          if (!items || items.length === 0) return null;

          return (
            <section key={dateKey}>
              <h2 className="text-[12px] font-semibold text-outline mb-4 uppercase tracking-[0.2em]">
                {dateKey === 'Today' ? 'Today, Oct 24' : dateKey === 'Yesterday' ? 'Yesterday, Oct 23' : 'Earlier'}
              </h2>
              <div className="space-y-4">
                {items.map((item) => {
                  const isNegative = item.amount < 0;
                  return (
                    <div 
                      key={item.id} 
                      className="glass-card inner-glow p-6 rounded-xl flex justify-between items-center group hover:bg-surface-container-low transition-colors duration-300"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined">
                            {item.icon || 'payments'}
                          </span>
                        </div>
                        <div>
                          <p className="text-lg font-medium text-secondary">{item.title}</p>
                          <p className="text-[14px] text-outline mt-0.5">
                            {item.category} • {item.time}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-center">
                        <div className="text-right">
                          <p className="text-lg font-semibold text-secondary">
                            {isNegative ? '-' : '+'}RM {Math.abs(item.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </p>
                          <span className={`inline-block mt-1 px-3 py-0.5 rounded-full font-semibold text-[10px] tracking-wider uppercase ${
                            isNegative 
                              ? 'bg-primary/10 text-primary' 
                              : 'bg-white/10 text-secondary'
                          }`}>
                            {isNegative ? 'Money Out' : 'Money In'}
                          </span>
                        </div>
                        {item.title !== 'Monthly Salary' && (
                          <button 
                            onClick={() => openEditModal(item)}
                            className="mt-3 text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1 opacity-0 group-hover:opacity-100"
                          >
                            <span className="material-symbols-outlined text-[16px]">edit</span>
                            <span className="text-[10px] font-bold uppercase tracking-wider">EDIT</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {filteredItems.length === 0 && (
          <div className="text-center py-20 text-on-surface-variant font-medium text-lg">
            No transactions match the selected filters.
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-6 transition-opacity duration-300">
          <div className="glass-card w-full max-w-md rounded-2xl p-8 transform transition-transform duration-300 shadow-2xl relative inner-glow">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl md:text-2xl font-bold text-secondary">Edit Transaction</h3>
              <button className="text-on-surface-variant hover:text-primary transition-colors" onClick={closeEditModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="text-[12px] font-semibold text-on-surface-variant block mb-2 uppercase tracking-wider">Title</label>
                <input 
                  className="bg-transparent border-b border-white/10 p-2 text-lg text-secondary w-full focus:border-primary focus:outline-none transition-colors" 
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="text-[12px] font-semibold text-on-surface-variant block mb-2 uppercase tracking-wider">Amount (RM)</label>
                <input 
                  className="bg-transparent border-b border-white/10 p-2 text-lg text-secondary w-full focus:border-primary focus:outline-none transition-colors" 
                  type="number"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                />
              </div>

              <div>
                <label className="text-[12px] font-semibold text-on-surface-variant block mb-2 uppercase tracking-wider">Category</label>
                <select 
                  className="bg-surface-container border-b border-white/10 p-2 text-lg text-secondary w-full focus:border-primary focus:outline-none transition-colors"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                >
                  <option value="Food">Food</option>
                  <option value="Transport">Transport</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Commitments">Commitments</option>
                  <option value="Savings">Savings</option>
                  <option value="Investment">Investment</option>
                  <option value="Income">Income</option>
                </select>
              </div>
              
              <button 
                className="w-full burgundy-gradient text-white py-4 rounded-xl font-bold text-[12px] tracking-widest burgundy-glow active:scale-[0.97] transition-all uppercase mt-4"
                onClick={handleUpdate}
              >
                SAVE CHANGES
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
