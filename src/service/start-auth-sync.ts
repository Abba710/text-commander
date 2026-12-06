import { fetchEntitlements } from "./fetchEntitlements";
import { useEntitlementStore } from "@/store/entitlementStore";
import { supabase } from "@/util/supabase";
import { useAuthStore } from "@/store/authStore";
import { mapUser } from "@/hooks/use-auth";
import { parseEntitlements } from "@/domain/entitlements/parseEntitlements";

let started = false;
useEntitlementStore.getState().setLoading(true);

const loadEntitlements = async () => {
  try {
    const entitlements = await fetchEntitlements();
    if (entitlements.success) {
      const parsedEntitlements = parseEntitlements(entitlements.data);
      useEntitlementStore.getState().setEntitlements(parsedEntitlements);
      useEntitlementStore.getState().setLoading(false);
    }
  } catch (error) {
    console.log("entitlements loading error", error);
  }
};

export const startAuthSync = () => {
  if (started) return;
  started = true;

  supabase.auth.onAuthStateChange((_event, session) => {
    const auth = useAuthStore.getState();
    const user = session?.user ? mapUser(session.user) : null;
    auth.setUser(user);

    setTimeout(async () => {
      if (user) {
        await loadEntitlements();
      } else {
        useEntitlementStore.getState().setEntitlements({});
      }
      auth.setLoading(false);
      auth.setInitializing(false);
    }, 0);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    const user = useAuthStore.getState().user;
    if (user) loadEntitlements();
  });
};
