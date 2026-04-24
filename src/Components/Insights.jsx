import { useMemo } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import { Lightbulb, TrendingDown, Target, AlertTriangle, BarChart3, PieChart, Sparkles } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';

export default function InsightsPage() {
    const transactions = useFinanceStore((state) => state.transactions);

    // Analyze Data
    const {
        highestSpendingCategory,
        highestSpendingAmount,
        monthlyData,
        smartInsights,
        totalExpenses,
        totalIncome
    } = useMemo(() => {

        //  Basic totals
        const expenses = transactions.filter(t => t.type === 'expense');
        const incomes = transactions.filter(t => t.type === 'income');

        const totalExp = expenses.reduce((acc, curr) => acc + curr.amount, 0);
        const totalInc = incomes.reduce((acc, curr) => acc + curr.amount, 0);

        // Highest Spending Category
        const categoryTotals = expenses.reduce((acc, tx) => {
            acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
            return acc;
        }, {});

        let maxCategory = 'N/A';
        let maxAmount = 0;

        for (const [cat, amt] of Object.entries(categoryTotals)) {
            if (amt > maxAmount) {
                maxAmount = amt;
                maxCategory = cat;
            }
        }

        // Monthly Comparison (Simple Grouping)
        const monthlyMap = {};
        transactions.forEach(tx => {
            const date = new Date(tx.date);
            // Format to Year - Month
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const monthLabel = date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

            if (!monthlyMap[monthKey]) {
                monthlyMap[monthKey] = { name: monthLabel, sortKey: monthKey, Income: 0, Expense: 0 };
            }

            if (tx.type === 'income') {
                monthlyMap[monthKey].Income += tx.amount;
            } else {
                monthlyMap[monthKey].Expense += tx.amount;
            }
        });

        const monthlyArray = Object.values(monthlyMap).sort((a, b) => a.sortKey.localeCompare(b.sortKey));

        // 4. Generate Smart Insights strings
        const insights = [];

        if (totalExp > totalInc && totalInc > 0) {
            insights.push({
                type: 'warning',
                text: `Your expenses ($${totalExp.toLocaleString()}) exceed your income ($${totalInc.toLocaleString()}). Consider cutting back on discretionary spending.`,
                icon: <AlertTriangle size={20} />
            });
        } else if (totalInc > 0) {
            const savingsRate = (((totalInc - totalExp) / totalInc) * 100).toFixed(1);
            insights.push({
                type: 'success',
                text: `Great job! You are saving ${savingsRate}% of your income.`,
                icon: <Sparkles size={20} />
            });
        }

        if (maxAmount > 0 && totalExp > 0) {
            const categoryPercent = ((maxAmount / totalExp) * 100).toFixed(1);
            insights.push({
                type: 'info',
                text: `Your biggest expense is ${maxCategory}, making up ${categoryPercent}% of your total spending.`,
                icon: <PieChart size={20} />
            });
        }

        if (expenses.length > 10) {
            insights.push({
                type: 'info',
                text: `You have made ${expenses.length} outgoing transactions. Consolidating purchases might make tracking easier.`,
                icon: <Target size={20} />
            });
        }

        if (insights.length === 0) {
            insights.push({
                type: 'info',
                text: 'Add more transactions to generate smarter financial insights.',
                icon: <Lightbulb size={20} />
            });
        }

        return {
            highestSpendingCategory: maxCategory,
            highestSpendingAmount: maxAmount,
            monthlyData: monthlyArray,
            smartInsights: insights,
            totalExpenses: totalExp,
            totalIncome: totalInc
        };

    }, [transactions]);


    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="mb-8">
                <h2 className="text-3xl font-bold tracking-tight">AI Financial Insights</h2>
                <p className="text-base-content/60 mt-1">Smart analysis of your spending habits and financial health.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Smart Insights & Highest Spending */}
                <div className="lg:col-span-1 space-y-6">

                    {/* Highest Spending Highlight */}
                    <div className="card bg-linear-to-br from-primary to-secondary text-primary-content shadow-lg shadow-primary/20">
                        <div className="card-body p-8 relative overflow-hidden">
                            <TrendingDown size={120} className="absolute -bottom-6 -right-6 opacity-10 drop-shadow-md" />
                            <h3 className="card-title text-primary-content/80 text-sm uppercase tracking-widest font-bold mb-2">Highest Spending Category</h3>
                            <p className="text-4xl font-extrabold tracking-tight mb-1">{highestSpendingCategory}</p>
                            <div className="flex items-center gap-2 font-medium text-primary-content/90">
                                <span className="text-2xl">${highestSpendingAmount.toLocaleString()}</span>
                                <span className="opacity-70 text-sm">spent total</span>
                            </div>
                        </div>
                    </div>

                    {/* Smart Insights List */}
                    <div className="card bg-base-100 shadow-sm border border-base-200/60 flex-1">
                        <div className="card-body p-6">
                            <div className="flex items-center gap-2 mb-6">
                                <Lightbulb className="text-warning fill-warning/20" size={24} />
                                <h3 className="card-title text-lg font-bold">Smart Recommendations</h3>
                            </div>

                            <ul className="space-y-4">
                                {smartInsights.map((insight, idx) => (
                                    <li key={idx} className="flex gap-4 p-4 rounded-2xl bg-base-200/50 hover:bg-base-200 transition-colors">
                                        <div className={`mt-1 shrink-0 ${insight.type === 'warning' ? 'text-error' :
                                                insight.type === 'success' ? 'text-success' : 'text-primary'
                                            }`}>
                                            {insight.icon}
                                        </div>
                                        <p className="text-sm tracking-wide leading-relaxed font-medium text-base-content/80">
                                            {insight.text}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                </div>

                {/* Right Column: Monthly Comparison Chart */}
                <div className="lg:col-span-2 card bg-base-100 shadow-sm border border-base-200/60">
                    <div className="card-body p-6 lg:p-8">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="card-title text-xl font-bold">Monthly Comparison</h3>
                                <p className="text-sm text-base-content/60 mt-1">Income vs Expenses over time.</p>
                            </div>
                            <div className="p-3 bg-base-200 rounded-xl">
                                <BarChart3 size={24} className="text-primary" />
                            </div>
                        </div>

                        <div className="w-full h-100">
                            {monthlyData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={monthlyData} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="opacity-10" />
                                        <XAxis
                                            dataKey="name"
                                            stroke="currentColor"
                                            className="text-base-content/50 text-xs font-semibold"
                                            axisLine={false}
                                            tickLine={false}
                                            dy={10}
                                        />
                                        <YAxis
                                            stroke="currentColor"
                                            className="text-base-content/50 text-xs font-semibold"
                                            axisLine={false}
                                            tickLine={false}
                                            tickFormatter={(value) => `$${value}`}
                                        />
                                        <RechartsTooltip
                                            cursor={{ fill: 'currentColor', opacity: 0.05 }}
                                            contentStyle={{ backgroundColor: 'oklch(var(--b1))', borderColor: 'oklch(var(--b3))', borderRadius: '12px', color: 'oklch(var(--bc))', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                            itemStyle={{ fontWeight: 'bold', padding: '4px 0' }}
                                            formatter={(value, name) => [`$${value}`, name]}
                                        />
                                        <Legend
                                            verticalAlign="top"
                                            height={50}
                                            wrapperStyle={{ fontSize: '14px', fontWeight: 'bold' }}
                                            iconType="circle"
                                        />
                                        {/* Income Bar - Green/Success */}
                                        <Bar
                                            dataKey="Income"
                                            fill="#10b981"
                                            radius={[6, 6, 0, 0]}
                                            maxBarSize={60}
                                            animationDuration={1500}
                                        />
                                        {/* Expense Bar - Red/Error */}
                                        <Bar
                                            dataKey="Expense"
                                            fill="#ef4444"
                                            radius={[6, 6, 0, 0]}
                                            maxBarSize={60}
                                            animationDuration={1500}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex flex-col h-full w-full items-center justify-center text-base-content/40 bg-base-200/20 rounded-3xl border border-dashed border-base-300">
                                    <BarChart3 size={48} className="mb-4 opacity-30" />
                                    <p className="font-semibold text-lg">No monthly data available</p>
                                    <p className="text-sm max-w-sm text-center mt-2">Add transactions over different months to see your comparisons here.</p>
                                </div>
                            )}
                        </div>

                        {/* Quick Monthly Stats */}
                        {monthlyData.length > 0 && (
                            <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-base-200/60">
                                <div className="bg-emerald-500/10 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
                                    <span className="text-xs uppercase tracking-wider font-bold text-emerald-600/80 mb-1">Total Period Income</span>
                                    <span className="text-2xl font-extrabold text-emerald-600">${totalIncome.toLocaleString()}</span>
                                </div>
                                <div className="bg-rose-500/10 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
                                    <span className="text-xs uppercase tracking-wider font-bold text-rose-600/80 mb-1">Total Period Expenses</span>
                                    <span className="text-2xl font-extrabold text-rose-600">${totalExpenses.toLocaleString()}</span>
                                </div>
                            </div>
                        )}

                    </div>
                </div>

            </div>
        </div>
    );
}
