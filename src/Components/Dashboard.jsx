import { useMemo } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { Wallet, TrendingUp, TrendingDown, PieChart as PieChartIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import Card from './Card';

export default function DashboardPage() {
    const transactions = useFinanceStore((state) => state.transactions);

    // Calculate summary metrics using memo for performance
    const { totalIncome, totalExpense, balance } = useMemo(() => {
        let income = 0;
        let expense = 0;
        transactions.forEach(tx => {
            if (tx.type === 'income') income += tx.amount;
            else if (tx.type === 'expense') expense += tx.amount;
        });
        return { totalIncome: income, totalExpense: expense, balance: income - expense };
    }, [transactions]);

    //balance data
    const balanceData = useMemo(() => {
        // Sorting transactions 
        const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
        let currentBalance = 0;
        return sorted.map(tx => {
            currentBalance += tx.type === 'income' ? tx.amount : -tx.amount;
            return {
                date: tx.date,
                balance: currentBalance,
            };
        });
    }, [transactions]);

    // Generate aggregated data for Spending by Category (Pie Chart)
    const categoryData = useMemo(() => {
        const expenses = transactions.filter(tx => tx.type === 'expense');
        const grouped = expenses.reduce((acc, tx) => {
            acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
            return acc;
        }, {});
        return Object.entries(grouped).map(([name, value]) => ({ name, value }));
    }, [transactions]);

    // modern color palette for the pie chart
    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

    return (
        <div className="space-y-6">

            {/* Title of report type */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Overview</h2>
                    <p className="text-base-content/60 mt-1">Here is a summary of your financial activity.</p>
                </div>
            </div>

            {/* Summary Cards */}
            <motion.div 
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
                initial="hidden"
                animate="show"
                variants={{
                    hidden: {},
                    show: {
                        transition: { staggerChildren: 0.1 }
                    }
                }}
            >

                {/* Total Balance Card */}
                <Card
                    title="Total Balance"
                    balance={balance.toLocaleString()}
                    icon={<Wallet size={28} />}
                />

                {/* Total Income Card */}
                <Card
                    title="Total Income"
                    balance={totalIncome.toLocaleString()}
                    icon={<TrendingUp size={28} />}
                />

                {/* Total Expenses Card */}
                <Card
                    title="Total Expenses"
                    balance={totalExpense.toLocaleString()}
                    icon={<TrendingDown size={28} />}
                />

            </motion.div>

            {/* Charts Section */}
            <motion.div 
                className="grid grid-cols-1 lg:grid-cols-5 gap-6"
                initial="hidden"
                animate="show"
                variants={{
                    hidden: {},
                    show: { transition: { staggerChildren: 0.15, delayChildren: 0.2 } }
                }}
            >

                {/* Balance Trend Line Chart */}
                <motion.div 
                    variants={{
                        hidden: { opacity: 0, scale: 0.95, y: 15 },
                        show: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 250, damping: 25 } }
                    }}
                    className="card bg-base-100 shadow-sm border border-base-200/60 lg:col-span-3 hover:shadow-md transition-shadow relative z-0 hover:z-10"
                >
                    <div className="card-body p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="card-title text-xl font-bold">Balance Trend</h2>
                        </div>
                        <div className="h-80 w-full -ml-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={balanceData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="opacity-10" />
                                    <XAxis
                                        dataKey="date"
                                        stroke="currentColor"
                                        className="text-base-content/50 text-xs"
                                        axisLine={false}
                                        tickLine={false}
                                        dy={10}
                                        tickFormatter={(val) => {
                                            const d = new Date(val);
                                            return `${d.getMonth() + 1}/${d.getDate()}`;
                                        }}
                                    />
                                    <YAxis
                                        stroke="currentColor"
                                        className="text-base-content/50 text-xs"
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(value) => `$${value}`}
                                    />
                                    <RechartsTooltip
                                        cursor={{ stroke: 'currentColor', strokeWidth: 1, strokeDasharray: '3 3', opacity: 0.2 }}
                                        contentStyle={{ backgroundColor: 'oklch(var(--b1))', borderColor: 'oklch(var(--b3))', borderRadius: '12px', color: 'oklch(var(--bc))', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="balance"
                                        stroke="oklch(var(--p))"
                                        strokeWidth={4}
                                        dot={{ r: 4, fill: 'oklch(var(--p))', strokeWidth: 0 }}
                                        activeDot={{ r: 6, stroke: 'oklch(var(--b1))', strokeWidth: 2 }}
                                        animationDuration={1500}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </motion.div>

                {/* Expenses by Category Pie Chart */}
                <motion.div 
                    variants={{
                        hidden: { opacity: 0, scale: 0.95, y: 15 },
                        show: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 250, damping: 25 } }
                    }}
                    className="card bg-base-100 shadow-sm border border-base-200/60 lg:col-span-2 hover:shadow-md transition-shadow relative z-0 hover:z-10"
                >
                    <div className="card-body p-6">
                        <h2 className="card-title text-xl font-bold mb-6">Spending Category</h2>
                        <div className="h-80 w-full flex items-center justify-center">
                            {categoryData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categoryData}
                                            cx="50%"
                                            cy="45%"
                                            innerRadius={70}
                                            outerRadius={105}
                                            paddingAngle={4}
                                            dataKey="value"
                                            stroke="none"
                                            animationDuration={1500}
                                        >
                                            {categoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip
                                            formatter={(value) => `$${value}`}
                                            contentStyle={{ backgroundColor: 'oklch(var(--b1))', borderColor: 'oklch(var(--b3))', borderRadius: '12px', color: 'oklch(var(--bc))', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                            itemStyle={{ fontWeight: 'bold' }}
                                        />
                                        <Legend
                                            verticalAlign="bottom"
                                            height={36}
                                            iconType="circle"
                                            iconSize={10}
                                            wrapperStyle={{ fontSize: '13px', paddingTop: '20px' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full w-full items-center justify-center flex-col text-base-content/40">
                                    <PieChartIcon size={48} className="mb-2 opacity-50" />
                                    <p>No expenses to display</p>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>

            </motion.div>
        </div>
    );
}
