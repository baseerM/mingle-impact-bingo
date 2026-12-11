import { supabase } from "@/integrations/supabase/client";
let pending: Promise<void> | undefined;
export async function ensureAnonymousSession() {
  if (pending) return pending;
  pending = (async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) return;
    const result = await supabase.auth.signInAnonymously();
    if (result.error)
      throw new Error(
        "Guest sign-in is unavailable. Enable Anonymous Sign-ins in your Supabase Authentication settings, then try again.",
      );
  })();
  try {
    await pending;
  } finally {
    pending = undefined;
  }
}
