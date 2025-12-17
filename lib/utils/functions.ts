export const getPageType = (): string => {
  if (typeof window === "undefined") return "unknown";
  return window.location.pathname.includes("search") ? "search" : "other";
};

export const handleToastError = (message: string) => {
  // Simplified error handling - can be replaced with your toast library
  console.error(message);
  if (typeof window !== "undefined") {
    alert(message);
  }
};

export const searchResponseReceivedCtx = (data: any) => {
  // GTM/analytics function - placeholder
  console.log("Search response received:", data);
};

export const returnSearchRequestSentCtx = (params: any) => {
  // GTM/analytics function - placeholder
  return params;
};

