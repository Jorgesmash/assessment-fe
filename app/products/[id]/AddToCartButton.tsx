"use client";

import { useCart } from "@/app/cart/CartProvider";

export default function AddToCartButton(props: {
    id: number;
    title: string;
    price: number;
    image: string;
}) {
    const { addToCart } = useCart();

    return (
        <button
            type="button"
            onClick={() => addToCart(props, 1)}
            style={{
                padding: "10px 14px",
                borderRadius: 8,
                border: "1px solid #333",
                background: "#111",
                color: "white",
                cursor: "pointer",
            }}
        >
            Add to cart
        </button>
    );
}
