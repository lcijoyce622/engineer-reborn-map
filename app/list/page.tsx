import type { Metadata } from "next";
import { loadBrands } from "@/lib/data/loadBrands";
import { theme } from "@/theme";
import { ListView } from "../_components/list/ListView";

export const metadata: Metadata = { title: theme.copy.list.pageTitle };

export default function ListPage() {
  const { brands } = loadBrands();
  return <ListView brands={brands} />;
}
