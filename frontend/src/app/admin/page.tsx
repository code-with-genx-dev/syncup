'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useFeedStore } from '@/store/feedStore';
import { FeedList } from '@/components/feed/FeedList';
import { CreateFeedForm } from '@/components/feed/CreateFeedForm';
import { initSocket, getSocket } from '@/lib/socket';
import { LogOut } from 'lucide-react';

export default function AdminHome() {
  const router = useRouter();
  const { user, isAuthenticated, logout, initialize } = useAuthStore();
  const { fetchFeeds, addFeed } = useFeedStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      await initialize();
      setIsInitializing(false);
    };
    checkAuth();
  }, [initialize]);

  useEffect(() => {
    if (!isInitializing) {
      if (!isAuthenticated) {
        router.push('/admin/login');
      } else if (user?.role !== 'ADMIN') {
        router.push('/');
      }
    }
  }, [isInitializing, isAuthenticated, user, router]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'ADMIN') {
      fetchFeeds();
      const token = useAuthStore.getState().accessToken;
      if (token) {
        initSocket(token);
        const socket = getSocket();
        
        const handleNewFeed = (feed: any) => {
          addFeed(feed);
        };
        
        socket?.on('new_feed', handleNewFeed);

        return () => {
          socket?.off('new_feed', handleNewFeed);
        };
      }
    }
  }, [isAuthenticated, user, fetchFeeds, addFeed]);

  if (isInitializing) {
    return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">Loading...</div>;
  }

  if (!isAuthenticated || user?.role !== 'ADMIN') return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-10 text-white">
        <div>
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-gray-400">Welcome, {user?.name}</p>
        </div>
        <button
          onClick={() => {
            logout();
            router.push('/admin/login');
          }}
          className="flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
        >
          <LogOut size={16} />
          Logout
        </button>
      </header>
      <main className="max-w-3xl mx-auto py-8 px-4 grid gap-8">
        <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Create New Post</h2>
          <CreateFeedForm />
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 px-2">Recent Feeds</h2>
          <FeedList />
        </section>
      </main>
    </div>
  );
}
