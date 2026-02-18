import Image from "next/image";

type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
};

async function getProducts(): Promise<Product[]> {
  const res = await fetch("https://fakestoreapi.com/products", {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch products: ${res.status}`);
  }

  const json: Product[] = await res.json();

  console.log("Full products array:", json);

  return json;
}

export default async function Home() {
  const data = await getProducts();

  return (
      <div>
        {data.map((p) => (
            <div key={p.id} style={{ marginBottom: 24 }}>
              <h3>{p.title}</h3>

              <Image
                  src={p.image}
                  alt={p.title}
                  width={200}
                  height={200}
                  style={{ objectFit: "contain" }}
              />

              <p>${p.price}</p>
            </div>
        ))}
      </div>
  );
}
