'use client';

import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';

const pin = L.divIcon({
  className: '',
  html: `<span style="display:block;width:34px;height:34px;border-radius:50% 50% 50% 0;background:#DC2626;transform:rotate(-45deg);border:3px solid white;box-shadow:0 3px 8px rgba(0,0,0,0.35);"></span>`,
  iconSize: [34, 34],
  iconAnchor: [17, 34],
});

export function MiniMap({ latitude, longitude }: { latitude: number; longitude: number }) {
  return (
    <MapContainer center={[latitude, longitude]} zoom={15} scrollWheelZoom={false} className="h-64 w-full rounded-card sm:h-72">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[latitude, longitude]} icon={pin} />
    </MapContainer>
  );
}
