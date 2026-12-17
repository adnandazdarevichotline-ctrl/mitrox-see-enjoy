import { useEffect, useState } from "react";

const CHIPS_KEY = "see-enjoy-vip-chips-v1";
const INITIAL_CHIPS = 10000;

export function getVipChips(): number {
  try {
    const raw = localStorage.getItem(CHIPS_KEY);
    if (raw !== null) {
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 0) return Math.floor(n);
    }
  } catch {
    // ignore
  }
  return INITIAL_CHIPS;
}

export function setVipChips(amount: number): number {
  const safe = Math.max(0, Math.floor(amount));
  try {
    localStorage.setItem(CHIPS_KEY, String(safe));
    window.dispatchEvent(new CustomEvent("see-enjoy-chips-change", { detail: safe }));
  } catch {
    // ignore
  }
  return safe;
}

export function addVipChips(delta: number): number {
  return setVipChips(getVipChips() + delta);
}

export function useVipChips() {
  const [chips, setChips] = useState<number>(() => getVipChips());

  useEffect(() => {
    const onChange = (e: Event) => {
      const custom = e as CustomEvent<number>;
      if (typeof custom.detail === "number") {
        setChips(custom.detail);
      } else {
        setChips(getVipChips());
      }
    };
    window.addEventListener("see-enjoy-chips-change", onChange);
    return () => window.removeEventListener("see-enjoy-chips-change", onChange);
  }, []);

  const adjust = (delta: number) => addVipChips(delta);
  const refill = () => addVipChips(2500);

  return { chips, adjust, refill };
}
