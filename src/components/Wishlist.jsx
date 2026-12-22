"use client";
import { createContext, useContext, useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { useEffect, useRef, useCallback } from "react";
const Saved = createContext(null);
export function WishlistProvider({ children }) {
  const { data } = useSession();
  const id = data?.user?.role === "customer" ? data.user.id : null;
  const [state, setState] = useState({});
  const seq = useRef(0);
  const reload = useCallback(async () => {
    const n = ++seq.current;
    if (!id) return;
    try {
      const data = await api.get("/wishlist");
      if (n === seq.current) setState({ id, data });
    } catch (e) {
      if (n === seq.current) setState({ id, error: e.message });
    }
  }, [id]);
  useEffect(() => {
    const timer = setTimeout(reload, 0);
    return () => {
      clearTimeout(timer);
    };
  }, [reload]);
  return (
    <Saved.Provider
      value={
        id ? { ...(state.id === id ? state : { loading: true }), reload } : null
      }
    >
      {children}
    </Saved.Provider>
  );
}
export const useWishlist = () => useContext(Saved);
export function SavePackage({ pkg }) {
  const saved = useWishlist();
  const [busy, setBusy] = useState(false);

  if (!saved) return null;

  const active = saved.data?.items?.some(
    (p) => p._id === pkg._id
  );

  const label = active
    ? "Remove from wishlist"
    : "Save to wishlist";

  async function toggle() {
    if (saved.error) return saved.reload();

    setBusy(true);

    try {
      const path = "/wishlist/" + pkg._id;

      if (active) {
        await api.delete(path);
      } else {
        await api.put(path, {});
      }

      toast.success(
        active
          ? "Removed from wishlist"
          : "Saved to wishlist"
      );

      await saved.reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      title={saved.error ? "Retry wishlist" : label}
      aria-label={saved.error ? "Retry wishlist" : label}
      aria-pressed={!!active}
      disabled={busy || saved.loading}
      onClick={toggle}
      className={`
        flex h-10 w-10 shrink-0 items-center
        justify-center rounded-full
        border border-white/70
        bg-white/95 shadow-md
        backdrop-blur-sm
        transition-all duration-300
        cursor-pointer
        hover:scale-110
        hover:bg-white
        hover:shadow-lg
        active:scale-90
        disabled:cursor-not-allowed
        disabled:opacity-70
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-red-500
        ${
          active
            ? "text-red-500"
            : "text-gray-600 hover:text-red-500"
        }
      `}
    >
      {busy ? (
        <span className="loading loading-spinner loading-sm" />
      ) : (
        <Heart
          size={21}
          strokeWidth={2}
          fill={active ? "currentColor" : "none"}
          className="transition-all duration-300"
        />
      )}
    </button>
  );
}
