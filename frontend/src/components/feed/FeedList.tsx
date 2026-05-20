'use client';

import { useFeedStore } from '@/store/feedStore';
import { formatDistanceToNow } from '@/utils/date';

export function FeedList() {
  const { feeds, isLoading } = useFeedStore();

  if (isLoading && feeds.length === 0) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="animate-pulse bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        ))}
      </div>
    );
  }

  if (feeds.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl border border-gray-100 shadow-sm">
        <p className="text-gray-500">No feeds available right now.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {feeds.map(feed => (
        <div key={feed.id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-3">
            <h3 className="font-semibold text-lg text-gray-900">{feed.title}</h3>
            <span className="text-xs text-gray-400">
              {formatDistanceToNow(new Date(feed.createdAt))} ago
            </span>
          </div>
          <p className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">{feed.content}</p>
          <div className="mt-4 flex items-center text-xs text-gray-500">
            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-2 font-medium">
              {feed.author?.name?.charAt(0).toUpperCase()}
            </div>
            <span>Posted by {feed.author?.name}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
