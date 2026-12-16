import { useEffect, useState } from "react";
import { api } from "../lib/api";

/** The current internship fee in ₹ (set by the admin), or null until loaded / if the API is unreachable. */
export default function useInternshipFee() {
  const [fee, setFee] = useState(null);
  useEffect(() => {
    const ctrl = new AbortController();
    api("/internship/config", { signal: ctrl.signal })
      .then((c) => setFee(c.feeInr ?? null))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  return fee;
}
