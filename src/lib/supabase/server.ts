import { createServerClient } from '@/lib/supabase/client';
import type { Database } from '@/types/supabase';

export async function getAdminUser() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: adminUser } = await supabase
    .from('admin_users')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .single();

  return adminUser;
}

export async function requireAdmin() {
  const adminUser = await getAdminUser();
  
  if (!adminUser) {
    throw new Error('Unauthorized: Admin access required');
  }

  return adminUser;
}
