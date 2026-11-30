'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/Header';
import { CardStack } from '@/components/CardStack';
import { MatchesView } from '@/components/MatchesView';
import { MatchModal } from '@/components/MatchModal';
import { HomePlaceholder } from '@/components/HomePlaceholder';
import { BottomNav } from '@/components/BottomNav';
import { UserProfile, MatchProfile, SwipeAction, SwipeResponse } from '@/types';

export default function CoyApp() {
  const [activeTab, setActiveTab] = useState<'home' | 'discover'>('discover');
  const [activeDiscoverView, setActiveDiscoverView] = useState<'stack' | 'matches'>('stack');
  
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [matches, setMatches] = useState<MatchProfile[]>([]);
  const [currentMatch, setCurrentMatch] = useState<MatchProfile | null>(null);

  const [isLoadingFeed, setIsLoadingFeed] = useState(true);
  const [isLoadingMatches, setIsLoadingMatches] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const fetchFeed = useCallback(async () => {
    setIsLoadingFeed(true);
    try {
      const res = await fetch('/api/feed', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setProfiles(data);
      } else {
        console.error('Failed to load feed:', res.statusText);
      }
    } catch (err) {
      console.error('Feed fetch error:', err);
    } finally {
      setIsLoadingFeed(false);
    }
  }, []);

  const fetchMatches = useCallback(async () => {
    setIsLoadingMatches(true);
    try {
      const res = await fetch('/api/matches', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setMatches(data.matches || []);
      }
    } catch (err) {
      console.error('Matches fetch error:', err);
    } finally {
      setIsLoadingMatches(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed();
    fetchMatches();
  }, [fetchFeed, fetchMatches]);

  const handleSwipe = async (targetUserId: string, action: SwipeAction) => {
    try {
      const res = await fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId, action }),
      });

      const data: SwipeResponse = await res.json();

      if (data.matched && data.match) {
        // Trigger Match Modal celebration!
        setCurrentMatch(data.match);
        // Add to matches state immediately
        setMatches((prev) => [data.match!, ...prev.filter((m) => m.id !== data.match!.id)]);
      }

      return data;
    } catch (err) {
      console.error('Swipe submission error:', err);
      return { matched: false };
    }
  };

  const handleReset = async () => {
    if (isResetting) return;
    setIsResetting(true);
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      if (res.ok) {
        await Promise.all([fetchFeed(), fetchMatches()]);
        setActiveDiscoverView('stack');
        showToast('Demo data reset! 34 profiles & 12 incoming likes restored.');
      } else {
        showToast('Failed to reset demo data.');
      }
    } catch (err) {
      console.error('Reset error:', err);
      showToast('Error resetting demo.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex justify-center selection:bg-rose-500 selection:text-white">
      {/* Mobile App Container Shell: centered max-w-md on desktop, full-bleed on mobile */}
      <div className="w-full max-w-md min-h-screen flex flex-col bg-neutral-950 shadow-2xl relative border-x border-neutral-900">
        {/* Top Header (Visible inside Discover) */}
        {activeTab === 'discover' && (
          <Header
            activeView={activeDiscoverView}
            onViewChange={setActiveDiscoverView}
            matchesCount={matches.length}
            onReset={handleReset}
            isResetting={isResetting}
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-x-hidden relative">
          {activeTab === 'home' ? (
            <HomePlaceholder onGoToDiscover={() => setActiveTab('discover')} />
          ) : activeDiscoverView === 'stack' ? (
            <CardStack
              profiles={profiles}
              onSwipe={handleSwipe}
              onViewMatches={() => setActiveDiscoverView('matches')}
              onReset={handleReset}
              isLoading={isLoadingFeed}
              isResetting={isResetting}
            />
          ) : (
            <MatchesView
              matches={matches}
              onGoToStack={() => setActiveDiscoverView('stack')}
              isLoading={isLoadingMatches}
            />
          )}
        </main>

        {/* Global Toast Notification */}
        {toastMessage && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-neutral-800/95 border border-neutral-700/80 text-white text-xs font-medium shadow-2xl shadow-black/80 flex items-center space-x-2 animate-bounce">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* "It's a Match!" Celebratory Modal */}
        <MatchModal
          match={currentMatch}
          onClose={() => setCurrentMatch(null)}
          onViewMatches={() => {
            setCurrentMatch(null);
            setActiveDiscoverView('matches');
          }}
        />

        {/* Bottom Navigation Tab Bar */}
        <BottomNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          matchesCount={matches.length}
        />
      </div>
    </div>
  );
}
