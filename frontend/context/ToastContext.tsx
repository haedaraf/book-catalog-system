"use client";

// Re-export sonner toast so existing `useToast()` callers keep working.
// New code can import `toast` from "sonner" directly.
import { toast as sonnerToast } from "sonner";
export type ToastType = "success" | "error" | "info";

export function useToast() {
  return (message: string, type: ToastType = "info") => {
    if (type === "success") sonnerToast.success(message);
    else if (type === "error") sonnerToast.error(message);
    else sonnerToast(message);
  };
}
