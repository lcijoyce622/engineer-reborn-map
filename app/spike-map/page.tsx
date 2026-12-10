import type { Metadata } from "next";
import SpikeMap from "./_components/SpikeMap";

export const metadata: Metadata = { title: "試做地圖" };

export default function SpikeMapPage() {
  return (
    <main>
      <h1>試做地圖</h1>
      <SpikeMap />
    </main>
  );
}
