'use client';

import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import type { EventItem } from '@/types';
import { formatEventDateTime, formatPrice } from '@/lib/utils';

function pinIcon(selected: boolean) {
  const size = selected ? 20 : 14;
  const bg = selected ? '#E14D5C' : '#131517';
  const ring = selected ? '0 0 0 5px rgba(225, 77, 92, 0.22), 0 4px 10px rgba(19, 21, 23, 0.3)' : '0 2px 6px rgba(19, 21, 23, 0.28)';
  return L.divIcon({
    className: '',
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:2.5px solid #ffffff;box-shadow:${ring};transition:transform 150ms ease;"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -12],
  });
}

function FlyToSelected({ event }: { event?: EventItem }) {
  const map = useMap();
  useEffect(() => {
    if (event?.venue) map.flyTo([event.venue.latitude, event.venue.longitude], Math.max(map.getZoom(), 13), { duration: 0.45 });
  }, [event, map]);
  return null;
}

function ResizeFix() {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);
    return () => ro.disconnect();
  }, [map]);
  return null;
}

function FitToEvents({ events }: { events: EventItem[] }) {
  const map = useMap();
  useEffect(() => {
    const pts = events.filter((e) => e.venue).map((e) => [e.venue!.latitude, e.venue!.longitude] as [number, number]);
    if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [44, 44], maxZoom: 14 });
    else if (pts.length === 1) map.setView(pts[0], 14);
  }, [events, map]);
  return null;
}

export function EventMap({
  events,
  selectedEventId,
  onMarkerClick,
  center = [31.5204, 74.3587],
  zoom = 12,
  className,
}: {
  events: EventItem[];
  selectedEventId?: number | null;
  onMarkerClick?: (id: number) => void;
  center?: [number, number];
  zoom?: number;
  className?: string;
}) {
  const withVenue = useMemo(() => events.filter((e) => e.venue), [events]);
  const selected = withVenue.find((e) => e.id === selectedEventId);

  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom className={className || 'h-full w-full'}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ResizeFix />
      <FitToEvents events={withVenue} />
      <FlyToSelected event={selected} />
      {withVenue.map((event) => (
        <Marker
          key={event.id}
          position={[event.venue!.latitude, event.venue!.longitude]}
          icon={pinIcon(event.id === selectedEventId)}
          eventHandlers={{ click: () => onMarkerClick?.(event.id) }}
        >
          <Popup>
            <div className="min-w-[180px] space-y-1">
              <p className="text-[11px] font-medium text-ink-muted">{event.category?.name || 'Event'}</p>
              <Link href={`/events/${event.slug}`} className="block font-heading text-[14px] font-semibold leading-snug text-navy-900 hover:text-brand">
                {event.title}
              </Link>
              <p className="tabular-nums text-[12px] text-ink-muted">{formatEventDateTime(event.date_time)}</p>
              <p className="tabular-nums pt-0.5 text-[12px] font-semibold text-navy-900">{formatPrice(event.ticket_price)}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
