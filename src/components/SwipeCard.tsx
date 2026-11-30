'use client';

import React, { useState } from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  PanInfo,
  AnimatePresence,
} from 'framer-motion';
import { MapPin, Info, Heart, X, Sparkles, ChevronUp, ChevronDown } from 'lucide-react';
import { UserProfile, SwipeAction } from '@/types';

interface SwipeCardProps {
  profile: UserProfile;
  isFront: boolean;
  onSwipe: (action: SwipeAction) => void;
  styleOffset?: number;
}

export const SwipeCard: React.FC<SwipeCardProps> = ({
  profile,
  isFront,
  onSwipe,
  styleOffset = 0,
}) => {
  const [imageError, setImageError] = useState(false);
  const [showFullBio, setShowFullBio] = useState(false);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-250, 250], [-18, 18]);
  const likeOpacity = useTransform(x, [20, 110], [0, 1]);
  const nopeOpacity = useTransform(x, [-20, -110], [0, 1]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const swipeThreshold = 100;
    const velocityThreshold = 500;

    if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
      onSwipe('like');
    } else if (
      info.offset.x < -swipeThreshold ||
      info.velocity.x < -velocityThreshold
    ) {
      onSwipe('pass');
    }
  };

  // Stack styling for the card behind the active card
  const backgroundCardVariants = {
    front: {
      scale: 1,
      y: 0,
      opacity: 1,
      transition: { duration: 0.25 },
    },
    back: {
      scale: 0.95 - styleOffset * 0.03,
      y: 12 + styleOffset * 6,
      opacity: 0.85 - styleOffset * 0.15,
      transition: { duration: 0.25 },
    },
  };

  const fallbackPhoto = `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80`;

  return (
    <motion.div
      variants={backgroundCardVariants}
      animate={isFront ? 'front' : 'back'}
      style={
        isFront
          ? {
              x,
              rotate,
              zIndex: 20,
            }
          : {
              zIndex: 10 - styleOffset,
            }
      }
      drag={isFront ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      onDragEnd={isFront ? handleDragEnd : undefined}
      className={`absolute inset-0 w-full h-[540px] rounded-3xl overflow-hidden shadow-2xl bg-neutral-900 border border-neutral-800 select-none ${
        isFront ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
      }`}
    >
      {/* Background Image Container */}
      <div className="relative w-full h-full bg-neutral-900 overflow-hidden">
        {/* Profile Portrait */}
        <img
          src={imageError ? fallbackPhoto : profile.photoUrl}
          alt={profile.name}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover object-center pointer-events-none"
          draggable={false}
        />

        {/* Dynamic Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-transparent pointer-events-none" />

        {/* Top Vignette for stamps contrast */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-neutral-950/40 to-transparent pointer-events-none" />

        {/* LIKE Stamp Overlay */}
        {isFront && (
          <motion.div
            style={{ opacity: likeOpacity }}
            className="absolute top-8 left-8 border-4 border-emerald-400 text-emerald-400 font-black text-2xl tracking-widest px-4 py-1.5 rounded-xl rotate-[-16deg] pointer-events-none flex items-center space-x-1.5 shadow-lg bg-emerald-950/50 backdrop-blur-sm"
          >
            <Heart className="w-6 h-6 fill-emerald-400" />
            <span>LIKE</span>
          </motion.div>
        )}

        {/* NOPE / PASS Stamp Overlay */}
        {isFront && (
          <motion.div
            style={{ opacity: nopeOpacity }}
            className="absolute top-8 right-8 border-4 border-rose-500 text-rose-500 font-black text-2xl tracking-widest px-4 py-1.5 rounded-xl rotate-[16deg] pointer-events-none flex items-center space-x-1.5 shadow-lg bg-rose-950/50 backdrop-blur-sm"
          >
            <X className="w-6 h-6 stroke-[3]" />
            <span>PASS</span>
          </motion.div>
        )}

        {/* Profile Content Details (Bottom Section) */}
        <div className="absolute inset-x-0 bottom-0 p-5 z-10 flex flex-col justify-end space-y-3">
          {/* Name, Age & Verified Indicator */}
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline space-x-2.5">
              <h2 className="text-2xl font-black text-white tracking-tight drop-shadow-md">
                {profile.name}
              </h2>
              <span className="text-xl font-light text-neutral-300">
                {profile.age}
              </span>
              <span className="inline-flex items-center text-amber-400">
                <Sparkles className="w-4 h-4 fill-amber-400" />
              </span>
            </div>

            {/* Expand / Collapse Bio Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowFullBio(!showFullBio);
              }}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white transition-all active:scale-95 border border-white/15"
              aria-label="Toggle full bio"
            >
              {showFullBio ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <Info className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Location / Campus */}
          <div className="flex items-center text-neutral-300 text-xs font-medium space-x-1.5">
            <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="truncate">{profile.location}</span>
          </div>

          {/* Bio Snippet / Full Bio */}
          <AnimatePresence initial={false}>
            <motion.div
              initial={{ height: 'auto', opacity: 1 }}
              className="text-neutral-200 text-sm leading-relaxed"
            >
              <p className={showFullBio ? 'line-clamp-none' : 'line-clamp-2'}>
                {profile.bio}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Interest Tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {profile.interests.map((interest, idx) => (
              <span
                key={idx}
                className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-neutral-100 border border-white/10 shadow-sm"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
