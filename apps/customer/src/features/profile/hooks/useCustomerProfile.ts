import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { getMyCustomerProfile, createCustomerProfile, updateCustomerProfile } from "../api";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ResCustomerProfileDTO } from "@repo/types";
import { sileo } from "@/components/DynamicIslandToast";

export const useCustomerProfile = () => {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch } = useQuery<ResCustomerProfileDTO | null>({
    queryKey: ["customer", "profile", "me", user?.id],
    queryFn: async () => {
      try {
        const res = await getMyCustomerProfile();
        return res.data ?? null;
      } catch (error) {
        const failure = error as { statusCode?: number; message?: string };
        // A newly registered customer has an account before creating a profile.
        if (failure.statusCode === 400 && failure.message === "Customer profile not found for current user") return null;
        throw error;
      }
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });

  const updateProfileMutation = useMutation({
    mutationFn: (input: any) => data === null ? createCustomerProfile(input) : updateCustomerProfile(input),
    onSuccess: async () => {
      sileo.success({
        actionType: "profile_update_success",
        title: "Update Successful",
        description: "Your personal info has been saved.",
        avatarUrl: data?.user?.avatar
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["customer", "profile", "me"] }),
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] }),
      ]);
    },
    onError: (err: any) => {
      sileo.error({
        actionType: "profile_update_error",
        title: "Update Failed",
        description: err?.message || err.response?.data?.message || "An error occurred while updating info."
      });
    }
  });

  return {
    profile: data ?? null,
    isLoading,
    isError,
    error,
    refetch,
    updateProfile: updateProfileMutation.mutate,
    isUpdating: updateProfileMutation.isPending,
    refresh: useCallback(async () => {
      await Promise.all([
        queryClient.resetQueries({ queryKey: ["customer", "profile", "me"] }),
        new Promise((resolve) => setTimeout(resolve, 800)),
      ]);
    }, [queryClient]),
  };
};
