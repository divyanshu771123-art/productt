'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Store, Package, ShoppingCart } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const [applications, setApplications] = useState<any[]>([]);
  const [marts, setMarts] = useState<any[]>([]);
  const { user, token, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/');
      return;
    }
    fetchData();
  }, [isAuthenticated, user]);

  const fetchData = async () => {
    try {
      const [appsRes, martsRes] = await Promise.all([
        fetch('/api/admin/seller-applications?status=pending', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/admin/marts', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const appsData = await appsRes.json();
      const martsData = await martsRes.json();

      setApplications(appsData.applications || []);
      setMarts(martsData.marts || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleApplication = async (id: string, status: 'approved' | 'rejected', reason?: string) => {
    try {
      const response = await fetch(`/api/admin/seller-applications/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, rejection_reason: reason }),
      });

      if (response.ok) {
        alert(`Application ${status} successfully!`);
        fetchData();
      }
    } catch (error) {
      console.error('Error updating application:', error);
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Link href="/admin/users">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Users</p>
                    <p className="text-2xl font-bold">Manage</p>
                  </div>
                  <Users className="h-12 w-12 text-slate-400" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/marts">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Marts</p>
                    <p className="text-2xl font-bold">{marts.length}</p>
                  </div>
                  <Store className="h-12 w-12 text-slate-400" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/products">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Products</p>
                    <p className="text-2xl font-bold">All</p>
                  </div>
                  <Package className="h-12 w-12 text-slate-400" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/orders">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Orders</p>
                    <p className="text-2xl font-bold">View</p>
                  </div>
                  <ShoppingCart className="h-12 w-12 text-slate-400" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <Card className="mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Pending Seller Applications</CardTitle>
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
              {applications.length} Pending
            </span>
          </CardHeader>
          <CardContent>
            {applications.length === 0 ? (
              <p className="text-slate-600">No pending applications</p>
            ) : (
              <div className="space-y-4">
                {applications.map((app: any) => (
                  <div key={app.id} className="border rounded p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-lg">{app.business_name}</h3>
                        <p className="text-sm text-slate-600">{app.profiles?.full_name}</p>
                      </div>
                    </div>
                    <p className="text-sm mb-3">{app.business_description}</p>
                    <p className="text-sm text-slate-600 mb-3">
                      Address: {app.business_address}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApplication(app.id, 'approved')}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          const reason = prompt('Enter rejection reason:');
                          if (reason) {
                            handleApplication(app.id, 'rejected', reason);
                          }
                        }}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Marts</CardTitle>
            <Link href="/admin/marts/new">
              <Button>Create Mart</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {marts.length === 0 ? (
              <p className="text-slate-600">No marts yet</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {marts.map((mart) => (
                  <div key={mart.id} className="border rounded p-4">
                    <h3 className="font-semibold text-lg mb-2">{mart.name}</h3>
                    <p className="text-sm text-slate-600 mb-3">{mart.description}</p>
                    <Link href={`/admin/marts/${mart.id}`}>
                      <Button size="sm" variant="outline" className="w-full">
                        Manage
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
