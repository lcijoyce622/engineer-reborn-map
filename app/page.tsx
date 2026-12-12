import { countIndustries } from "@/lib/brands/derive";
import { loadBrands } from "@/lib/data/loadBrands";
import { MapView } from "./_components/map/MapView";

export default function HomePage() {
  const { brands } = loadBrands();
  return <MapView brands={brands} jobCount={countIndustries(brands)} />;
}
