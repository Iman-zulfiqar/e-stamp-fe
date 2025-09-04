import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../lib/api";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

// Types
interface Application {
  id: string;
  applicantType: "self" | "agent";
  agentName?: string;
  agentCNIC?: string;
  applicantName: string;
  applicantCNIC: string;
  relation: string;
  applicantContact: string;
  applicantEmail: string;
  applicantAddress: string;
  stampPurpose: string;
  denomination: string;
  serialNumber?: string;
  numberOfStamps: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
}

interface CreateApplicationData {
  applicantType: "self" | "agent";
  agentName?: string;
  agentContact?: string;
  agentClub?: string;
  agentEmail?: string;
  applicantName: string;
  applicantCNIC: string;
  relation: string;
  relationName: string;
  applicantContact: string;
  applicantEmail: string;
  applicantAddress: string;
  purpose: string;
  othersChecked?: boolean;
  serialNumber: string;
  denomination: string;
  numStamps: string;
  date: Date;
  reason: string;
}

// Query Keys
export const applicationKeys = {
  all: ["applications"] as const,
  lists: () => [...applicationKeys.all, "list"] as const,
  list: (filters: Record<string, any>) =>
    [...applicationKeys.lists(), { filters }] as const,
  details: () => [...applicationKeys.all, "detail"] as const,
  detail: (id: string) => [...applicationKeys.details(), id] as const,
};

// Queries
export const useApplications = (filters?: Record<string, any>) => {
  return useQuery({
    queryKey: applicationKeys.list(filters || {}),
    queryFn: () => {
      const searchParams = new URLSearchParams(filters);
      return apiClient.get<Application[]>(`/reports/`);
    },
  });
};

export const useApplication = (id: string) => {
  return useQuery({
    queryKey: applicationKeys.detail(id),
    queryFn: () => apiClient.get<Application>(`/reports/${id}`),
    enabled: !!id,
  });
};

// Mutations
export const useCreateApplication = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (data: CreateApplicationData) =>
      apiClient.post<Application>("/reports/", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.lists() });
      toast({
        title: "Application submitted successfully",
        description: "Your e-stamp application has been processed",
      });
      navigate("/reports");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    },
  });
};

export const useUpdateApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateApplicationData>;
    }) => apiClient.put<Application>(`/applications/${id}`, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(id) });
    },
  });
};

export const useDeleteApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/applications/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.lists() });
    },
  });
};
