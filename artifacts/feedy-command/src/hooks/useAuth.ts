import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

interface AuthState {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
}

let _refresh: () => void = () => {};

export function useAuth() {
  const [state, setState] = useState<AuthState>({ user: null, isAdmin: false, loading: true });

  const check = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setState({ user: null, isAdmin: false, loading: false });
      return;
    }

    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .single();

    setState({ user, isAdmin: !!data, loading: false });
  }, []);

  _refresh = check;

  useEffect(() => {
    check();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      check();
    });
    return () => subscription.unsubscribe();
  }, [check]);

  return { ...state, refresh: check };
}

export function refreshAuth() {
  _refresh();
}
