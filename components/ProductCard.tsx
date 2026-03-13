'use client';

import Link from 'next/link';
import { Card, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { formatPrice } from '@/lib/utils';
import { ShoppingCart } from 'lucide-react';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    images: string[];
    stock_quantity: number;
    marts?: {
      name: string;
    };
  };
  onAddToCart?: (productId: string) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const imageUrl = product.images && product.images.length > 0
    ? product.images[0]
    : '/placeholder-product.jpg';

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <Link href={`/products/${product.id}`}>
        <div className="aspect-square relative bg-slate-100">
          <img
            src={imageUrl}
            alt={product.name}
            className="object-cover w-full h-full"
          />
        </div>
      </Link>
      <CardContent className="p-4">
        <Link href={`/products/${product.id}`}>
          <h3 className="font-semibold text-lg hover:text-slate-600 line-clamp-1">
            {product.name}
          </h3>
        </Link>
        {product.marts && (
          <p className="text-sm text-slate-500 mt-1">{product.marts.name}</p>
        )}
        <p className="text-slate-600 text-sm mt-2 line-clamp-2">
          {product.description}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <div>
          <p className="text-2xl font-bold">{formatPrice(product.price)}</p>
          <p className="text-xs text-slate-500">
            {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of stock'}
          </p>
        </div>
        {onAddToCart && product.stock_quantity > 0 && (
          <Button
            size="icon"
            onClick={(e) => {
              e.preventDefault();
              onAddToCart(product.id);
            }}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
