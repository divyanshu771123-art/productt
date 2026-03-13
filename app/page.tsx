'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Store, ShoppingBag, TrendingUp } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function HomePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [marts, setMarts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { token, isAuthenticated } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, martsRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/marts'),
      ]);

      const productsData = await productsRes.json();
      const martsData = await martsRes.json();

      setProducts(productsData.products || []);
      setMarts(martsData.marts || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId: string) => {
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ product_id: productId, quantity: 1 }),
      });

      if (response.ok) {
        alert('Added to cart successfully!');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to add to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <section className="bg-gradient-to-r from-slate-900 to-slate-700 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold mb-6">
              Welcome to MultiMart
            </h1>
            <p className="text-xl mb-8 text-slate-200">
              Discover amazing products from multiple vendors in one convenient marketplace. Shop with confidence and security.
            </p>
            <div className="flex gap-4">
              <Link href="/products">
                <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100">
                  Browse Products
                </Button>
              </Link>
              <Link href="/marts">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-slate-900">
                  Explore Marts
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <Card>
              <CardContent className="p-6 text-center">
                <Store className="h-12 w-12 mx-auto mb-4 text-slate-700" />
                <h3 className="font-bold text-xl mb-2">Multiple Vendors</h3>
                <p className="text-slate-600">
                  Shop from various trusted sellers in one place
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-slate-700" />
                <h3 className="font-bold text-xl mb-2">Secure Shopping</h3>
                <p className="text-slate-600">
                  Safe and secure payment processing
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 text-slate-700" />
                <h3 className="font-bold text-xl mb-2">Best Deals</h3>
                <p className="text-slate-600">
                  Competitive prices and great offers
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-6">Featured Marts</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {marts.slice(0, 4).map((mart) => (
                <Link href={`/marts/${mart.id}`} key={mart.id}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="p-6 text-center">
                      <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                        <Store className="h-8 w-8 text-slate-700" />
                      </div>
                      <h3 className="font-bold text-lg">{mart.name}</h3>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-2">
                        {mart.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold">Latest Products</h2>
              <Link href="/products">
                <Button variant="outline">View All</Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {loading ? (
                <p>Loading...</p>
              ) : products.length > 0 ? (
                products.slice(0, 8).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={isAuthenticated ? handleAddToCart : undefined}
                  />
                ))
              ) : (
                <p>No products available</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
