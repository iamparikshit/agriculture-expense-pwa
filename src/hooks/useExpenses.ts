import { useEffect, useState } from 'react';
import { supabase, type AgriExpense } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

export function useExpenses(session: Session | null) {
  const [expenses, setExpenses] = useState<AgriExpense[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    if (!session) {
      setExpenses([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('agri_expenses')
      .select('*')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Failed to fetch expenses', error);
    }
    setExpenses((data as AgriExpense[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, [session]);

  return { expenses, loading, refresh: fetchAll };
}
