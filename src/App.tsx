import { useState } from 'react';
import {
  Home,
  Receipt,
  CalendarDays,
  Plus,
  Sprout,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  LogOut,
  Loader2,
} from 'lucide-react';
import { useExpenses } from './hooks/useExpenses';
import { useAuth } from './hooks/useAuth';
import { supabase } from './lib/supabase';
import HomeDashboard from './screens/HomeDashboard';
import TransactionsScreen from './screens/TransactionsScreen';
import CalendarScreen from './screens/CalendarScreen';
import CategoryDetailScreen from './screens/CategoryDetailScreen';
import AddExpenseScreen from './screens/AddExpenseScreen';
import AuthScreen from './screens/AuthScreen';
import type { AgriExpense } from './lib/supabase';
import { formatCurrency } from './lib/format';

type Tab = 'home' | 'transactions' | 'calendar';

type Overlay =
  | { type: 'none' }
  | { type: 'add'; preselectedCategory?: string | null }
  | { type: 'category'; name: string }
  | { type: 'calendar'; year: number; month: number };

export default function App() {
  const { session, loading: authLoading } = useAuth();
  const { expenses, loading, refresh } = useExpenses(session);
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [overlay, setOverlay] = useState<Overlay>({ type: 'none' });
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [showSignOut, setShowSignOut] = useState(false);

  const showSnackbar = (msg: string) => {
    setSnackbar(msg);
    setTimeout(() => setSnackbar(null), 2500);
  };

  const handleSaved = () => {
    setOverlay({ type: 'none' });
    refresh();
    showSnackbar('Transaction saved');
  };

  const handleDeleted = () => {
    refresh();
    showSnackbar('Transaction deleted');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setShowSignOut(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-700 to-emerald-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <AuthScreen onSuccess={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 max-w-md mx-auto relative overflow-hidden">
      {/* Status bar spacer for Android feel */}
      <div className="bg-gradient-to-br from-green-800 to-emerald-900 h-6 flex items-center justify-end px-4">
        <button
          onClick={() => setShowSignOut(true)}
          className="ripple w-7 h-7 rounded-full flex items-center justify-center bg-white/15"
        >
          <LogOut className="w-4 h-4 text-white" />
        </button>
      </div>

      {/* Main content */}
      <div className="min-h-[calc(100vh-6rem)] bg-gray-100">
        {loading ? (
          <div className="flex items-center justify-center h-96">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin" />
              <p className="text-sm text-gray-400">Loading...</p>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeDashboard
                expenses={expenses}
                onCategoryClick={(name) => setOverlay({ type: 'category', name })}
                onMonthClick={(year, month) =>
                  setOverlay({ type: 'calendar', year, month })
                }
              />
            )}
            {activeTab === 'transactions' && (
              <TransactionsScreen expenses={expenses} onChanged={handleDeleted} />
            )}
            {activeTab === 'calendar' && (
              <CalendarInlineView expenses={expenses} />
            )}
          </>
        )}
      </div>

      {/* FAB */}
      {overlay.type === 'none' && !loading && (
        <button
          onClick={() => setOverlay({ type: 'add' })}
          className="fixed bottom-20 right-4 w-14 h-14 rounded-2xl bg-gradient-to-br from-green-600 to-emerald-700 flex items-center justify-center fab-shadow active:scale-90 transition-transform z-30"
        >
          <Plus className="w-6 h-6 text-white" />
        </button>
      )}

      {/* Bottom navigation */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white elevation-3 z-20">
        <div className="flex items-center justify-around py-2 pb-3">
          <NavButton
            icon={Home}
            label="Home"
            active={activeTab === 'home'}
            onClick={() => setActiveTab('home')}
          />
          <NavButton
            icon={Receipt}
            label="Transactions"
            active={activeTab === 'transactions'}
            onClick={() => setActiveTab('transactions')}
          />
          <div className="w-14" />
          <NavButton
            icon={CalendarDays}
            label="Calendar"
            active={activeTab === 'calendar'}
            onClick={() => setActiveTab('calendar')}
          />
          <NavButton
            icon={Sprout}
            label="Farms"
            active={false}
            onClick={() => setActiveTab('home')}
          />
        </div>
      </div>

      {/* Overlays */}
      {overlay.type === 'add' && (
        <AddExpenseScreen
          preselectedCategory={overlay.preselectedCategory}
          onClose={() => setOverlay({ type: 'none' })}
          onSaved={handleSaved}
        />
      )}
      {overlay.type === 'category' && (
        <CategoryDetailScreen
          expenses={expenses}
          categoryName={overlay.name}
          onBack={() => setOverlay({ type: 'none' })}
          onAdd={() => setOverlay({ type: 'add', preselectedCategory: overlay.name })}
          onChanged={handleDeleted}
        />
      )}
      {overlay.type === 'calendar' && (
        <CalendarScreen
          expenses={expenses}
          initialYear={overlay.year}
          initialMonth={overlay.month}
          onBack={() => setOverlay({ type: 'none' })}
        />
      )}

      {/* Sign out dialog */}
      {showSignOut && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center animate-fade-in"
          onClick={() => setShowSignOut(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-t-3xl p-6 animate-slide-in-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 text-center mb-1">
              Sign Out?
            </h3>
            <p className="text-sm text-gray-400 text-center mb-6">
              You will need to sign in again to access your transactions.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSignOut(false)}
                className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-medium active:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSignOut}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white font-medium active:bg-red-600"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Snackbar */}
      {snackbar && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 animate-snackbar">
          <div className="bg-gray-900 text-white text-sm font-medium px-4 py-3 rounded-xl elevation-4 whitespace-nowrap">
            {snackbar}
          </div>
        </div>
      )}
    </div>
  );
}

function NavButton({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="ripple flex flex-col items-center gap-0.5 px-2 py-1 min-w-[56px]"
    >
      <div
        className={`nav-active-indicator w-6 h-6 flex items-center justify-center rounded-full transition-all ${
          active ? 'bg-green-100' : ''
        }`}
      >
        <Icon
          className={`w-5 h-5 transition-colors ${
            active ? 'text-green-700' : 'text-gray-400'
          }`}
        />
      </div>
      <span
        className={`text-[10px] font-medium transition-colors ${
          active ? 'text-green-700' : 'text-gray-400'
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function CalendarInlineView({ expenses }: { expenses: AgriExpense[] }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const monthExpenses = expenses.filter(
    (e) =>
      parseInt(e.date.slice(0, 4), 10) === year &&
      parseInt(e.date.slice(5, 7), 10) === month
  );

  const totalIncome = monthExpenses
    .filter((e) => e.is_income)
    .reduce((s, e) => s + Number(e.amount), 0);
  const totalExpense = monthExpenses
    .filter((e) => !e.is_income)
    .reduce((s, e) => s + Number(e.amount), 0);

  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  const dayMap: Record<number, AgriExpense[]> = {};
  monthExpenses.forEach((e) => {
    const day = parseInt(e.date.slice(8, 10), 10);
    if (!dayMap[day]) dayMap[day] = [];
    dayMap[day].push(e);
  });

  const selectedDayExpenses = selectedDay ? dayMap[selectedDay] ?? [] : [];
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const prevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear(year - 1);
    } else setMonth(month - 1);
    setSelectedDay(null);
  };
  const nextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear(year + 1);
    } else setMonth(month + 1);
    setSelectedDay(null);
  };

  const monthLabel = new Date(2000, month - 1, 1).toLocaleDateString('en-IN', {
    month: 'long',
  });

  return (
    <div className="pb-24 animate-fade-in">
      <div className="bg-gradient-to-br from-green-700 to-emerald-900 px-4 py-4 rounded-b-3xl elevation-3">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={prevMonth}
            className="ripple w-9 h-9 rounded-full flex items-center justify-center bg-white/15"
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>
          <p className="text-white text-lg font-bold">
            {monthLabel} {year}
          </p>
          <button
            onClick={nextMonth}
            className="ripple w-9 h-9 rounded-full flex items-center justify-center bg-white/15"
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>
        </div>
        <div className="flex items-center justify-around bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10">
          <div className="text-center">
            <p className="text-green-100 text-xs">Income</p>
            <p className="text-white font-bold text-base">{formatCurrency(totalIncome)}</p>
          </div>
          <div className="w-px h-8 bg-white/15" />
          <div className="text-center">
            <p className="text-green-100 text-xs">Expense</p>
            <p className="text-white font-bold text-base">{formatCurrency(totalExpense)}</p>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl p-3 elevation-1">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((d, i) => (
              <div key={i} className="text-center text-xs font-bold text-gray-400 py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`e-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayExp = dayMap[day];
              const hasIncome = dayExp?.some((e) => e.is_income);
              const hasExpense = dayExp?.some((e) => !e.is_income);
              const isSelected = selectedDay === day;
              const isToday =
                year === now.getFullYear() &&
                month === now.getMonth() + 1 &&
                day === now.getDate();

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(isSelected ? null : day)}
                  className={`relative aspect-square rounded-lg flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-green-700 text-white elevation-2'
                      : isToday
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : 'active:bg-gray-100'
                  }`}
                >
                  <span className="text-sm font-medium">{day}</span>
                  {dayExp && (
                    <div className="absolute bottom-1 flex gap-0.5">
                      {hasIncome && (
                        <div
                          className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-emerald-300' : 'bg-emerald-500'}`}
                        />
                      )}
                      {hasExpense && (
                        <div
                          className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-orange-300' : 'bg-orange-500'}`}
                        />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {selectedDay && (
        <div className="px-4 mt-4 animate-fade-in">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            {selectedDay} {monthLabel} — Transactions
          </h3>
          {selectedDayExpenses.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center elevation-1">
              <p className="text-sm text-gray-400">No transactions on this day</p>
            </div>
          ) : (
            <div className="space-y-2">
              {selectedDayExpenses.map((e) => (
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
                      {e.parent_category}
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
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
