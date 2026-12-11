"use client";

import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "./map.css";
import { useMemo, useRef } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import type { Brand, BrandLocation } from "@/lib/brands/types";
import { BrandPopupCard } from "./BrandPopupCard";
import { MAP_MAX_ZOOM, TAIWAN_BOUNDS, TILE_ATTRIBUTION, TILE_URL } from "./mapConfig";
import { brandPinIcon, clusterIcon } from "./mapIcons";
import type { MapTileEvent } from "./mapStatus";

// 同一個地點每次都給同一個座標陣列:react-leaflet 看到新陣列就會呼叫 setLatLng,
// 點合併套件會把那個點拿掉再放回去,開著的小卡被關掉、攤開的點縮回合併點
const positions = new WeakMap<BrandLocation, [number, number]>();
function positionOf(location: BrandLocation): [number, number] {
  let position = positions.get(location);
  if (!position) {
    position = [location.lat, location.lng];
    positions.set(location, position);
  }
  return position;
}

export type BrandMapProps = {
  brands: Brand[];
  /** 手機點了直接開面板;電腦先開小卡 */
  isMobile: boolean;
  onOpenBrand: (id: string) => void;
  onStatus: (event: MapTileEvent) => void;
};

/**
 * Leaflet 地圖:只在瀏覽器跑,由 MapScreen 用 next/dynamic(ssr: false)載入。
 * 合併點用自己的圖示(.map-cluster),不引入點合併套件的預設樣式檔。
 */
export default function BrandMap({ brands, isMobile, onOpenBrand, onStatus }: BrandMapProps) {
  const loadedCountRef = useRef(0);
  const tileEvents = useMemo(
    () => ({
      tileload: () => {
        loadedCountRef.current += 1;
        onStatus({ type: "tileload" });
      },
      load: () => onStatus({ type: "settled", loadedCount: loadedCountRef.current }),
    }),
    [onStatus],
  );

  return (
    <MapContainer bounds={TAIWAN_BOUNDS} maxZoom={MAP_MAX_ZOOM} className="h-full w-full">
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} eventHandlers={tileEvents} />
      <MarkerClusterGroup iconCreateFunction={clusterIcon} showCoverageOnHover={false}>
        {brands.flatMap((brand) =>
          brand.locations
            .filter((location) => location.kind === "hq")
            .map((location) => (
              <Marker
                key={`${brand.id}-${location.lat}-${location.lng}`}
                position={positionOf(location)}
                icon={brandPinIcon(brand.industry)}
                title={brand.name}
                eventHandlers={isMobile ? { click: () => onOpenBrand(brand.id) } : undefined}
              >
                {isMobile ? null : (
                  <Popup className="map-popup" closeButton={false} minWidth={288}>
                    <BrandPopupCard brand={brand} onOpenBrand={onOpenBrand} />
                  </Popup>
                )}
              </Marker>
            )),
        )}
      </MarkerClusterGroup>
    </MapContainer>
  );
}
