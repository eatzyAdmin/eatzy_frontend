"use client";
import { useCallback, useEffect, useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { DriverOrderOffer, DriverActiveOrder, DriverEarningsSummary, PaymentMethod } from "@repo/types";
import { orderApi } from "@repo/api";
import { useOrderNotifications } from "@repo/socket";

export const orderOffersKeys = {
  all: ["order-offers"] as const,
  myOffers: () => [...orderOffersKeys.all, "my-offers"] as const,
};

export default function useOrderOffers(online: boolean) {
  const queryClient = useQueryClient();
  const [countdown, setCountdown] = useState(0);
  const refreshOffers = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: orderOffersKeys.myOffers() });
  }, [queryClient]);
  const { connected } = useOrderNotifications(refreshOffers, refreshOffers);

  const { data: ordersData, isLoading } = useQuery({
    queryKey: orderOffersKeys.myOffers(),
    queryFn: async () => {
      // Use explicit status filtering for better compatibility with backend Spring Filter
      const ACTIVE_STATUSES = ['PREPARING', 'DRIVER_ASSIGNED', 'READY', 'PICKED_UP', 'ARRIVED'];
      const statusFilter = ACTIVE_STATUSES.map(s => `orderStatus~'${s}'`).join(' or ');

      const response = await orderApi.getMyDriverOrders({
        filter: `(${statusFilter}) and requestKey is not null`,
      });
      return response.data;
    },
    enabled: online,
    refetchInterval: connected ? 30_000 : 5_000,
    refetchOnWindowFocus: "always",
    refetchOnReconnect: "always",
  });

  const { currentOffer, activeOrder } = useMemo(() => {
    const orders = ordersData?.result ?? [];
    // Current Panel statuses: AFTER PREPARING
    const CURRENT_PANEL_STATUSES = ['DRIVER_ASSIGNED', 'READY', 'PICKED_UP', 'ARRIVED'];

    // An order is an active order (Current Panel) if its status is in CURRENT_PANEL_STATUSES
    const active = orders.find(o => !o.assignedAt && CURRENT_PANEL_STATUSES.includes(o.orderStatus));

    // If there's an active order, we show the Current Panel
    if (active) {
      const activeOrder: DriverActiveOrder = {
        id: active.id.toString(),
        phase: (active.orderStatus === 'PICKED_UP' || active.orderStatus === 'ARRIVED') ? 'DELIVERY' : 'PICKUP',
        orderStatus: active.orderStatus,
        workflowStatus: active.workflowStatus,
        pickup: {
          name: active.restaurant.name,
          address: active.restaurant.address || '',
          lng: active.restaurant.longitude || 0,
          lat: active.restaurant.latitude || 0,
        },
        dropoff: {
          address: active.deliveryAddress,
          lng: active.deliveryLongitude,
          lat: active.deliveryLatitude,
        },
        driverLocation: {
          lng: active.driver?.longitude || 0,
          lat: active.driver?.latitude || 0,
        },
        customer: {
          id: active.customer?.id,
          name: active.customer?.name,
          phoneNumber: active.customer?.phoneNumber,
        },
        paymentMethod: active.paymentMethod as PaymentMethod,
        earnings: {
          orderId: active.id.toString(),
          orderSubtotal: active.subtotal,
          orderItemsCount: active.orderItems.reduce((total, item) => total + item.quantity, 0),
          deliveryFee: active.deliveryFee,
          driverCommissionAmount: active.driverCommissionAmount ?? null,
          driverNetEarning: active.driverNetEarning ?? null,
        } as DriverEarningsSummary,
        distanceKm: active.distance,
      };
      return { currentOffer: null, activeOrder };
    }

    // Otherwise, it's an offer (Recommend Panel)
    const offer = orders.find(o => o.assignedAt || (o.assignedAt === undefined && o.orderStatus === "PREPARING"));

    if (offer) {
      const currentOffer: DriverOrderOffer = {
        id: offer.id.toString(),
        netEarning: offer.driverNetEarning ?? null,
        orderValue: offer.totalAmount,
        paymentMethod: offer.paymentMethod as PaymentMethod,
        distanceKm: offer.distance || 0,
        pickup: {
          name: offer.restaurant.name,
          address: offer.restaurant.address || '',
          lng: offer.restaurant.longitude || 0,
          lat: offer.restaurant.latitude || 0,
        },
        dropoff: {
          address: offer.deliveryAddress,
          lng: offer.deliveryLongitude,
          lat: offer.deliveryLatitude,
        },
        expireSeconds: 30,
        expiresAt: offer.driverOfferExpiresAt,
      };
      return { currentOffer, activeOrder: null };
    }

    return { currentOffer: null, activeOrder: null };
  }, [ordersData]);

  const acceptMutation = useMutation({
    mutationFn: async (orderId: string) => {
      return await orderApi.acceptOrderByDriver(parseInt(orderId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderOffersKeys.all });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (orderId: string) => {
      return await orderApi.rejectOrderByDriver(parseInt(orderId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderOffersKeys.all });
    },
  });

  const offerId = currentOffer?.id;
  const expireSeconds = currentOffer?.expireSeconds;
  const expiresAt = currentOffer?.expiresAt;

  // The backend accepts unresponded offers. This timer only updates the display.
  useEffect(() => {
    if (!offerId || !expireSeconds) {
      setCountdown(0);
      return;
    }

    const serverDeadline = expiresAt ? Date.parse(expiresAt) : NaN;
    const deadline = Number.isFinite(serverDeadline) ? serverDeadline : Date.now() + expireSeconds * 1000;
    const updateCountdown = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setCountdown(remaining);
      if (remaining === 0) clearInterval(timer);
    };
    const timer = setInterval(updateCountdown, 250);
    updateCountdown();
    return () => clearInterval(timer);
  }, [offerId, expireSeconds, expiresAt]);

  const acceptOffer = useCallback(() => {
    if (currentOffer) {
      acceptMutation.mutate(currentOffer.id);
    }
  }, [currentOffer, acceptMutation]);

  const rejectOffer = useCallback(() => {
    if (currentOffer) {
      rejectMutation.mutate(currentOffer.id);
    }
  }, [currentOffer, rejectMutation]);

  return {
    currentOffer,
    activeOrder,
    countdown,
    acceptOffer,
    rejectOffer,
    isLoading
  };
}

