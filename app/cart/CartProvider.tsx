"use client";

import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useReducer,
    useRef,
} from "react";

export type CartItem = {
    id: number;
    title: string;
    price: number;
    image: string;
    qty: number;
};

type CartState = {
    items: Record<number, CartItem>;
};

type CartAction =
    | { type: "ADD"; payload: Omit<CartItem, "qty">; qty?: number }
    | { type: "REMOVE"; id: number }
    | { type: "CLEAR" };

const STORAGE_KEY = "kang_cart_v1";

const CartContext = createContext<{
    state: CartState;
    addToCart: (p: Omit<CartItem, "qty">, qty?: number) => void;
    removeFromCart: (id: number) => void;
    clearCart: () => void;
    totalQty: number;
    totalAmount: number;
} | null>(null);

function cartReducer(state: CartState, action: CartAction): CartState {
    switch (action.type) {
        case "ADD": {
            const qty = action.qty ?? 1;
            const p = action.payload;

            const existing = state.items[p.id];
            const nextQty = (existing?.qty ?? 0) + qty;

            return {
                items: {
                    ...state.items,
                    [p.id]: { ...p, qty: nextQty },
                },
            };
        }

        case "REMOVE": {
            // ✅ delete sobre copia (sin variable fantasma)
            const newItems = { ...state.items };
            delete newItems[action.id];
            return { items: newItems };
        }

        case "CLEAR":
            return { items: {} };

        default:
            return state;
    }
}

function loadInitialCartState(): CartState {
    if (typeof window === "undefined") return { items: {} };

    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return { items: {} };

        const parsed = JSON.parse(raw) as CartState;

        if (
            !parsed ||
            typeof parsed !== "object" ||
            !parsed.items ||
            typeof parsed.items !== "object"
        ) {
            return { items: {} };
        }

        return parsed;
    } catch {
        return { items: {} };
    }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(cartReducer, undefined, loadInitialCartState);

    const didMountRef = useRef(false);

    useEffect(() => {
        if (!didMountRef.current) {
            didMountRef.current = true;
            return;
        }

        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // ignore storage errors
        }
    }, [state]);

    const totalQty = useMemo(() => {
        return Object.values(state.items).reduce(
            (acc, item) => acc + item.qty,
            0
        );
    }, [state.items]);

    const totalAmount = useMemo(() => {
        return Object.values(state.items).reduce(
            (acc, item) => acc + item.qty * item.price,
            0
        );
    }, [state.items]);

    const value = useMemo(
        () => ({
            state,
            addToCart: (p: Omit<CartItem, "qty">, qty?: number) =>
                dispatch({ type: "ADD", payload: p, qty }),
            removeFromCart: (id: number) =>
                dispatch({ type: "REMOVE", id }),
            clearCart: () => dispatch({ type: "CLEAR" }),
            totalQty,
            totalAmount,
        }),
        [state, totalQty, totalAmount]
    );

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCart must be used within CartProvider");
    return ctx;
}
