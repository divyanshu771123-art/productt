'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from './ui/button';
import { ShoppingCart, User, Store, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <nav className="border-b bg-white">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold">
              <Store className="h-6 w-6" />
              MultiMart
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link href="/marts" className="text-sm font-medium hover:text-slate-600">
                Marts
              </Link>
              <Link href="/products" className="text-sm font-medium hover:text-slate-600">
                Products
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                {user?.role === 'admin' && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm">
                      Admin Panel
                    </Button>
                  </Link>
                )}
                {user?.role === 'seller' && (
                  <Link href="/seller">
                    <Button variant="ghost" size="sm">
                      Seller Dashboard
                    </Button>
                  </Link>
                )}
                {user?.role === 'buyer' && (
                  <>
                    <Link href="/cart">
                      <Button variant="ghost" size="icon">
                        <ShoppingCart className="h-5 w-5" />
                      </Button>
                    </Link>
                    <Link href="/orders">
                      <Button variant="ghost" size="sm">
                        My Orders
                      </Button>
                    </Link>
                  </>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{user?.full_name}</span>
                  <Button variant="ghost" size="icon" onClick={logout}>
                    <LogOut className="h-5 w-5" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Register</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
