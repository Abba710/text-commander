import { supabase } from "@/util/supabase";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { UserInterface } from "@/types/user-types";
import { useAuthStore } from "@/store/authStore";
import { useEntitlementStore } from "@/store/entitlementStore";

interface ChromeManifest {
  oauth2?: {
    client_id: string;
    scopes: string[];
  };
}

// TODO: Сделать вход между сессиями незаметным
export const mapUser = (u: SupabaseUser): UserInterface => ({
  id: u.id,
  mail: u.email,
  metaData: u.user_metadata,
});

const signInWithGoogle = () => {
  useAuthStore.getState().setLoading(true);
  useEntitlementStore.getState().setLoading(true);
  const manifest = chrome.runtime.getManifest() as ChromeManifest;

  if (!manifest.oauth2) {
    console.error("oauth2 is missing in manifest");
    useAuthStore.getState().setLoading(false);
    return;
  }

  const clientId = manifest.oauth2.client_id;
  const scopes = manifest.oauth2.scopes.join(" ");
  const redirectUri = chrome.identity.getRedirectURL();

  const authUrl = new URL("https://accounts.google.com/o/oauth2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("response_type", "id_token");
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", scopes);
  authUrl.searchParams.set("prompt", "select_account");

  chrome.identity.launchWebAuthFlow(
    {
      url: authUrl.toString(),
      interactive: true,
    },
    async (redirectedTo) => {
      if (chrome.runtime.lastError || !redirectedTo) {
        console.error("Auth failed", chrome.runtime.lastError);
        useAuthStore.getState().setLoading(false);
        return;
      }

      const redirectedUrl = new URL(redirectedTo);
      const params = new URLSearchParams(redirectedUrl.hash.replace("#", ""));

      const idToken = params.get("id_token");

      if (!idToken) {
        console.error("id_token not found");
        useAuthStore.getState().setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token: idToken,
      });

      console.log("Supabase signInWithIdToken response", { data });

      if (error) {
        console.error("Supabase auth error", error);
        useAuthStore.getState().setLoading(false);
        return;
      }

      if (data.session?.user) {
        console.log(data);
      }
    },
  );
};

const logout = async () => {
  await supabase.auth.signOut();
  useAuthStore.getState().setUser(null);
  useAuthStore.getState().setInitializing(true);
  useEntitlementStore.getState().setEntitlements({});
};

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const initializing = useAuthStore((s) => s.initializing);

  return { user, loading, initializing, signInWithGoogle, logout };
}
