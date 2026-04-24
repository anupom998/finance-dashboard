import { create } from 'zustand';

// dummy transactions data
const initialTransactions = [
  { id: 1, type: 'income', category: 'Salary', amount: 5000, date: '2026-04-01', description: 'Monthly Salary' },
  { id: 2, type: 'expense', category: 'Rent', amount: 1200, date: '2026-04-02', description: 'Apartment Rent' },
  { id: 3, type: 'expense', category: 'Food', amount: 300, date: '2026-04-03', description: 'Groceries' },
  { id: 4, type: 'expense', category: 'Utilities', amount: 150, date: '2026-04-03', description: 'Electricity and Internet' },
  { id: 5, type: 'income', category: 'Freelance', amount: 800, date: '2026-04-05', description: 'Web Design Project' },
  { id: 6, type: 'expense', category: 'Entertainment', amount: 120, date: '2026-04-06', description: 'Movie Tickets' },
];

const loadTransactions = () => {
  const saved = localStorage.getItem('finance-transactions');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return initialTransactions;
    }
  }
  return initialTransactions;
};

const loadRole = () => {
  return localStorage.getItem('finance-role') || 'viewer';
};

export const useFinanceStore = create((set) => ({
  // State
  transactions: loadTransactions(),
  currentRole: loadRole(), // 'viewer' or 'admin'
  searchTerm: '',
  filterType: 'all', // 'all', 'income', 'expense'
  theme: localStorage.getItem('finance-theme') || 'light',

  // Actions
  toggleTheme: () => set((state) => {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('finance-theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    return { theme: newTheme };
  }),
  setRole: (role) => set(() => {
    localStorage.setItem('finance-role', role);
    return { currentRole: role };
  }),
  setSearchTerm: (term) => set({ searchTerm: term }),
  setFilterType: (type) => set({ filterType: type }),

  addTransaction: (transaction) => set((state) => {
    const updatedTransactions = [...state.transactions, { ...transaction, id: Date.now() }];
    localStorage.setItem('finance-transactions', JSON.stringify(updatedTransactions));
    return { transactions: updatedTransactions };
  }),
  
  editTransaction: (id, updatedTx) => set((state) => {
    const updatedTransactions = state.transactions.map((tx) => (tx.id === id ? { ...tx, ...updatedTx } : tx));
    localStorage.setItem('finance-transactions', JSON.stringify(updatedTransactions));
    return { transactions: updatedTransactions };
  }),

  deleteTransaction: (id) => set((state) => {
    const updatedTransactions = state.transactions.filter((tx) => tx.id !== id);
    localStorage.setItem('finance-transactions', JSON.stringify(updatedTransactions));
    return { transactions: updatedTransactions };
  }),
}));

// Initialize theme on application load
document.documentElement.setAttribute('data-theme', useFinanceStore.getState().theme);
