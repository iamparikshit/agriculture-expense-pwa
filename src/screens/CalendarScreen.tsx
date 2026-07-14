import { useMemo, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, TrendingUp, TrendingDown } from 'lucide-react';
import type { AgriExpense } from '../lib/supabase';
import { formatCurrency, formatDate, monthName } from '../lib/format';

type Props = {
  expenses: AgriExpense[];
  initialYear: number;
  initialMonth: number;
  onBack: () => void;
  onTransactionClick?: (expense: AgriExpense) => void;
};

export default function CalendarScreen({
  expenses,
  initialYear,
  initialMonth,
  onBack,
}: Props) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const monthExpenses = useMemo(
    () =>
      expenses.filter(
        (e) =>
          parseInt(e.date.slice(0, 4), 10) === year &&
          parseInt(e.date.slice(5, 7), 10) === month
      ),
    [expenses, year, month]
  );

  const totalIncome = monthExpenses
    .filter((e) => e.is_income)
    .reduce((s, e) => s + Number(e.amount), 0);
  const totalExpense = monthExpenses
    .filter((e) => !e.is_income)
    .reduce((s, e) => s + Number(e.amount), 0);

  // Calendar grid
  const firstDay = new Date(year, month - 1, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month, 0).getDate();

  // Map of day -> expenses
  const dayMap = useMemo(() => {
    const map: Record<number, AgriExpense[]> = {};
    monthExpenses.forEach((e) => {
      const day = parseInt(e.date.slice(8, 10), 10);
      if (!map[day]) map[day] = [];
      map[day].push(e);
    });
    return map;
  }, [monthExpenses]);

  const selectedDayExpenses = selectedDay ? dayMap[selectedDay] ?? [] : [];

  const prevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
    setSelectedDay(null);
  };

  const nextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
    setSelectedDay(null);
  };

  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <div className="fixed inset-0 z-40 bg-gray-50 animate-slide-in-right flex flex-col">
      {/* App bar */}
      <div className="bg-gradient-to-br from-green-700 to-emerald-900 px-2 py-3 flex items-center gap-2 elevation-3">
        <button
          onClick={onBack}
          className="ripple w-10 h-10 rounded-full flex items-center justify-center text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-white text-lg font-medium flex-1">Calendar</h1>
      </div>

      <div className="flex-1 overflow-y-auto scroll-container">
        {/* Month navigation */}
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={prevMonth}
            className="ripple w-10 h-10 rounded-full flex items-center justify-center bg-white elevation-1"
          >
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>
          <p className="text-lg font-bold text-gray-900">
            {monthName(month)} {year}
          </p>
          <button
            onClick={nextMonth}
            className="ripple w-10 h-10 rounded-full flex items-center justify-center bg-white elevation-1"
          >
            <ChevronRight className="w-5 h-5 text-gray-700" />
          </button>
        </div>

        {/* Summary */}
        <div className="px-4 mb-4">
          <div className="bg-white rounded-2xl p-4 elevation-1">
            <div className="flex items-center justify-around">
              <div className="text-center">
                <div className="flex items-center gap-1.5 justify-center mb-1">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs text-gray-500 font-medium">Income</span>
                </div>
                <p className="text-lg font-bold text-emerald-600">
                  {formatCurrency(totalIncome)}
                </p>
              </div>
              <div className="w-px h-10 bg-gray-100" />
              <div className="text-center">
                <div className="flex items-center gap-1.5 justify-center mb-1">
                  <TrendingDown className="w-4 h-4 text-orange-600" />
                  <span className="text-xs text-gray-500 font-medium">Expense</span>
                </div>
                <p className="text-lg font-bold text-orange-600">
                  {formatCurrency(totalExpense)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar grid */}
        <div className="px-4">
          <div className="bg-white rounded-2xl p-3 elevation-1">
            <div className="grid grid-cols-7 gap-1 mb-2">
              {weekDays.map((d, i) => (
                <div
                  key={i}
                  className="text-center text-xs font-bold text-gray-400 py-1"
                >
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dayExp = dayMap[day];
                const hasIncome = dayExp?.some((e) => e.is_income);
                const hasExpense = dayExp?.some((e) => !e.is_income);
                const isSelected = selectedDay === day;
                const isToday =
                  year === new Date().getFullYear() &&
                  month === new Date().getMonth() + 1 &&
                  day === new Date().getDate();

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(isSelected ? null : day)}
                    className={`relative aspect-square rounded-lg flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-green-700 text-white elevation-2'
                        : isToday
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'hover:bg-gray-50 active:bg-gray-100'
                    }`}
                  >
                    <span className="text-sm font-medium">{day}</span>
                    {dayExp && (
                      <div className="absolute bottom-1 flex gap-0.5">
                        {hasIncome && (
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? 'bg-emerald-300' : 'bg-emerald-500'
                            }`}
                          />
                        )}
                        {hasExpense && (
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? 'bg-orange-300' : 'bg-orange-500'
                            }`}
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

        {/* Selected day transactions */}
        {selectedDay && (
          <div className="px-4 mt-4 mb-6 animate-fade-in">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              {selectedDay} {monthName(month)} — Transactions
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

        {/* All month transactions */}
        <div className="px-4 mt-4 mb-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            All Transactions — {monthName(month)}
          </h3>
          {monthExpenses.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center elevation-1">
              <p className="text-sm text-gray-400">No transactions this month</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl elevation-1 overflow-hidden">
              {monthExpenses.map((e, i) => (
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
                    <p className="text-xs text-gray-400 truncate">
                      {e.parent_category} · {formatDate(e.date)}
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
      </div>
    </div>
  );
}
