"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSocket } from "../SocketProvider";

const WATCH_OPTIONS = { enableHighAccuracy: true, timeout: 25000, maximumAge: 15000 };
const RETRY_OPTIONS = { timeout: 25000, maximumAge: 15000 };

/** Track one position for both the driver map and online WebSocket updates. */
export function useDriverLocationUpdate(isAvailable: boolean, intervalMs = 20000, isMapVisible = false) {
  const { publish, connected } = useSocket();
  const [position, setPosition] = useState<GeolocationPosition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const latestPosition = useRef<GeolocationPosition | null>(null);
  const refreshLocation = useRef<(() => void) | null>(null);
  const shouldLocate = isAvailable || isMapVisible;

  useEffect(() => {
    if (!shouldLocate) return;
    if (!window.isSecureContext) {
      setError("Hãy mở Eatzy bằng HTTPS để dùng vị trí trên điện thoại.");
      return;
    }
    const geolocation = navigator.geolocation;
    if (!geolocation) {
      setError("Trình duyệt không hỗ trợ định vị.");
      return;
    }

    let cancelled = false;
    let requesting = false;
    let denied = false;

    const receive = (reading: GeolocationPosition) => {
      if (cancelled || reading.timestamp < (latestPosition.current?.timestamp ?? -Infinity)) return;
      denied = false;
      latestPosition.current = reading;
      setPosition(reading);
      setError(null);
    };

    const fail = (err: GeolocationPositionError) => {
      if (cancelled) return;
      if (err.code === err.PERMISSION_DENIED) {
        denied = true;
        latestPosition.current = null;
        setPosition(null);
        setError("Hãy cấp quyền vị trí cho trang trong trình duyệt.");
      } else if (!denied) {
        setError("Chưa lấy được vị trí mới. Bấm nút định vị để thử lại.");
      }
    };

    const requestPosition = () => {
      if (requesting || document.visibilityState !== "visible") return;
      requesting = true;
      const startedAt = Date.now();
      geolocation.getCurrentPosition((reading) => {
        requesting = false;
        receive(reading);
      }, (err) => {
        requesting = false;
        if (err.code === err.PERMISSION_DENIED || (latestPosition.current?.timestamp ?? 0) < startedAt) fail(err);
      }, RETRY_OPTIONS);
    };

    refreshLocation.current = requestPosition;
    const watchId = geolocation.watchPosition(receive, (err) => {
      if (err.code === err.PERMISSION_DENIED || (latestPosition.current?.timestamp ?? 0) < Date.now() - WATCH_OPTIONS.maximumAge) fail(err);
    }, WATCH_OPTIONS);
    requestPosition();
    document.addEventListener("visibilitychange", requestPosition);
    window.addEventListener("focus", requestPosition);

    return () => {
      cancelled = true;
      refreshLocation.current = null;
      geolocation.clearWatch(watchId);
      document.removeEventListener("visibilitychange", requestPosition);
      window.removeEventListener("focus", requestPosition);
    };
  }, [shouldLocate]);

  useEffect(() => {
    if (!isAvailable || !connected) return;

    const interval = setInterval(() => {
      const coords = latestPosition.current?.coords;
      if (!coords) return;
      publish("/app/driver/location", {
        latitude: coords.latitude,
        longitude: coords.longitude,
        timestamp: new Date().toISOString(),
      });
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isAvailable, connected, publish, intervalMs]);

  const forceUpdate = useCallback(() => refreshLocation.current?.(), []);
  return { position, error, forceUpdate };
}
