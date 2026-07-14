import { useState } from 'react';
import { ArrowLeft, Check, TrendingUp } from 'lucide-react';
import { PARENT_CATEGORIES, isIncomeSubCategory } from '../lib/categories';
import { supabase, type ExpenseInput } from '../lib/supabase';
import { todayISO, formatCurrency } from '../lib/format';

type Props = {
  onClose: () => void;
  onSaved: () => void;
  preselectedCategory?: string | null;
};

export default function AddExpenseScreen({ onClose, onSaved, preselectedCategory }: Props) {
  const [parentCategory, setParentCategory] = useState<string>(
    preselectedCategory ?? PARENT_CATEGORIES[0].name
  );
  const selectedCat = PARENT_CATEGORIES.find((c) => c.name === parentCategory)!;
  const [subCategory, setSubCategory] = useState<string>(selectedCat.subCategories[0]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(todayISO());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isIncome = isIncomeSubCategory(parentCategory, subCategory);

  const handleParentChange = (name: string) => {
    const cat = PARENT_CATEGORIES.find((c) => c.name === name)!;
    setParentCategory(name);
    setSubCategory(cat.subCategories[0]);
  };

  const handleSave = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    setSaving(true);
    setError(null);
    const payload: ExpenseInput = {
      parent_category: parentCategory,
      sub_category: subCategory,
      amount: amt,
      is_income: isIncome,
      description: description.trim() || null,
      date,
    };
    const { error: insertError } = await supabase.from('agri_expenses').insert(payload);
    setSaving(false);
    if (insertError) {
      setError('Failed to save. Please try again.');
      return;
    }
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 animate-slide-in-right flex flex-col">
      {/* App bar */}
      <div className="bg-gradient-to-br from-green-700 to-emerald-900 px-2 py-3 flex items-center gap-2 elevation-3">
        <button
          onClick={onClose}
          className="ripple w-10 h-10 rounded-full flex items-center justify-center text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-white text-lg font-medium flex-1">Add Transaction</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="ripple w-10 h-10 rounded-full flex items-center justify-center text-white disabled:opacity-50"
        >
          <Check className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scroll-container px-4 py-5 pb-32">
        {/* Income indicator */}
        {isIncome && (
          <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2 animate-scale-in">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <p className="text-sm text-emerald-700 font-medium">
              This will be recorded as <strong>Income / Profit</strong>
            </p>
          </div>
        )}

        {/* Parent category */}
        <SectionLabel>Parent Category</SectionLabel>
        <div className="grid grid-cols-1 gap-2 mb-5">
          {PARENT_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleParentChange(cat.name)}
              className={`ripple flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                parentCategory === cat.name
                  ? 'border-green-600 bg-green-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg bg-gradient-to-br ${cat.color} flex items-center justify-center`}
              >
                <span className="text-white text-xs font-bold">
                  {cat.name.charAt(0)}
                </span>
              </div>
              <span className="font-medium text-gray-900 text-sm flex-1 text-left">
                {cat.name}
              </span>
              {parentCategory === cat.name && (
                <div className="w-5 h-5 rounded-full bg-green-600 flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Sub category */}
        <SectionLabel>Sub Category</SectionLabel>
        <div className="flex flex-wrap gap-2 mb-5">
          {selectedCat.subCategories.map((sub) => {
            const subIsIncome = isIncomeSubCategory(parentCategory, sub);
            return (
              <button
                key={sub}
                onClick={() => setSubCategory(sub)}
                className={`ripple px-3.5 py-2 rounded-full text-sm font-medium border-2 transition-all ${
                  subCategory === sub
                    ? subIsIncome
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-green-600 bg-green-50 text-green-700'
                    : 'border-gray-200 bg-white text-gray-600'
                }`}
              >
                {subIsIncome && '↑ '}
                {sub}
              </button>
            );
          })}
        </div>

        {/* Amount */}
        <SectionLabel>Amount (₹)</SectionLabel>
        <div className="mb-5">
          <div
            className={`flex items-center gap-2 bg-white rounded-xl border-2 px-4 py-3.5 transition-all ${
              isIncome ? 'border-emerald-400' : 'border-gray-200 focus-within:border-green-600'
            }`}
          >
            <span className="text-2xl font-bold text-gray-400">₹</span>
            <input
              type="number"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              autoFocus={false}
              className="flex-1 text-2xl font-bold text-gray-900 outline-none bg-transparent"
            />
          </div>
          {amount && parseFloat(amount) > 0 && (
            <p className={`mt-1.5 text-sm font-medium ${isIncome ? 'text-emerald-600' : 'text-gray-500'}`}>
              {isIncome ? '+' : '-'}
              {formatCurrency(parseFloat(amount))}
            </p>
          )}
        </div>

        {/* Date */}
        <SectionLabel>Date</SectionLabel>
        <div className="mb-5">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-white rounded-xl border-2 border-gray-200 px-4 py-3.5 text-gray-900 outline-none focus:border-green-600"
          />
        </div>

        {/* Description */}
        <SectionLabel>Description (Optional)</SectionLabel>
        <div className="mb-5">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a note..."
            rows={2}
            className="w-full bg-white rounded-xl border-2 border-gray-200 px-4 py-3 text-gray-900 outline-none focus:border-green-600 resize-none"
          />
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-xl p-3">
            <p className="text-sm text-red-600 font-medium">{error}</p>
          </div>
        )}
      </div>

      {/* Bottom save button */}
      <div className="absolute bottom-0 left-0 right-0 bg-white px-4 py-3 elevation-3">
        <button
          onClick={handleSave}
          disabled={saving || !amount}
          className="w-full bg-gradient-to-r from-green-700 to-emerald-700 text-white font-medium py-3.5 rounded-xl disabled:opacity-40 transition-all active:scale-[0.98]"
        >
          {saving ? 'Saving...' : 'Save Transaction'}
        </button>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
      {children}
    </p>
  );
}
