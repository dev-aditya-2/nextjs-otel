export const searchProductsAndCategories = async ({
  searchText,
  specialCoupon = "",
}: {
  searchText: string;
  specialCoupon?: string;
}): Promise<{ data?: any; error?: string }> => {
  try {
    // Simulate API call - replace with actual API endpoint
    // For demo purposes, we'll fetch products and filter them
    const response = await fetch(`/api/products`);
    
    if (!response.ok) {
      return { error: "Failed to fetch products" };
    }
    
    const apiData = await response.json();
    const products = apiData.products || [];
    
    // Filter products based on search text (simple demo filtering)
    const filteredProducts = products.filter((product: any) => 
      product.title?.toLowerCase().includes(searchText.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchText.toLowerCase())
    );
    
    // Simulate categories (in real app, this would come from API)
    const categories = searchText.length > 0 ? [
      { id: 1, name: `Category for "${searchText}"` }
    ] : [];
    
    const data = {
      products: {
        items: filteredProducts,
        total_count: filteredProducts.length,
        request_id: `req_${Date.now()}`,
      },
      categories: categories,
    };
    
    return { data };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
};

