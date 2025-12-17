export const getRedirectURL = (data: any, searchTerm: string): { redirectURL: string } => {
  // Simplified redirect logic - adjust based on your routing
  const query = encodeURIComponent(searchTerm);
  return {
    redirectURL: `/search?q=${query}`,
  };
};

