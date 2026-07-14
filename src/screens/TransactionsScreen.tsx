import { useMemo, useState } from 'react';
import { Search, TrendingUp, TrendingDown, Filter, X, Trash2 } from 'lucide-react';
import type { AgriExpense } from '../lib/supabase';
import { PARENT_CATEGORIES } from '../lib/categories';
import { formatCurrency, formatDate } from '../lib/format';
import { supabase } from '../lib/supabase';

type Props = {
  expenses: AgriExpense[];
  onChanged: () => void;
};

export default function TransactionsScreen({ expenses, onChanged }: Props) {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = [...expenses];
    if (filterCategory) list = list.filter((e) => e.parent_category === filterCategory);
    if (filterType === 'income') list = list.filter((e) => e.is_income);
    if (filterType === 'expense') list = list.filter((e) => !e.is_income);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) =>
          e.sub_category.toLowerCase().includes(q) ||
          e.parent_category.toLowerCase().includes(q) ||
          (e.description ?? '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [expenses, search, filterCategory, filterType]);

  const hasFilters = !!filterCategory || filterType !== 'all';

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
    <div className="pb-24 animate-fade-in">
      {/* Search + filter bar */}
      <div className="bg-white px-4 pt-4 pb-3 sticky top-0 z-10 elevation-1">
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2.5 bg-gray-100 rounded-xl px-3 py-2.5">
            <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions..."
              className="flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder-gray-400"
            />
            {search && (
              <button onClick={() => setSearch('')}>
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`ripple w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
              hasFilters ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
            }`}
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>

        {showFilters && (
          <div className="mt-3 space-y-2 animate-fade-in">
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setFilterType('all')}
                className={`ripple flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  filterType === 'all'
                    ? 'border-green-600 bg-green-50 text-green-700'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterType('income')}
                className={`ripple flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  filterType === 'income'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                Income
              </button>
              <button
                onClick={() => setFilterType('expense')}
                className={`ripple flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  filterType === 'expense'
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                Expense
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setFilterCategory('')}
                className={`ripple flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  !filterCategory
                    ? 'border-green-600 bg-green-50 text-green-700'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                All Categories
              </button>
              {PARENT_CATEGORIES.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setFilterCategory(c.name === filterCategory ? '' : c.name)}
                  className={`ripple flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    filterCategory === c.name
                      ? 'border-green-600 bg-green-50 text-green-700'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="px-4 py-3">
        <p className="text-xs text-gray-400 font-medium">
          {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Transaction list */}
      <div className="px-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center elevation-1 mt-2">
            <p className="text-gray-400 text-sm">No transactions found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((e) => (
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
                    {e.parent_category} · {formatDate(e.date)}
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
  );
}
