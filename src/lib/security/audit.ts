import { createServerClient } from '@/lib/supabase/client';
import { headers } from 'next/headers';

export async function logAuditEvent(
  action: string,
  tableName?: string,
  recordId?: string,
  oldValues?: any,
  newValues?: any
) {
  try {
    const supabase = await createServerClient();
    const headersList = await headers();
    
    const adminUser = await getAdminUser();
    
    await supabase.from('audit_logs').insert({
      user_id: adminUser?.id || null,
      action,
      table_name: tableName || null,
      record_id: recordId || null,
      old_values: oldValues || null,
      new_values: newValues || null,
      ip_address: headersList.get('x-forwarded-for') || headersList.get('x-real-ip') || null,
      user_agent: headersList.get('user-agent') || null,
    });
  } catch (error) {
    console.error('Failed to log audit event:', error);
  }
}

async function getAdminUser() {
  try {
    const supabase = await createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return null;
    
    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .single();
    
    return adminUser;
  } catch (error) {
    return null;
  }
}
