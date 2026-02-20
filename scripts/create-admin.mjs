import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const adminEmail = process.env.ADMIN_EMAIL || 'abishkumar.jk@gmail.com';
const adminPassword = process.env.ADMIN_PASSWORD || 'Abish@01';

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Missing SUPABASE_URL/VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
}

const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const ensureAdmin = async () => {
  const { data: usersData, error: listError } = await adminClient.auth.admin.listUsers({
    page: 1,
    perPage: 1000
  });
  if (listError) throw listError;

  const existing = usersData.users.find((user) => user.email?.toLowerCase() === adminEmail.toLowerCase());

  if (existing) {
    const { error: updateError } = await adminClient.auth.admin.updateUserById(existing.id, {
      password: adminPassword,
      email_confirm: true,
      app_metadata: { ...(existing.app_metadata ?? {}), role: 'admin' }
    });
    if (updateError) throw updateError;
    console.log(`Updated existing admin: ${adminEmail}`);
    return;
  }

  const { error: createError } = await adminClient.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
    app_metadata: { role: 'admin' },
    user_metadata: { full_name: 'Admin' }
  });
  if (createError) throw createError;

  console.log(`Created admin user: ${adminEmail}`);
};

ensureAdmin().catch((error) => {
  console.error('Failed to create/update admin user:', error.message || error);
  process.exit(1);
});
