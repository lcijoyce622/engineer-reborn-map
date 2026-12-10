"use client";

import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";
import L from "leaflet";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";

const TAIWAN_CENTER: [number, number] = [23.7, 121];
const TAIWAN_ZOOM = 7;
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION = "&copy; OpenStreetMap 貢獻者";

// 兩個點在台北相距約 200 公尺(縮小時會合併),一個在台南。
const SPIKE_POINTS: { id: string; position: [number, number] }[] = [
  { id: "taipei-a", position: [25.033, 121.5654] },
  { id: "taipei-b", position: [25.0348, 121.5654] },
  { id: "tainan", position: [22.9997, 120.227] },
];

// 不用 Leaflet 預設的圖檔圖示:打包後圖檔路徑會跑掉。
const DOT_ICON = L.divIcon({ className: "spike-dot", html: "●", iconSize: [20, 20] });

export default function SpikeMapClient() {
  return (
    <MapContainer center={TAIWAN_CENTER} zoom={TAIWAN_ZOOM} style={{ height: "80vh" }}>
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
      <MarkerClusterGroup>
        {SPIKE_POINTS.map((point) => (
          <Marker key={point.id} position={point.position} icon={DOT_ICON} />
        ))}
      </MarkerClusterGroup>
    </MapContainer>
  );
}
