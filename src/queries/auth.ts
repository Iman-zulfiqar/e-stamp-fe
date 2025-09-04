import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../lib/api";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/authContext.tsx";

// Types
interface LoginCredentials {
  email: string;
  password: string;
}

interface SignupData {
  email: string;
  password: string;
  name: string;
}

interface verifyAcc {
  email: string;
  otp: string;
}
interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthResponse {
  user: User;
  token: string;
}

// Query Keys
export const authKeys = {
  all: ["auth"] as const,
  user: () => [...authKeys.all, "user"] as const,
};

// Queries
// hooks/auth.ts (ensure your query returns .data and is token-gated)
export const useCurrentUser = () => {
  const hasToken =
    typeof window !== "undefined" && !!localStorage.getItem("authToken");
  return useQuery({
    queryKey: authKeys.user(),
    queryFn: async () => {
      // return the payload (not Response)
      const data = await apiClient.get<{ user: User } | User>("/auth/me");
      // normalize shape
      return (data as any).user ?? (data as User);
    },
    enabled: hasToken, // ❗ only fetch when token is present

    retry: false, // avoid retry storms on 401
    refetchOnMount: false, // optional: don’t refetch on remount
    refetchOnWindowFocus: false, // optional: no focus refetches
    refetchOnReconnect: false, // optional
    staleTime: 5 * 60 * 1000,
    // optional (React Query v5)
  });
};

// Mutations
export const useLogin = () => {
  const { toast } = useToast();
  const { login } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      apiClient.post<AuthResponse>("/auth/login", { ...credentials }),
    onSuccess: (data) => {
      toast({
        title: "Login successful",
        description: "Welcome to E-Stamp Vendor Portal",
      });
      queryClient.setQueryData(authKeys.user(), data.user);
      login(data.token);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Something went wrong. Please try again. ${error.message}`,
        variant: "destructive",
      });
    },
  });
};

export const useSignup = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  return useMutation({
    mutationFn: (data: SignupData) =>
      apiClient.post<AuthResponse>("/auth/signup", data),
    onSuccess: (d: any) => {
      console.log(">>> i am success", d);

      toast({
        title: "Verification Required",
        description: "Please check your email for the verification code",
      });
      // Navigate to OTP verification page for signup
      navigate(`/verify-otp?email=${encodeURIComponent(d.email)}&type=signup`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });
};

export const useVerifyAcc = () => {
  const { login } = useAuth();

  const { toast } = useToast();
  return useMutation({
    mutationFn: (data: verifyAcc) =>
      apiClient.post<AuthResponse>("/auth/verify-otp", data),
    onSuccess: (d: any) => {
      toast({
        title: "OTP Verified",
        description: "Your verification was successful",
      });

      // if ('type' === "reset") {
      //   navigate(`/reset-password?email=${d.email}&token=verified`);
      // } else {

      toast({
        title: "Account Created",
        description: "Welcome! Your account has been successfully created.",
      });
      login(d.token);

      // }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiClient.post("/auth/logout", {}),
    onSuccess: () => {
      localStorage.removeItem("authToken");
      queryClient.clear();
    },
  });
};

export const useForgotPassword = () => {
  const navigate = useNavigate();

  const { toast } = useToast();
  return useMutation({
    mutationFn: (email: string) =>
      apiClient.post("/auth/forgot-password", { email }),
    onSuccess: (data: any) => {
      toast({
        title: "OTP Sent",
        description: "Check your email for the verification code",
      });

      // Navigate to OTP verification page
      navigate(
        `/verify-otp?email=${encodeURIComponent(data.email)}&type=reset`
      );
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });
};

export const useVerifyResetOTP = () => {
  const navigate = useNavigate();

  const { toast } = useToast();
  return useMutation({
    mutationFn: (payload: { email: string; otp: string }) =>
      apiClient.post("/auth/verify-reset-otp", payload),
    onSuccess: (data: any) => {
      toast({
        title: "OTP verified",
        description: "you have verify otp and now you can set new password ",
      });
      navigate(
        `/reset-password?email=${encodeURIComponent(data.email)}&token=${
          data.resetToken
        }`
      );
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });
};

export const useResetPassword = () => {
  const navigate = useNavigate();

  const { toast } = useToast();
  return useMutation({
    mutationFn: (payload: {}) =>
      apiClient.post("/auth/reset-password", payload),
    onSuccess: (data: any) => {
      toast({
        title: "resetpassword successfully",
        description:
          "you have successfully reset you are password , now you can login with your new password",
      });

      // Navigate to OTP verification page
      navigate(`/login`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });
};
