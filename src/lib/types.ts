export const categories = [
  {
    value: "FRUITS",
    label: "Fruits",
    examples: "Mango, banana, litchi",
    tint: "bg-sand",
  },
  {
    value: "VEGETABLES",
    label: "Vegetables",
    examples: "Leafy greens, gourds, roots",
    tint: "bg-mint",
  },
  {
    value: "GRAINS",
    label: "Grains",
    examples: "Rice, wheat, pulses",
    tint: "bg-wheat",
  },
  {
    value: "DAIRY_EGGS",
    label: "Dairy & Eggs",
    examples: "Milk, ghee, eggs",
    tint: "bg-sky-tint",
  },
  {
    value: "HONEY_SPICES",
    label: "Honey & Spices",
    examples: "Honey, turmeric, chilli",
    tint: "bg-blush",
  },
] as const;

export type Category = (typeof categories)[number]["value"];

export function categoryLabel(value: Category) {
  return (
    categories.find((category) => category.value === value)?.label ?? value
  );
}

export type Product = {
  id: string;
  name: string;
  description: string;
  category: Category;
  packSize: string;
  price: number;
  stock: number;
  imageUrl: string;
  farmerId: string;
  farmer: { id: string; name: string };
};

export type ProductList = {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "FARMER" | "ADMIN";
};

export const taka = (amount: number) => `৳${amount.toLocaleString("en-IN")}`;
