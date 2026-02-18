"use client";

import Link from "next/link";
import { useCart } from "@/app/cart/CartProvider";

export default function Header() {
    const { totalQty, totalAmount } = useCart();

    return (
        <header style={{ padding: "12px 24px", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between" }}>
            <Link href="/" style={{ textDecoration: "none", fontWeight: 700 }}>
                My Store
            </Link>

            <div style={{ display: "flex", gap: 16 }}>
                <div>
                    <strong>Items:</strong> {totalQty}
                </div>
                <div>
                    <strong>Total:</strong> ${totalAmount.toFixed(2)}
                </div>
            </div>
        </header>
    );
}
