import { create } from 'zustand';
import api from '@/lib/axios';

interface Feed {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  author: { name: string };
}

interface FeedState {
  feeds: Feed[];
  isLoading: boolean;
  error: string | null;
  fetchFeeds: () => Promise<void>;
  addFeed: (feed: Feed) => void;
}

export const useFeedStore = create<FeedState>((set, get) => ({
  feeds: [],
  isLoading: false,
  error: null,

  fetchFeeds: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/feed');
      set({ feeds: response.data.data.feeds, error: null });
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  addFeed: (feed) => {
    const feeds = get().feeds;
    if (!feeds.some(f => f.id === feed.id)) {
      set({ feeds: [feed, ...feeds] });
    }
  }
}));
