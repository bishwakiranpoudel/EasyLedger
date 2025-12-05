import { QueryClient, QueryFunction } from "@tanstack/react-query";

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  if (!res.ok) {
    // Handle error response
    let errorMessage = res.statusText || `HTTP ${res.status}`;
    
    try {
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const json = await res.json();
        errorMessage = json.error || json.message || JSON.stringify(json);
      } else {
        const text = await res.text();
        if (text && text.trim().length > 0 && text.length < 500) {
          errorMessage = text;
        }
      }
    } catch {
      // If parsing fails, use status text
    }
    
    const error = new Error(errorMessage) as Error & { status?: number };
    error.status = res.status;
    throw error;
  }
  
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    if (!res.ok) {
      // Handle error response
      let errorMessage = res.statusText || `HTTP ${res.status}`;
      
      try {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const json = await res.json();
          errorMessage = json.error || json.message || JSON.stringify(json);
        } else {
          const text = await res.text();
          if (text && text.trim().length > 0 && text.length < 500) {
            errorMessage = text;
          }
        }
      } catch {
        // If parsing fails, use status text
      }
      
      const error = new Error(errorMessage) as Error & { status?: number };
      error.status = res.status;
      throw error;
    }
    
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 0, // Changed from Infinity to allow refetching
      retry: false,
      gcTime: 0, // Previously cacheTime - don't cache auth queries
    },
    mutations: {
      retry: false,
    },
  },
});
