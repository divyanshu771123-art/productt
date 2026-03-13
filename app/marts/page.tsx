'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { Card, CardContent } from '@/components/ui/card';
import { Store } from 'lucide-react';
import Link from 'next/link';

export default function MartsPage() {
  const [marts, setMarts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMarts();
  }, []);

  const fetchMarts = async () => {
    try {
      const response = await fetch('/api/marts');

      if (response.ok) {
        const data = await response.json();
        setMarts(data.marts || []);
      }
    } catch (error) {
      console.error('Error fetching marts:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">All Marts</h1>

        {loading ? (
          <p>Loading...</p>
        ) : marts.length === 0 ? (
          <p className="text-slate-600">No marts available</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {marts.map((mart) => (
              <Link href={`/marts/${mart.id}`} key={mart.id}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardContent className="p-6 text-center">
                    <div className="w-20 h-20 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                      {mart.logo_url ? (
                        <img
                          src={mart.logo_url}
                          alt={mart.name}
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        <Store className="h-10 w-10 text-slate-700" />
                      )}
                    </div>
                    <h3 className="font-bold text-lg mb-2">{mart.name}</h3>
                    <p className="text-sm text-slate-600 line-clamp-3">
                      {mart.description}
                    </p>
                    {mart.address && (
                      <p className="text-xs text-slate-500 mt-2">{mart.address}</p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
