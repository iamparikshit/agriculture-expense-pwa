import { useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Sprout,
  Milk,
  ChevronRight,
  CalendarDays,
} from 'lucide-react';
import type { AgriExpense } from '../lib/supabase';
import { PARENT_CATEGORIES } from '../lib/categories';
import { formatCurrency, getYear, monthShort, monthName } from '../lib/format';

type Props = {
  expenses: AgriExpense[];
  onCategoryClick: (categoryName: string) => void;
  onMonthClick: (year: number, month: number) => void;
};

export default function HomeDashboard({ expenses, onCategoryClick, onMonthClick }: Props) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const availableYears = useMemo(() => {
    const years = new Set(expenses.map((e) => getYear(e.date)));
    years.add(currentYear);
    return Array.from(years).sort((a, b) => b - a);
  }, [expenses, currentYear]);

  const yearExpenses = useMemo(
    () => expenses.filter((e) => getYear(e.date) === selectedYear),
    [expenses, selectedYear]
  );

  const totalIncome = yearExpenses
    .filter((e) => e.is_income)
    .reduce((s, e) => s + Number(e.amount), 0);
  const totalExpense = yearExpenses
    .filter((e) => !e.is_income)
    .reduce((s, e) => s + Number(e.amount), 0);
  const profit = totalIncome - totalExpense;

  // Per-category breakdown
  const categoryStats = useMemo(() => {
    return PARENT_CATEGORIES.map((cat) => {
      const catExpenses = yearExpenses.filter((e) => e.parent_category === cat.name);
      const income = catExpenses.filter((e) => e.is_income).reduce((s, e) => s + Number(e.amount), 0);
      const expense = catExpenses.filter((e) => !e.is_income).reduce((s, e) => s + Number(e.amount), 0);
      return {
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        accent: cat.accent,
        income,
        expense,
        net: income - expense,
        count: catExpenses.length,
      };
    });
  }, [yearExpenses]);

  // Monthly breakdown for the year
  const monthlyStats = useMemo(() => {
    const months: { month: number; income: number; expense: number }[] = [];
    for (let m = 1; m <= 12; m++) {
      const monthExp = yearExpenses.filter((e) => getYear(e.date) === selectedYear && parseInt(e.date.slice(5, 7), 10) === m);
      months.push({
        month: m,
        income: monthExp.filter((e) => e.is_income).reduce((s, e) => s + Number(e.amount), 0),
        expense: monthExp.filter((e) => !e.is_income).reduce((s, e) => s + Number(e.amount), 0),
      });
    }
    return months;
  }, [yearExpenses, selectedYear]);

  const maxMonthAmount = Math.max(...monthlyStats.map((m) => Math.max(m.income, m.expense)), 1);

  return (
    <div className="pb-24 animate-fade-in">
      {/* Year selector + Hero card */}
      <div className="bg-gradient-to-br from-green-700 to-emerald-900 px-4 pt-4 pb-8 rounded-b-3xl elevation-3">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-green-100 text-sm font-medium">Agriculture Tracker</p>
            <p className="text-white text-xl font-bold">Year {selectedYear}</p>
          </div>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
            className="bg-white/15 backdrop-blur text-white text-sm font-medium px-3 py-2 rounded-lg border border-white/20 outline-none appearance-none cursor-pointer"
          >
            {availableYears.map((y) => (
              <option key={y} value={y} className="text-gray-900">
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Profit hero */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-1">
            <Wallet className="w-4 h-4 text-green-100" />
            <span className="text-green-100 text-xs font-medium uppercase tracking-wide">
              Net Profit
            </span>
          </div>
          <p
            className={`text-3xl font-bold ${profit >= 0 ? 'text-white' : 'text-red-200'}`}
          >
            {formatCurrency(profit)}
          </p>
          <div className="flex gap-4 mt-4">
            <div className="flex-1">
              <div className="flex items-center gap-1.5 mb-0.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-300" />
                <span className="text-green-100 text-xs">Income</span>
              </div>
              <p className="text-white font-semibold text-lg">{formatCurrency(totalIncome)}</p>
            </div>
            <div className="w-px bg-white/15" />
            <div className="flex-1">
              <div className="flex items-center gap-1.5 mb-0.5">
                <TrendingDown className="w-3.5 h-3.5 text-orange-300" />
                <span className="text-green-100 text-xs">Expense</span>
              </div>
              <p className="text-white font-semibold text-lg">{formatCurrency(totalExpense)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Category cards */}
      <div className="px-4 -mt-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Categories
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {categoryStats.map((cat) => (
            <button
              key={cat.name}
              onClick={() => onCategoryClick(cat.name)}
              className="ripple bg-white rounded-2xl p-3.5 text-left elevation-1 active:elevation-0 transition-all"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center mb-2.5`}>
                <CategoryIcon name={cat.icon} className="w-5 h-5 text-white" />
              </div>
              <p className="font-medium text-gray-900 text-sm leading-tight">{cat.name}</p>
              <div className="mt-1.5 space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Net</span>
                  <span
                    className={`text-xs font-bold ${cat.net >= 0 ? 'text-emerald-600' : 'text-red-500'}`}
                  >
                    {formatCurrency(cat.net)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Entries</span>
                  <span className="text-xs font-medium text-gray-600">{cat.count}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Monthly bar chart */}
      <div className="px-4 mt-6">
        <div className="flex items-center gap-2 mb-3">
          <CalendarDays className="w-4 h-4 text-gray-500" />
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
            Monthly Breakdown
          </h2>
        </div>
        <div className="bg-white rounded-2xl p-4 elevation-1">
          <div className="flex items-end justify-between gap-1 h-40">
            {monthlyStats.map((m) => {
              const incomeH = (m.income / maxMonthAmount) * 100;
              const expenseH = (m.expense / maxMonthAmount) * 100;
              return (
                <button
                  key={m.month}
                  onClick={() => onMonthClick(selectedYear, m.month)}
                  className="flex flex-col items-center gap-1 flex-1 group"
                >
                  <div className="flex items-end justify-center gap-0.5 h-28 w-full">
                    <div
                      className="w-1.5 bg-emerald-400 rounded-t-sm transition-all group-active:bg-emerald-600 min-h-[2px]"
                      style={{ height: `${incomeH}%` }}
                      title={`Income: ${formatCurrency(m.income)}`}
                    />
                    <div
                      className="w-1.5 bg-orange-400 rounded-t-sm transition-all group-active:bg-orange-600 min-h-[2px]"
                      style={{ height: `${expenseH}%` }}
                      title={`Expense: ${formatCurrency(m.expense)}`}
                    />
                  </div>
                  <span className="text-[10px] text-gray-500 font-medium">
                    {monthShort(m.month)}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-emerald-400" />
              <span className="text-xs text-gray-500">Income</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-orange-400" />
              <span className="text-xs text-gray-500">Expense</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent transactions preview */}
      <div className="px-4 mt-6">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Recent Transactions
        </h2>
        <div className="bg-white rounded-2xl elevation-1 overflow-hidden">
          {yearExpenses.slice(0, 5).map((e, i) => (
            <div
              key={e.id}
              className={`flex items-center gap-3 p-3.5 ${
                i > 0 ? 'border-t border-gray-50' : ''
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                  e.is_income ? 'bg-emerald-50' : 'bg-orange-50'
                }`}
              >
                {e.is_income ? (
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-orange-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {e.sub_category}
                </p>
                <p className="text-xs text-gray-400 truncate">{e.parent_category}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p
                  className={`text-sm font-bold ${
                    e.is_income ? 'text-emerald-600' : 'text-gray-900'
                  }`}
                >
                  {e.is_income ? '+' : '-'}
                  {formatCurrency(Number(e.amount))}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(e.date + 'T00:00:00').toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </p>
              </div>
            </div>
          ))}
          {yearExpenses.length === 0 && (
            <div className="p-8 text-center">
              <p className="text-gray-400 text-sm">No transactions for {selectedYear}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const icons: Record<string, React.ComponentType<{ className?: string }>> = {
    Wheat: Sprout,
    Sprout,
    Tractor: Sprout,
    TreePine: Sprout,
    Milk,
  };
  const Icon = icons[name] ?? Sprout;
  return <Icon className={className} />;
}
