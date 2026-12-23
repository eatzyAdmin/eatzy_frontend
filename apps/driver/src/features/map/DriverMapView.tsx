"use client";
import { useCallback, useEffect, useMemo, useRef } from "react";
import Map, { Marker, type MapRef } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import type { DriverActiveOrder } from "@repo/types";
import DriverOrderMapView from "./DriverOrderMapView";

import { useDriverLocation } from "@/app/(protected)/(normal)/context/DriverLocationContext";

export default function DriverMapView({ locateVersion = 0, activeOrder }: { locateVersion?: number; activeOrder?: DriverActiveOrder | null }) {
  const _X_T = "cGsuZXlKMUlqb2libWRvYjJGdVoyaHBaVzRpTENKaElqb2lZMjFwWkcwNGNtTnhNRGczWXpKdWNURnZkemd5WXpWNVppSjkuYWRKRjY5QnpMVGttWlp5c01YZ1Vodw==";
  const token = typeof window !== 'undefined' ? atob(_X_T) : Buffer.from(_X_T, 'base64').toString();
  const mapRef = useRef<MapRef>(null);
  const { position, error, forceUpdate } = useDriverLocation();
  const lastCenteredRequest = useRef<number | null>(null);
  const lastLocateVersion = useRef(locateVersion);
  const readingAtLocate = useRef<GeolocationPosition | null | undefined>(undefined);
  const userPos = useMemo(() => position
    ? { lng: position.coords.longitude, lat: position.coords.latitude }
    : null, [position]);

  const initialView = userPos
    ? { longitude: userPos.lng, latitude: userPos.lat, zoom: 14 }
    : { longitude: 106.66, latitude: 10.76, zoom: 12 };

  useEffect(() => {
    if (lastLocateVersion.current === locateVersion) return;
    lastLocateVersion.current = locateVersion;
    readingAtLocate.current = position;
    forceUpdate();
  }, [forceUpdate, locateVersion, position]);

  const centerOnUser = useCallback(() => {
    const map = mapRef.current;
    if (!map || !userPos) return;
    const receivedNewPosition = readingAtLocate.current !== undefined && readingAtLocate.current !== position;
    if (receivedNewPosition) readingAtLocate.current = undefined;
    if (!receivedNewPosition && lastCenteredRequest.current === locateVersion) return;
    lastCenteredRequest.current = locateVersion;
    map.flyTo({ center: [userPos.lng, userPos.lat], zoom: locateVersion ? 16 : 14, duration: 900 });
  }, [locateVersion, position, userPos]);

  useEffect(centerOnUser, [centerOnUser]);

  const locationNotice = error && (
    <div role="status" className="absolute left-2 top-2 bg-white/90 backdrop-blur-sm border border-gray-200 text-xs text-gray-700 px-2 py-1 rounded">
      {userPos ? "Đang hiển thị vị trí gần nhất. " : ""}{error}
    </div>
  );

  if (!token) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-white">
        <div className="text-sm text-gray-600">Chưa cấu hình Mapbox token</div>
      </div>
    );
  }

  // If there's an active order, show the order map view
  if (activeOrder) {
    return (
      <div className="relative w-full h-full">
        <DriverOrderMapView 
          order={activeOrder} 
          locateVersion={locateVersion} 
          currentDriverPos={userPos}
        />
        {locationNotice}
      </div>
    );
  }

  // Otherwise show normal driver location tracking
  return (
    <div className="relative w-full h-full">
      <Map
        ref={mapRef}
        onLoad={centerOnUser}
        mapStyle="mapbox://styles/mapbox/streets-v12"
        mapboxAccessToken={token}
        initialViewState={initialView}
        style={{ width: "100%", height: "100%" }}
      >
        {userPos && (
          <Marker longitude={userPos.lng} latitude={userPos.lat} anchor="center">
            <div className="relative">
              <div className="w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-lg" />
              {locateVersion > 0 && (
                <div key={locateVersion} className="absolute -inset-3 rounded-full border-2 border-blue-400/60 animate-ping [animation-iteration-count:1] [animation-fill-mode:forwards]" />
              )}
            </div>
          </Marker>
        )}
      </Map>
      {locationNotice}
    </div>
  );
}
