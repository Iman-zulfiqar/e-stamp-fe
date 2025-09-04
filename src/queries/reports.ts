import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api';

// Types
interface Report {
  id: string;
  applicationId: string;
  reportNumber: string;
  applicantName: string;
  stampPurpose: string;
  denomination: string;
  numberOfStamps: number;
  totalAmount: number;
  status: 'generated' | 'downloaded' | 'verified';
  generatedAt: string;
  qrCode?: string;
  pdfUrl?: string;
}

interface ReportFilters {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

// Query Keys
export const reportKeys = {
  all: ['reports'] as const,
  lists: () => [...reportKeys.all, 'list'] as const,
  list: (filters: ReportFilters) => [...reportKeys.lists(), { filters }] as const,
  details: () => [...reportKeys.all, 'detail'] as const,
  detail: (id: string) => [...reportKeys.details(), id] as const,
  pdf: (id: string) => [...reportKeys.all, 'pdf', id] as const,
  qrCode: (id: string) => [...reportKeys.all, 'qrCode', id] as const,
};

// Queries
export const useReports = (filters?: ReportFilters) => {
  return useQuery({
    queryKey: reportKeys.list(filters || {}),
    queryFn: () => {
      const searchParams = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined) {
            searchParams.append(key, value);
          }
        });
      }
      return apiClient.get<Report[]>(`/reports?${searchParams}`);
    },
  });
};

export const useReport = (id: string) => {
  return useQuery({
    queryKey: reportKeys.detail(id),
    queryFn: () => apiClient.get<Report>(`/reports/${id}`),
    enabled: !!id,
  });
};

export const useReportPdf = (id: string) => {
  return useQuery({
    queryKey: reportKeys.pdf(id),
    queryFn: () => apiClient.get<Blob>(`/reports/${id}/pdf`),
    enabled: !!id,
  });
};

export const useReportQrCode = (id: string) => {
  return useQuery({
    queryKey: reportKeys.qrCode(id),
    queryFn: () => apiClient.get<{ qrCodeUrl: string }>(`/reports/${id}/qr-code`),
    enabled: !!id,
  });
};

// Mutations
export const useGenerateReport = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (applicationId: string) =>
      apiClient.post<Report>('/reports/generate', { applicationId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reportKeys.lists() });
    },
  });
};

export const useDownloadReportPdf = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/reports/${id}/download`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to download PDF');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    },
  });
};

export const useUpdateReportStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Report['status'] }) =>
      apiClient.put<Report>(`/reports/${id}/status`, { status }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: reportKeys.lists() });
      queryClient.invalidateQueries({ queryKey: reportKeys.detail(id) });
    },
  });
};