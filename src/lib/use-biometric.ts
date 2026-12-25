"use client";

import { useEffect, useState } from "react";
import { biometricName } from "./passkey-account";

/** This device's sensor name (Face ID, Touch ID, Windows Hello…), set after the page loads so it never mismatches. */
export function useBiometricName() {
  const [name, setName] = useState("Face ID");
  useEffect(() => {
    const t = window.setTimeout(() => setName(biometricName()), 0);
    return () => window.clearTimeout(t);
  }, []);
  return name;
}
