import { useState, useMemo } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import {
    Plus, Search, Filter, ArrowUpDown, Edit2, Trash2,
    ArrowUpRight, ArrowDownRight, DatabaseBackup, Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TransactionsPage() {
    // Global State and Actions from Zustand
    const transactions = useFinanceStore((state) => state.transactions);
    const currentRole = useFinanceStore((state) => state.currentRole);
    const searchTerm = useFinanceStore((state) => state.searchTerm);
    const filterType = useFinanceStore((state) => state.filterType);
    const setSearchTerm = useFinanceStore((state) => state.setSearchTerm);
    const setFilterType = useFinanceStore((state) => state.setFilterType);
    const addTransaction = useFinanceStore((state) => state.addTransaction);
    const editTransaction = useFinanceStore((state) => state.editTransaction);
    const deleteTransaction = useFinanceStore((state) => state.deleteTransaction);

    // Local State for UI
    const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTx, setEditingTx] = useState(null); // When not null, we are editing
    const [formData, setFormData] = useState({
        type: 'expense',
        category: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: ''
    });

    // transaction type names
    const transactionTypes = [
        { key: 'all', label: 'All', color: 'text-primary' },
        { key: 'income', label: 'Income', color: 'text-success' },
        { key: 'expense', label: 'Expense', color: 'text-error' }
    ]

    // table header names
    const tableHeaders = [
        { key: 'date', label: 'Date', width: 'w-32', align: '' },
        { key: null, label: 'Type', width: 'w-32', align: '' },
        { key: 'category', label: 'Category', width: 'w-48', align: '' },
        { key: null, label: 'Description', width: '', align: '' },
        { key: 'amount', label: 'Amount', width: 'w-32', align: 'justify-end' }
    ]

    // Data processing: Filter and then Sort
    const filteredAndSortedTransactions = useMemo(() => {
        let result = [...transactions];

        // Apply exact type filter
        if (filterType !== 'all') {
            result = result.filter(tx => tx.type === filterType);
        }

        // Apply text search on category & description
        if (searchTerm) {
            const lower = searchTerm.toLowerCase();
            result = result.filter(tx =>
                (tx.description && tx.description.toLowerCase().includes(lower)) ||
                (tx.category && tx.category.toLowerCase().includes(lower))
            );
        }

        // Apply Sorting logic
        result.sort((a, b) => {
            let aVal = a[sortConfig.key];
            let bVal = b[sortConfig.key];

            if (sortConfig.key === 'amount') {
                aVal = Number(aVal);
                bVal = Number(bVal);
            } else if (sortConfig.key === 'date') {
                aVal = new Date(aVal).getTime();
                bVal = new Date(bVal).getTime();
            } else {
                aVal = String(aVal).toLowerCase();
                bVal = String(bVal).toLowerCase();
            }

            if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
    }, [transactions, filterType, searchTerm, sortConfig]);

    const handleSort = (key) => {
        setSortConfig(current => ({
            key,
            direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    // --- Handlers for Add/Edit Modal ---
    const handleOpenModal = (tx = null) => {
        if (tx) {
            setEditingTx(tx);
            setFormData({
                type: tx.type,
                category: tx.category,
                amount: tx.amount,
                date: tx.date,
                description: tx.description
            });
        } else {
            setEditingTx(null);
            setFormData({
                type: 'expense',
                category: '',
                amount: '',
                date: new Date().toISOString().split('T')[0],
                description: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTx(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = {
            ...formData,
            amount: Number(formData.amount)
        };

        if (editingTx) {
            editTransaction(editingTx.id, payload);
        } else {
            addTransaction(payload);
        }
        handleCloseModal();
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you certain you wish to delete this transaction permanently?')) {
            deleteTransaction(id);
        }
    };

    const handleExportCSV = () => {
        // Headers
        const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
        
        // Create rows from currently filtered and sorted transactions
        const csvRows = filteredAndSortedTransactions.map(tx => {
            
            return `"${tx.date}","${(tx.description || '').replace(/"/g, '""')}","${tx.category}","${tx.type}","${tx.amount}"`;
        });
        
        const csvString = [headers.join(','), ...csvRows].join('\n');
        
        //  Blob and trigger the download using a hidden anchor element
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.setAttribute('download', `transactions_${new Date().toISOString().split('T')[0]}.csv`);
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const isAdmin = currentRole === 'admin';

    return (
        <div className="space-y-6">

            {/* 1. Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-2">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Transactions</h2>
                    <p className="text-base-content/60 mt-1">Manage, search, and view your detailed financial history.</p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={handleExportCSV}
                        className="btn btn-outline border-base-300 hover:bg-base-200 rounded-xl transition-all font-semibold px-4"
                        title="Export current view to CSV"
                    >
                        <Download size={18} className="stroke-[2.5]" />
                        <span className="hidden sm:inline">Export</span>
                    </button>

                    {isAdmin ? (
                        <button
                            onClick={() => handleOpenModal()}
                            className="btn btn-primary rounded-xl shadow-md hover:shadow-lg shadow-primary/20 transition-all font-semibold px-5"
                        >
                            <Plus size={20} className="stroke-[2.5]" />
                            <span className="hidden sm:inline">New</span> Transaction
                        </button>
                    ) : (
                        <div className="badge badge-warning badge-soft py-3 px-4 gap-2 border border-warning/20">
                            <DatabaseBackup size={14} /> Read Only
                        </div>
                    )}
                </div>
            </div>

            {/* 2. Advanced Toolbar: Search & Filter */}
            <div className="bg-base-100 p-4 rounded-2xl shadow-sm border border-base-200/60 flex flex-col lg:flex-row gap-4 items-center justify-between">

                {/* Toggle Filtering */}
                <div className="bg-base-200/50 p-1 rounded-xl w-full lg:w-auto flex">
                    {transactionTypes.map(({ key, label, color }) => (
                        <button
                            key={key}
                            className={`flex-1 lg:flex-none px-6 py-2 rounded-lg text-sm font-semibold transition-all ${filterType === key
                                    ? `bg-base-100 shadow-sm ${color}`
                                    : 'text-base-content/60 hover:text-base-content'
                                }`}
                            onClick={() => setFilterType(key)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {/* Global Search */}
                <div className="relative w-full lg:w-96 group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-base-content/40 group-focus-within:text-primary transition-colors">
                        <Search size={18} strokeWidth={2.5} />
                    </div>
                    <input
                        type="text"
                        placeholder="Search descriptions or categories..."
                        className="input input-bordered w-full pl-12 rounded-xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all bg-base-100"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* 3. Enhanced Table Data Display */}
            <div className="card bg-base-100 shadow-md border border-base-200/60 overflow-hidden rounded-2xl">
                <div className="overflow-x-auto w-full">
                    <table className="table w-full">
                        {/* Table Header */}
                        <thead className="bg-base-200/50 text-base-content/80 text-sm border-b border-base-200">
                            <tr>
                                {tableHeaders.map((col) => (
                                    <th
                                        key={col.label}
                                        className={`${col.width} px-6 select-none font-bold tracking-wider uppercase text-xs ${col.align === 'justify-end' ? 'text-right' : ''}`}
                                    >
                                        {col.key ? (
                                            <div
                                                className={`flex items-center gap-2 ${col.align === 'justify-end' ? 'justify-end' : ''} cursor-pointer hover:bg-base-300/50 transition-colors`}
                                                onClick={() => handleSort(col.key)}
                                            >
                                                {col.label} <ArrowUpDown size={14} className="opacity-40" />
                                            </div>
                                        ) : (
                                            col.label
                                        )}
                                    </th>
                                ))}
                                {isAdmin && <th className="px-6 text-right w-24 select-none font-bold tracking-wider uppercase text-xs">Actions</th>}
                            </tr>
                        </thead>

                        {/* Table Body */}
                        <motion.tbody className="text-[15px]">
                            <AnimatePresence mode="popLayout">
                            {filteredAndSortedTransactions.length > 0 ? (
                                filteredAndSortedTransactions.map((tx, idx) => (
                                    <motion.tr 
                                        key={tx.id} 
                                        layout
                                        initial={{ opacity: 0, y: 15 }}
                                        animate={{ opacity: 1, y: 0, transition: { delay: Math.min(idx * 0.04, 0.4) } }}
                                        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                                        whileHover={{ scale: 1.01, zIndex: 10, transition: { duration: 0.2 } }}
                                        className="hover:bg-base-200/50 group border-b border-base-200/50 last:border-0 bg-base-100 relative z-0"
                                    >
                                        <td className="px-6 py-4">
                                            <span className="font-semibold text-base-content/80">
                                                {new Date(tx.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className={`badge badge-sm font-bold uppercase tracking-wider py-3 px-3 shadow-xs border-0 ${tx.type === 'income' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
                                                {tx.type === 'income' ? <ArrowUpRight size={14} className="mr-1 stroke-[2.5]" /> : <ArrowDownRight size={14} className="mr-1 stroke-[2.5]" />}
                                                {tx.type}
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="font-bold text-base-content">{tx.category}</div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="text-base-content/60 max-w-75 truncate" title={tx.description}>
                                                {tx.description || <span className="italic opacity-50">No description</span>}
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-right">
                                            <div className={`font-extrabold text-[1.1rem] tracking-tight ${tx.type === 'income' ? 'text-success' : 'text-base-content'}`}>
                                                {tx.type === 'income' ? '+' : '-'}${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </div>
                                        </td>

                                        {isAdmin && (
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-1 opacity-20 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                                                    <button onClick={() => handleOpenModal(tx)} className="btn btn-ghost btn-sm btn-square text-base-content/60 hover:text-primary hover:bg-primary/10 transition-colors" title="Edit">
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button onClick={() => handleDelete(tx.id)} className="btn btn-ghost btn-sm btn-square text-error/60 hover:text-error hover:bg-error/10 transition-colors" title="Delete">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </motion.tr>
                                ))
                            ) : (
                                <motion.tr 
                                    initial={{ opacity: 0 }} 
                                    animate={{ opacity: 1 }} 
                                    exit={{ opacity: 0 }}
                                >
                                    <td colSpan={isAdmin ? 6 : 5} className="text-center py-20 text-base-content/50 bg-base-100/50">
                                        <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                                            <div className="w-20 h-20 bg-base-200 rounded-full flex items-center justify-center mb-4">
                                                <Filter size={32} className="opacity-40" />
                                            </div>
                                            <p className="text-xl font-bold text-base-content mb-1">No transactions found</p>
                                            <p className="text-sm">We couldn't find anything matching your current filters or search terms. Please try adjusting them.</p>
                                            {(searchTerm || filterType !== 'all') && (
                                                <button
                                                    className="btn btn-sm btn-outline mt-4 rounded-full px-6"
                                                    onClick={() => { setSearchTerm(''); setFilterType('all'); }}
                                                >
                                                    Clear Filters
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </motion.tr>
                            )}
                            </AnimatePresence>
                        </motion.tbody>
                    </table>
                </div>
            </div>

            {/* 4. DaisyUI Glassmorphic Add/Edit Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="modal modal-open modal-bottom sm:modal-middle z-50">
                        {/* Modal Backdrop */}
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-base-content/20 backdrop-blur-sm -z-10 cursor-pointer"
                            onClick={handleCloseModal}
                        />

                        {/* Modal Box */}
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 15 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 10 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                            className="modal-box bg-base-100 border border-base-200 shadow-2xl p-0 overflow-hidden max-w-lg w-full rounded-3xl relative z-10"
                        >

                            {/* Modal Header */}
                            <div className="px-8 py-6 border-b border-base-200/50 bg-base-100/80 backdrop-blur sticky top-0 z-10 flex justify-between items-center">
                                <div>
                                    <h3 className="font-extrabold text-2xl tracking-tight">
                                        {editingTx ? 'Update Transaction' : 'New Transaction'}
                                    </h3>
                                    <p className="text-sm text-base-content/60 mt-1">
                                        {editingTx ? 'Modify the details of your record below.' : 'Add a new expense or income record.'}
                                    </p>
                                </div>
                                <motion.button whileTap={{ scale: 0.9 }} whileHover={{ rotate: 90 }} className="btn btn-circle btn-ghost btn-sm bg-base-200/50" onClick={handleCloseModal}>✕</motion.button>
                            </div>

                            {/* Modal Form */}
                            <form onSubmit={handleSubmit} className="p-8 space-y-6">

                            {/* Type Switcher */}
                            <div className="form-control w-full">
                                <label className="label pt-0">
                                    <span className="label-text font-bold text-base-content/80 text-xs uppercase tracking-wider">Transaction Type</span>
                                </label>
                                <div className="bg-base-200/60 p-1.5 rounded-xl flex gap-1 shadow-inner">
                                    {[
                                        { type: 'expense', label: 'Expense', icon: ArrowDownRight, color: 'text-error' },
                                        { type: 'income', label: 'Income', icon: ArrowUpRight, color: 'text-success' }
                                    ].map(({ type, label, icon: Icon, color }) => (
                                        <button
                                            key={type}
                                            type="button"
                                            className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${formData.type === type
                                                    ? `bg-base-100 shadow-sm ${color} ring-1 ring-base-300`
                                                    : 'text-base-content/50 hover:bg-base-200'
                                                }`}
                                            onClick={() => setFormData({ ...formData, type })}
                                        >
                                            <Icon size={16} className={formData.type === type ? 'stroke-3' : ''} />
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Date & Amount Grid */}
                            <div className="grid grid-cols-2 gap-5">
                                {[
                                    { label: 'Date', type: 'date', name: 'date', value: formData.date, required: true },
                                    { label: 'Amount', type: 'number', name: 'amount', value: formData.amount, required: true, min: '0.01', step: '0.01', placeholder: '0.00', prefix: '$' }
                                ].map((field) => (
                                    <div key={field.name} className="form-control w-full">
                                        <label className="label">
                                            <span className="label-text font-bold text-base-content/80 text-xs uppercase tracking-wider">{field.label}</span>
                                        </label>
                                        {field.prefix ? (
                                            <div className="relative group">
                                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none font-bold text-base-content/50 group-focus-within:text-primary transition-colors">
                                                    {field.prefix}
                                                </div>
                                                <input
                                                    type={field.type}
                                                    required={field.required}
                                                    min={field.min}
                                                    step={field.step}
                                                    placeholder={field.placeholder}
                                                    className="input input-bordered rounded-xl w-full pl-8 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-bold text-lg h-12"
                                                    value={field.value}
                                                    onChange={e => setFormData({ ...formData, [field.name]: e.target.value })}
                                                />
                                            </div>
                                        ) : (
                                            <input
                                                type={field.type}
                                                required={field.required}
                                                className="input input-bordered rounded-xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                                                value={field.value}
                                                onChange={e => setFormData({ ...formData, [field.name]: e.target.value })}
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Category */}
                            {[
                                { label: 'Category', name: 'category', required: true, placeholder: formData.type === 'expense' ? "e.g. Groceries, Rent, Utilities..." : "e.g. Salary, Freelance, ROI..." },
                                { label: 'Description (Optional)', name: 'description', required: false, placeholder: "Short description..." }
                            ].map((field) => (
                                <div key={field.name} className="form-control w-full">
                                    <label className="label">
                                        <span className="label-text font-bold text-base-content/80 text-xs uppercase tracking-wider">{field.label}</span>
                                    </label>
                                    <input
                                        type="text"
                                        required={field.required}
                                        placeholder={field.placeholder}
                                        className="input input-bordered rounded-xl w-full focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                                        value={formData[field.name]}
                                        onChange={e => setFormData({ ...formData, [field.name]: e.target.value })}
                                    />
                                </div>
                            ))}

                            {/* Footer Actions */}
                            <div className="mt-8 pt-4 flex justify-end gap-3 border-t border-base-200/60">
                                <motion.button whileTap={{ scale: 0.95 }} type="button" className="btn btn-ghost rounded-xl px-6 font-semibold" onClick={handleCloseModal}>Cancel</motion.button>
                                <motion.button whileTap={{ scale: 0.95 }} type="submit" className="btn btn-primary rounded-xl px-8 font-bold shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 transition-all">
                                    {editingTx ? 'Save Changes' : 'Add Transaction'}
                                </motion.button>
                            </div>

                        </form>
                    </motion.div>
                </div>
            )}
            </AnimatePresence>

        </div>
    );
}
