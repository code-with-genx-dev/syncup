'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useFeedStore } from '@/store/feedStore';
import { FeedList } from '@/components/feed/FeedList';
import { initSocket, getSocket } from '@/lib/socket';
import { LogOut } from 'lucide-react';

export default function UserHome() {
  const router = useRouter();
  const { user, isAuthenticated, logout, initialize } = useAuthStore();
  const { fetchFeeds, addFeed, isLoading } = useFeedStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      await initialize();
      setIsInitializing(false);
    };
    checkAuth();
  }, [initialize]);

  useEffect(() => {
    if (!isInitializing && !isAuthenticated) {
      router.push('/login');
    }
  }, [isInitializing, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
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
  }, [isAuthenticated, fetchFeeds, addFeed]);

  if (isInitializing) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b px-6 py-4 flex justify-between items-center sticky top-0 z-10">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Coaching Feed</h1>
          <p className="text-sm text-gray-500">Welcome back, {user?.name}</p>
        </div>
        <button
          onClick={() => {
            logout();
            router.push('/login');
          }}
          className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
        >
          <LogOut size={16} />
          Logout
        </button>
      </header>
      <main className="max-w-3xl mx-auto py-8 px-4">
        <FeedList />
      </main>
    </div>
  );
}
