export type ParentCategory = {
  name: string;
  icon: string; // lucide icon name
  color: string; // tailwind gradient classes
  accent: string; // hex for charts
  subCategories: string[];
  incomeSubCategories: string[];
};

// Farm sub-categories (shared by the 4 farm parents)
const FARM_SUBS = [
  'Nangare/Vakharne',
  'Swachta',
  'Biyane',
  'shen khat',
  'Perani',
  'Tannash Aushad',
  'Majuri - Tannash',
  'kitaknashak Aushad',
  'Majuri - kitaknashak',
  'harvesting',
  'Income',
  'Other',
];

const FARM_INCOME_SUBS = ['Income'];

// Cow Expense sub-categories
const COW_SUBS = [
  'dhep',
  'hirwa chara',
  'kutar + suka chara',
  'churi + maka + gahu',
  'Manohar hafta',
  'Doctor + medicine',
  'capital expense',
  'other',
  'income',
];

const COW_INCOME_SUBS = ['income'];

export const PARENT_CATEGORIES: ParentCategory[] = [
  {
    name: 'Renukapur Farm',
    icon: 'Wheat',
    color: 'from-emerald-500 to-green-600',
    accent: '#10b981',
    subCategories: FARM_SUBS,
    incomeSubCategories: FARM_INCOME_SUBS,
  },
  {
    name: 'Shabaspur Farm',
    icon: 'Sprout',
    color: 'from-lime-500 to-emerald-600',
    accent: '#84cc16',
    subCategories: FARM_SUBS,
    incomeSubCategories: FARM_INCOME_SUBS,
  },
  {
    name: 'Dhanaj Farm',
    icon: 'Tractor',
    color: 'from-teal-500 to-cyan-600',
    accent: '#14b8a6',
    subCategories: FARM_SUBS,
    incomeSubCategories: FARM_INCOME_SUBS,
  },
  {
    name: 'Sitafal Farm',
    icon: 'TreePine',
    color: 'from-green-600 to-teal-700',
    accent: '#16a34a',
    subCategories: FARM_SUBS,
    incomeSubCategories: FARM_INCOME_SUBS,
  },
  {
    name: 'Cow Expense',
    icon: 'Milk',
    color: 'from-amber-500 to-orange-600',
    accent: '#f59e0b',
    subCategories: COW_SUBS,
    incomeSubCategories: COW_INCOME_SUBS,
  },
];

export function getParentCategory(name: string): ParentCategory | undefined {
  return PARENT_CATEGORIES.find((c) => c.name === name);
}

export function isIncomeSubCategory(parent: string, sub: string): boolean {
  const cat = getParentCategory(parent);
  if (!cat) return false;
  return cat.incomeSubCategories.some((s) => s.toLowerCase() === sub.toLowerCase());
}
