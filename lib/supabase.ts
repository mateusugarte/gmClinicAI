
import { createClient } from 'https://esm.sh/@supabase/supabase-js@^2.48.1';

const supabaseUrl = 'https://qdsvbhtaldyjtfmujmyt.supabase.co';
const supabaseAnonKey = 'sb_publishable_ZezCxvD6RpyAHRUnIJFcYw_o2xILp_-';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
