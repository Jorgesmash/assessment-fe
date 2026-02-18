import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import AddToCartButton from "@/app/products/[id]/AddToCartButton";

type Product = {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
    rating: { rate: number; count: number };
};

// ✅ ISR: revalida cada 10s
export const revalidate = 10;

type PageProps = {
    params: Promise<{ id: string }>;
};

async function getProduct(id: string): Promise<Product> {
    const numericId = Number(id);

    if (!id || Number.isNaN(numericId) || numericId <= 0) {
        notFound();
    }

    const res = await fetch(`https://fakestoreapi.com/products/${numericId}`, {
        next: { revalidate },
    });

    if (res.status === 404) {
        notFound();
    }

    if (!res.ok) {
        throw new Error(`Failed to fetch product ${numericId}: ${res.status}`);
    }

    const text = await res.text();

    if (!text) {
        throw new Error(`Empty response body for product ${numericId}`);
    }

    try {
        return JSON.parse(text) as Product;
    } catch {
        throw new Error(
            `Invalid JSON for product ${numericId}. First 200 chars: ${text.slice(0, 200)}`
        );
    }
}

// ✅ Cache para evitar doble fetch (metadata + page)
const getProductCached = cache(getProduct);

// ✅ SEO dinámico
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { id } = await params;

    const product = await getProductCached(id);

    const title = `${product.title} | Products`;
    const description =
        product.description.length > 155
            ? product.description.slice(0, 152) + "..."
            : product.description;

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

    return {
        metadataBase: new URL(siteUrl),
        title,
        description,
        alternates: {
            canonical: `/products/${product.id}`,
        },
        openGraph: {
            title,
            description,
            type: "website",
            images: [
                {
                    url: product.image,
                    alt: product.title,
                },
            ],
        },
    };
}

export default async function ProductPage({ params }: PageProps) {
    const { id } = await params;

    const product = await getProductCached(id);

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

    const productJsonLd = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.title,
        description: product.description,
        image: [product.image],
        category: product.category,
        sku: String(product.id),
        offers: {
            "@type": "Offer",
            priceCurrency: "USD",
            price: String(product.price),
            availability: "https://schema.org/InStock",
            url: `${siteUrl}/products/${product.id}`,
        },
        aggregateRating: product.rating
            ? {
                "@type": "AggregateRating",
                ratingValue: String(product.rating.rate),
                reviewCount: String(product.rating.count),
            }
            : undefined,
    };

    const breadcrumbJsonLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: `${siteUrl}/`,
            },
            {
                "@type": "ListItem",
                position: 2,
                name: "Products",
                item: `${siteUrl}/products`,
            },
            {
                "@type": "ListItem",
                position: 3,
                name: product.title,
                item: `${siteUrl}/products/${product.id}`,
            },
        ],
    };

    return (
        <div style={{ maxWidth: 960, margin: "0 auto", padding: 24 }}>

            <nav aria-label="Breadcrumb" style={{ marginBottom: 16, fontSize: 14 }}>
                <Link href="/" style={{ textDecoration: "underline" }}>
                    Home
                </Link>{" "}
                /{" "}
                <Link href="/products" style={{ textDecoration: "underline" }}>
                    Products
                </Link>{" "}
                / <span aria-current="page">{product.title}</span>
            </nav>

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
            />

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
            />

            <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 24 }}>
                <div
                    style={{
                        border: "1px solid #eee",
                        borderRadius: 12,
                        padding: 16,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <Image
                        src={product.image}
                        alt={product.title}
                        width={320}
                        height={320}
                        style={{
                            objectFit: "contain",
                            width: "100%",
                            height: "auto",
                        }}
                        priority
                    />
                </div>

                <div>
                    <h1 style={{ marginTop: 0 }}>{product.title}</h1>
                    <p style={{ fontSize: 22, fontWeight: 700 }}>${product.price}</p>

                    <div style={{ margin: "12px 0 18px" }}>
                        <AddToCartButton
                            id={product.id}
                            title={product.title}
                            price={product.price}
                            image={product.image}
                        />
                    </div>

                    <h3>Descripción</h3>
                    <p style={{ lineHeight: 1.6 }}>{product.description}</p>
                </div>
            </div>
        </div>
    );
}
