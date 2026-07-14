import { useMemo, useState } from 'react';
import { ArrowLeft, TrendingUp, TrendingDown, Plus, Trash2 } from 'lucide-react';
import type { AgriExpense } from '../lib/supabase';
import { getParentCategory } from '../lib/categories';
import { formatCurrency, formatDate, getYear } from '../lib/format';
import { supabase } from '../lib/supabase';

type Props = {
  expenses: AgriExpense[];
  categoryName: string;
  onBack: () => void;
  onAdd: () => void;
  onChanged: () => void;
};

export default function CategoryDetailScreen({
  expenses,
  categoryName,
  onBack,
  onAdd,
  onChanged,
}: Props) {
  const cat = getParentCategory(categoryName);
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const availableYears = useMemo(() => {
    const years = new Set(
      expenses
        .filter((e) => e.parent_category === categoryName)
        .map((e) => getYear(e.date))
    );
    years.add(currentYear);
    return Array.from(years).sort((a, b) => b - a);
  }, [expenses, categoryName, currentYear]);

  const catExpenses = useMemo(
    () =>
      expenses
        .filter(
          (e) =>
            e.parent_category === categoryName && getYear(e.date) === selectedYear
        )
        .sort((a, b) => b.date.localeCompare(a.date)),
    [expenses, categoryName, selectedYear]
  );

  const totalIncome = catExpenses
    .filter((e) => e.is_income)
    .reduce((s, e) => s + Number(e.amount), 0);
  const totalExpense = catExpenses
    .filter((e) => !e.is_income)
    .reduce((s, e) => s + Number(e.amount), 0);
  const net = totalIncome - totalExpense;

  // Sub-category breakdown
  const subBreakdown = useMemo(() => {
    const map: Record<string, { income: number; expense: number; count: number }> = {};
    catExpenses.forEach((e) => {
      if (!map[e.sub_category])
        map[e.sub_category] = { income: 0, expense: 0, count: 0 };
      if (e.is_income) map[e.sub_category].income += Number(e.amount);
      else map[e.sub_category].expense += Number(e.amount);
      map[e.sub_category].count++;
    });
    return Object.entries(map).sort(
      (a, b) =>
        b[1].income + b[1].expense - (a[1].income + a[1].expense)
    );
  }, [catExpenses]);

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('agri_expenses').delete().eq('id', id);
    if (error) {
      console.error('Delete failed', error);
      return;
    }
    setDeleteId(null);
    onChanged();
  };

  return (
    <div className="fixed inset-0 z-40 bg-gray-50 animate-slide-in-right flex flex-col">
      {/* App bar */}
      <div
        className={`bg-gradient-to-br ${cat?.color ?? 'from-green-700 to-emerald-900'} px-2 py-3 flex items-center gap-2 elevation-3`}
      >
        <button
          onClick={onBack}
          className="ripple w-10 h-10 rounded-full flex items-center justify-center text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-white text-lg font-medium flex-1">{categoryName}</h1>
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
          className="bg-white/15 text-white text-sm font-medium px-2 py-1.5 rounded-lg border border-white/20 outline-none"
        >
          {availableYears.map((y) => (
            <option key={y} value={y} className="text-gray-900">
              {y}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto scroll-container pb-24">
        {/* Summary card */}
        <div className="px-4 pt-4">
          <div className="bg-white rounded-2xl p-4 elevation-2">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                {selectedYear} Summary
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Income</p>
                <p className="text-base font-bold text-emerald-600">
                  {formatCurrency(totalIncome)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Expense</p>
                <p className="text-base font-bold text-orange-600">
                  {formatCurrency(totalExpense)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Net</p>
                <p
                  className={`text-base font-bold ${
                    net >= 0 ? 'text-emerald-600' : 'text-red-500'
                  }`}
                >
                  {formatCurrency(net)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sub-category breakdown */}
        {subBreakdown.length > 0 && (
          <div className="px-4 mt-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Sub-Category Breakdown
            </h3>
            <div className="bg-white rounded-2xl elevation-1 overflow-hidden">
              {subBreakdown.map(([sub, stats], i) => (
                <div
                  key={sub}
                  className={`p-3.5 ${i > 0 ? 'border-t border-gray-50' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">{sub}</span>
                    <span className="text-xs text-gray-400">{stats.count} entries</span>
                  </div>
                  <div className="flex items-center gap-4">
                    {stats.income > 0 && (
                      <span className="text-xs text-emerald-600 font-medium">
                        +{formatCurrency(stats.income)}
                      </span>
                    )}
                    {stats.expense > 0 && (
                      <span className="text-xs text-orange-600 font-medium">
                        -{formatCurrency(stats.expense)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transactions list */}
        <div className="px-4 mt-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Transactions
          </h3>
          {catExpenses.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center elevation-1">
              <p className="text-sm text-gray-400">
                No transactions for {categoryName} in {selectedYear}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {catExpenses.map((e) => (
                <div
                  key={e.id}
                  className="bg-white rounded-xl p-3.5 elevation-1 flex items-center gap-3"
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
                    <p className="text-xs text-gray-400 truncate">
                      {formatDate(e.date)}
                      {e.description ? ` · ${e.description}` : ''}
                    </p>
                  </div>
                  <p
                    className={`text-sm font-bold flex-shrink-0 ${
                      e.is_income ? 'text-emerald-600' : 'text-gray-900'
                    }`}
                  >
                    {e.is_income ? '+' : '-'}
                    {formatCurrency(Number(e.amount))}
                  </p>
                  {deleteId === e.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(e.id)}
                        className="ripple w-8 h-8 rounded-full bg-red-100 flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                      <button
                        onClick={() => setDeleteId(null)}
                        className="ripple w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteId(e.id)}
                      className="ripple w-8 h-8 rounded-full flex items-center justify-center text-gray-300 active:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FAB */}
      <button
        onClick={onAdd}
        className={`fixed bottom-6 right-6 w-14 h-14 rounded-2xl bg-gradient-to-br ${cat?.color ?? 'from-green-700 to-emerald-700'} flex items-center justify-center fab-shadow active:scale-90 transition-transform`}
      >
        <Plus className="w-6 h-6 text-white" />
      </button>
    </div>
  );
}
