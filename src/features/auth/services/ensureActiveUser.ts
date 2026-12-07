import { z } from 'zod';
import { getSupabaseBrowserClient } from '@lib/supabase';

const activeProfileSchema = z.object({
  is_active: z.boolean(),
});

const INACTIVE_ACCOUNT_MESSAGE = 'Your account has been deactivated. Please contact an administrator.';

/**
 * Verifies that the currently authenticated user has an active profile.
 * Missing, unreadable, or inactive profiles fail closed and end the session.
 */
export default async function ensureActiveUser(): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('is_active')
    .eq('id', user?.id ?? '')
    .single();

  const parsedProfile = activeProfileSchema.safeParse(profile);

  if (userError || profileError || !parsedProfile.success || !parsedProfile.data.is_active) {
    await supabase.auth.signOut();
    throw new Error(INACTIVE_ACCOUNT_MESSAGE);
  }
}
