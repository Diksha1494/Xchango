'use client';

import { useEffect, useRef, useState } from 'react';
import { Heart, MessageCircle, Share2, Bookmark, Music, MoreVertical } from 'lucide-react';
import { useApp } from '../../app/providers/AppProvider';

export default function ReelFeed({ reels }) {
  const containerRef = useRef(null);
  const [items, setItems] = useState(reels);
  const { likeReel, commentOnReel, shareReel } = useApp();

  useEffect(() => {
    setItems(reels);
  }, [reels]);

  useEffect(() => {
    const options = { root: containerRef.current, threshold: 0.6 };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target.querySelector('video');
        if (entry.isIntersecting) {
          if (video) video.play().catch(() => {});
        } else if (video) {
          video.pause();
        }
      });
    }, options);

    const elements = document.querySelectorAll('.reel-container');
    elements.forEach((el) => observer.observe(el));
    return () => elements.forEach((el) => observer.unobserve(el));
  }, [items]);

  const updateCounter = async (reelId, field, increment = 1) => {
    setItems((prev) =>
      prev.map((reel) =>
        reel.id === reelId
          ? { ...reel, [field]: Math.max(0, Number(reel[field] || 0) + increment) }
          : reel
      )
    );

    if (field === 'likes_count') await likeReel(reelId);
    if (field === 'comments_count') await commentOnReel(reelId);
    if (field === 'shares_count') await shareReel(reelId);
  };

  if (!items.length) {
    return (
      <div className="flex h-full w-full max-w-[450px] items-center justify-center bg-black px-6 text-center">
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold text-white">No reels yet</h2>
          <p className="text-sm text-gray-400">Create the first Studygram reel and it will appear here instantly.</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative mx-auto h-full w-full max-w-[450px] snap-y snap-mandatory overflow-y-scroll bg-black scrollbar-hide">
      {items.map((reel, index) => (
        <div key={reel.id} data-index={index} className="reel-container relative flex h-[calc(100vh-80px)] w-full snap-start items-center justify-center overflow-hidden bg-gray-900 md:h-screen">
          {reel.video_url ? (
            <video
              src={reel.video_url}
              loop
              playsInline
              className="h-full w-full cursor-pointer object-cover"
              onClick={(e) => {
                if (e.target.paused) e.target.play();
                else e.target.pause();
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-black px-8">
              <p className="max-w-sm text-center text-lg font-medium text-white">{reel.caption || reel.prompt || reel.title}</p>
            </div>
          )}

          <div className="pointer-events-none absolute top-0 z-10 flex w-full items-start justify-between bg-gradient-to-b from-black/60 to-transparent px-4 pb-12 pt-16 md:pt-6">
            <h1 className="text-xl font-bold tracking-tight text-white drop-shadow-md">Studygram</h1>
          </div>

          <div className="absolute bottom-24 right-4 z-10 flex flex-col items-center gap-6">
            <div className="flex flex-col items-center">
              <button onClick={() => updateCounter(reel.id, 'likes_count', 1)} className="rounded-full bg-gray-800/40 p-3 text-white backdrop-blur-md transition-transform active:scale-90">
                <Heart className="h-7 w-7" />
              </button>
              <span className="mt-1 text-xs font-semibold text-white drop-shadow-md">{reel.likes_count || 0}</span>
            </div>

            <div className="flex flex-col items-center">
              <button onClick={() => updateCounter(reel.id, 'comments_count', 1)} className="rounded-full bg-gray-800/40 p-3 text-white backdrop-blur-md transition-transform active:scale-90">
                <MessageCircle className="h-7 w-7" />
              </button>
              <span className="mt-1 text-xs font-semibold text-white drop-shadow-md">{reel.comments_count || 0}</span>
            </div>

            <div className="flex flex-col items-center">
              <button onClick={() => updateCounter(reel.id, 'shares_count', 1)} className="rounded-full bg-gray-800/40 p-3 text-white backdrop-blur-md transition-transform active:scale-90">
                <Bookmark className="h-7 w-7" />
              </button>
              <span className="mt-1 text-xs font-semibold text-white drop-shadow-md">{reel.shares_count || 0}</span>
            </div>

            <div className="flex flex-col items-center">
              <button onClick={() => updateCounter(reel.id, 'shares_count', 1)} className="rounded-full bg-gray-800/40 p-3 text-white backdrop-blur-md transition-transform active:scale-90">
                <Share2 className="h-7 w-7" />
              </button>
              <span className="mt-1 text-xs font-semibold text-white drop-shadow-md">Share</span>
            </div>

            <div className="flex flex-col items-center">
              <button className="rounded-full bg-gray-800/40 p-2 text-white backdrop-blur-md transition-transform active:scale-90">
                <MoreVertical className="h-6 w-6" />
              </button>
            </div>

            <div className="mt-2 flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-gray-600 bg-gray-800 animate-[spin_4s_linear_infinite]">
              <img src={reel.author?.avatar_url || `https://i.pravatar.cc/150?u=${reel.author?.id || reel.user_id}`} alt="Audio Track" className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-0 z-10 flex w-full flex-col justify-end bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pb-6 pt-16">
            <div className="pointer-events-auto mb-3 flex items-center gap-3">
              <div className="h-10 w-10 overflow-hidden rounded-full border border-white/40 bg-gray-800">
                <img src={reel.author?.avatar_url || `https://i.pravatar.cc/150?u=${reel.author?.id || reel.user_id}`} alt={reel.author?.name || 'User'} className="h-full w-full object-cover" />
              </div>
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold tracking-wide text-white">
                  @{reel.author?.username || reel.author?.name || 'creator'}
                  <button className="rounded-full border border-white/80 px-2 py-0.5 text-[10px] font-semibold text-white transition-colors hover:bg-white hover:text-black">Follow</button>
                </h3>
              </div>
            </div>

            <p className="pointer-events-auto mb-3 pr-20 text-sm font-medium text-white drop-shadow-md">{reel.caption || reel.prompt}</p>

            <div className="pointer-events-auto flex items-center gap-2 overflow-hidden pr-20 text-xs font-semibold text-white">
              <Music className="h-4 w-4 shrink-0" />
              <div className="relative flex-1 overflow-hidden whitespace-nowrap">
                <div className="inline-block px-4 animate-[marquee_5s_linear_infinite]">Original Audio - @{reel.author?.username || reel.author?.name || 'creator'} • Trending •</div>
              </div>
            </div>
          </div>
        </div>
      ))}

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </div>
  );
}
