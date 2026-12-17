import { useEffect, useState } from "react";
import { api } from "../lib/api";

/** /internship/config from the API (fee, coupon terms…), or null until loaded / if the API is unreachable. */
export function useInternshipConfig() {
  const [config, setConfig] = useState(null);
  useEffect(() => {
    const ctrl = new AbortController();
    api("/internship/config", { signal: ctrl.signal })
      .then(setConfig)
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  return config;
}

/** The current internship fee in ₹ (set by the admin), or null until loaded / if the API is unreachable. */
export default function useInternshipFee() {
  return useInternshipConfig()?.feeInr ?? null;
}
