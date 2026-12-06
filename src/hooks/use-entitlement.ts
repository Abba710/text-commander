import { useEntitlementStore } from "@/store/entitlementStore";
import { useEffect } from "react";

export function useEntitlements() {
  const entitlements = useEntitlementStore((state) => state.entitlements);
  const loading = useEntitlementStore((state) => state.loading);

  useEffect(() => {
    console.log("track entit loading: ", loading);
    console.log("track entit: ", entitlements);
  }, [entitlements]);

  return {
    entitlements,
    loading,
  };
}
