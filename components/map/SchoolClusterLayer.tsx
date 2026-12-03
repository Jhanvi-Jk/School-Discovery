"use client";
// School pins with clustering. Zoomed out, nearby schools merge into numbered circles
// ("42", "18") instead of a solid blob of pins; zoom in (or click a circle) and they split
// into small dots that grow a little as you get closer. Uses leaflet.markercluster directly
// (react-leaflet-cluster only supports react-leaflet 4).
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.markercluster";

export interface MapPin {
  id: string;
  slug: string;
  name: string;
  area: string | null;
  pos: [number, number];
}

interface Props {
  pins: MapPin[];
  /** Slugs that have a card on the current results page ("Scroll to card" only for those) */
  listedSlugs?: string[];
  onSchoolClick?: (slug: string) => void;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

// Dot size grows with zoom: 10 px at city level, 18 px at street level
const dotSize = (zoom: number) => Math.round(10 + (Math.min(Math.max(zoom, 11), 16) - 11) * 1.6);

function dotIcon(zoom: number) {
  const d = dotSize(zoom);
  return L.divIcon({
    className: "sf-pin",
    html: `<span style="width:${d}px;height:${d}px"></span>`,
    iconSize: [d, d],
    iconAnchor: [d / 2, d / 2],
    popupAnchor: [0, -d / 2],
  });
}

function clusterIcon(cluster: L.MarkerCluster) {
  const n = cluster.getChildCount();
  const size = n < 10 ? 30 : n < 50 ? 36 : n < 150 ? 42 : 48;
  return L.divIcon({
    className: "sf-cluster",
    html: `<span style="width:${size}px;height:${size}px">${n}</span>`,
    iconSize: [size, size],
  });
}

function popupHtml(p: MapPin, canScroll: boolean) {
  return `<div class="sf-popup">
    <p class="sf-popup-name">${esc(p.name)}</p>
    ${p.area ? `<p class="sf-popup-area">${esc(p.area)}</p>` : ""}
    ${canScroll ? `<button type="button" class="sf-popup-btn sf-popup-primary" data-scroll="${esc(p.slug)}">Scroll to card</button>` : ""}
    <a class="sf-popup-btn" href="/schools/${encodeURIComponent(p.slug)}">View profile</a>
  </div>`;
}

export function SchoolClusterLayer({ pins, listedSlugs, onSchoolClick }: Props) {
  const map = useMap();
  const groupRef = useRef<L.MarkerClusterGroup | null>(null);
  const clickRef = useRef(onSchoolClick);
  clickRef.current = onSchoolClick;

  // One cluster group for the life of the map
  useEffect(() => {
    const group = L.markerClusterGroup({
      iconCreateFunction: clusterIcon,
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      maxClusterRadius: (z: number) => (z >= 15 ? 24 : 48),
      disableClusteringAtZoom: 17,
      chunkedLoading: true,
    });
    groupRef.current = group;
    map.addLayer(group);

    // Re-size dots on zoom so they grow as the visitor zooms in
    const resize = () => {
      const icon = dotIcon(map.getZoom());
      group.eachLayer((m) => (m as L.Marker).setIcon(icon));
    };
    map.on("zoomend", resize);

    // "Scroll to card" lives in popup HTML, so listen for its click here
    const onPopup = (e: L.PopupEvent) => {
      const btn = e.popup.getElement()?.querySelector<HTMLButtonElement>("[data-scroll]");
      if (btn) btn.onclick = () => clickRef.current?.(btn.dataset.scroll!);
    };
    map.on("popupopen", onPopup);

    return () => {
      map.off("zoomend", resize);
      map.off("popupopen", onPopup);
      map.removeLayer(group);
      groupRef.current = null;
    };
  }, [map]);

  // Replace the markers whenever the result set changes (compared by content, not identity)
  const listedKey = listedSlugs ? listedSlugs.join(",") : null;
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    group.clearLayers();
    const icon = dotIcon(map.getZoom());
    const listed = listedKey != null ? new Set(listedKey.split(",")) : null;
    group.addLayers(pins.map((p) =>
      L.marker(p.pos, { icon, title: p.name, keyboard: true })
        .bindPopup(popupHtml(p, !listed || listed.has(p.slug)), { minWidth: 170 })
    ));
  }, [pins, listedKey, map]);

  return null;
}
