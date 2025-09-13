import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  sellingPrice: string;
  commissionRate: string;
  imageUrl?: string;
  rating?: string;
  reviewCount?: number;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const commissionPercentage = (parseFloat(product.commissionRate) * 100).toFixed(0);
  const commissionEarning = (parseFloat(product.sellingPrice) * parseFloat(product.commissionRate)).toFixed(2);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Health & Wellness":
        return "bg-primary/20 text-primary";
      case "Beauty & Care":
        return "bg-secondary/20 text-secondary";
      case "Equipment":
        return "bg-accent/60 text-accent-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow" data-testid={`product-card-${product.id}`}>
      <div className="aspect-video w-full overflow-hidden">
        <img 
          src={product.imageUrl || "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform hover:scale-105"
          data-testid={`img-product-${product.id}`}
        />
      </div>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-2">
          <Badge className={getCategoryColor(product.category)} data-testid={`badge-category-${product.id}`}>
            {product.category}
          </Badge>
          <Badge variant="secondary" className="text-green-600 font-bold" data-testid={`badge-commission-${product.id}`}>
            {commissionPercentage}% Commission
          </Badge>
        </div>
        
        <h3 className="font-bold text-lg mb-2" data-testid={`text-name-${product.id}`}>
          {product.name}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-4" data-testid={`text-description-${product.id}`}>
          {product.description}
        </p>
        
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-lg font-bold" data-testid={`text-price-${product.id}`}>
              ${product.sellingPrice}
            </span>
            <span className="text-sm text-muted-foreground ml-2" data-testid={`text-earning-${product.id}`}>
              Your Earning: ${commissionEarning}
            </span>
          </div>
          {product.rating && product.reviewCount && (
            <div className="flex items-center">
              <Star className="h-4 w-4 text-yellow-400 fill-current" />
              <span className="text-sm ml-1" data-testid={`text-rating-${product.id}`}>
                {product.rating} ({product.reviewCount})
              </span>
            </div>
          )}
        </div>
        
        <Button 
          className="w-full" 
          data-testid={`button-affiliate-link-${product.id}`}
        >
          Get Affiliate Link
        </Button>
      </CardContent>
    </Card>
  );
}
