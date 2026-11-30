import { describe, it, expect, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as getFeedHandler } from '@/app/api/feed/route';
import { POST as swipeHandler } from '@/app/api/swipe/route';
import { GET as getMatchesHandler } from '@/app/api/matches/route';
import { POST as resetHandler } from '@/app/api/reset/route';
import { LOGGED_IN_USER_ID, PRE_SEEDED_INCOMING_LIKER_IDS } from '@/db/seedData';
import { UserProfile } from '@/types';

function createJsonPostRequest(url: string, body: unknown): NextRequest {
  return new NextRequest(new URL(url, 'http://localhost:3000'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

describe('Coy Discover API Suite', () => {
  beforeEach(async () => {
    // Reset database state to pristine seed before each test
    const resetRes = await resetHandler();
    expect(resetRes.status).toBe(200);
  });

  describe('1. GET /api/feed & Double-Blind Privacy Invariant', () => {
    it('returns eligible profiles excluding the logged-in user', async () => {
      const res = await getFeedHandler();
      expect(res.status).toBe(200);

      const profiles = (await res.json()) as UserProfile[];
      expect(Array.isArray(profiles)).toBe(true);
      expect(profiles.length).toBeGreaterThanOrEqual(30);

      // Verify user_me is NEVER returned in the feed
      const containsUserMe = profiles.some((p) => p.id === LOGGED_IN_USER_ID);
      expect(containsUserMe).toBe(false);
    });

    it('STRICT PRIVACY: never leaks incoming likes or private flags in feed profiles', async () => {
      const res = await getFeedHandler();
      const profiles = (await res.json()) as (UserProfile & Record<string, unknown>)[];

      const allowedFields = new Set([
        'id',
        'name',
        'age',
        'photoUrl',
        'bio',
        'location',
        'interests',
      ]);

      const forbiddenPrivacyFields = [
        'hasLikedMe',
        'isMutualPotential',
        'likedYou',
        'hasLikedCurrentUser',
        'incomingLike',
        'isLiker',
        'likeStatus',
        'isMatch',
      ];

      for (const profile of profiles) {
        // Assert every single field present on the profile is in the allowed public set
        const profileKeys = Object.keys(profile);
        for (const key of profileKeys) {
          expect(allowedFields.has(key)).toBe(true);
        }

        // Explicitly assert that forbidden leak keys are undefined
        for (const forbidden of forbiddenPrivacyFields) {
          expect(profile[forbidden]).toBeUndefined();
        }
      }

      // Assert that a pre-seeded liker looks structurally identical to a non-liker
      const preSeededLikerId = PRE_SEEDED_INCOMING_LIKER_IDS[0]; // e.g. user_ananya
      const preLiker = profiles.find((p) => p.id === preSeededLikerId);
      const nonLiker = profiles.find((p) => !PRE_SEEDED_INCOMING_LIKER_IDS.includes(p.id));

      expect(preLiker).toBeDefined();
      expect(nonLiker).toBeDefined();

      expect(Object.keys(preLiker!).sort()).toEqual(Object.keys(nonLiker!).sort());
    });
  });

  describe('2. POST /api/swipe - Validation & Matching Logic', () => {
    it('rejects missing or invalid payload with 400', async () => {
      // Empty body
      const req1 = createJsonPostRequest('/api/swipe', {});
      const res1 = await swipeHandler(req1);
      expect(res1.status).toBe(400);

      // Invalid action
      const req2 = createJsonPostRequest('/api/swipe', {
        targetUserId: 'user_ananya',
        action: 'superlike',
      });
      const res2 = await swipeHandler(req2);
      expect(res2.status).toBe(400);

      // Swiping on self
      const req3 = createJsonPostRequest('/api/swipe', {
        targetUserId: LOGGED_IN_USER_ID,
        action: 'like',
      });
      const res3 = await swipeHandler(req3);
      expect(res3.status).toBe(400);

      // Swiping on non-existent user
      const req4 = createJsonPostRequest('/api/swipe', {
        targetUserId: 'user_non_existent_404',
        action: 'like',
      });
      const res4 = await swipeHandler(req4);
      expect(res4.status).toBe(404);
    });

    it('returns { matched: false } when swiping "pass" even if target has liked user_me', async () => {
      const preSeededLikerId = PRE_SEEDED_INCOMING_LIKER_IDS[0]; // has liked user_me

      const req = createJsonPostRequest('/api/swipe', {
        targetUserId: preSeededLikerId,
        action: 'pass',
      });
      const res = await swipeHandler(req);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.matched).toBe(false);
      expect(data.match).toBeUndefined();
    });

    it('returns { matched: false } when liking a user who has NOT liked user_me', async () => {
      // Find a user not in pre-seeded incoming likes (e.g. user_kabir)
      const nonLikerId = 'user_kabir';

      const req = createJsonPostRequest('/api/swipe', {
        targetUserId: nonLikerId,
        action: 'like',
      });
      const res = await swipeHandler(req);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.matched).toBe(false);
      expect(data.match).toBeUndefined();
    });

    it('creates a mutual match when liking a profile who has already liked user_me', async () => {
      const preSeededLikerId = PRE_SEEDED_INCOMING_LIKER_IDS[0]; // e.g. user_ananya

      const req = createJsonPostRequest('/api/swipe', {
        targetUserId: preSeededLikerId,
        action: 'like',
      });
      const res = await swipeHandler(req);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.matched).toBe(true);
      expect(data.match).toBeDefined();
      expect(data.match.id).toBe(preSeededLikerId);
      expect(data.match.name).toBe('Ananya');
      expect(typeof data.match.matchedAt).toBe('string');
    });
  });

  describe('3. Idempotency & Duplicate Prevention', () => {
    it('prevents duplicate swipes on the same target profile with 409 Conflict', async () => {
      const targetId = 'user_dev';

      // First swipe
      const req1 = createJsonPostRequest('/api/swipe', {
        targetUserId: targetId,
        action: 'pass',
      });
      const res1 = await swipeHandler(req1);
      expect(res1.status).toBe(200);

      // Duplicate swipe on same target
      const req2 = createJsonPostRequest('/api/swipe', {
        targetUserId: targetId,
        action: 'like',
      });
      const res2 = await swipeHandler(req2);
      expect(res2.status).toBe(409);

      const errData = await res2.json();
      expect(errData.code).toBe('DUPLICATE_SWIPE');
    });

    it('removes swiped profiles from future feed requests', async () => {
      const feedBeforeRes = await getFeedHandler();
      const feedBefore = (await feedBeforeRes.json()) as UserProfile[];
      const initialCount = feedBefore.length;

      const targetId = feedBefore[0].id;

      // Swipe on the first profile
      const swipeReq = createJsonPostRequest('/api/swipe', {
        targetUserId: targetId,
        action: 'pass',
      });
      await swipeHandler(swipeReq);

      // Verify feed no longer contains this profile
      const feedAfterRes = await getFeedHandler();
      const feedAfter = (await feedAfterRes.json()) as UserProfile[];

      expect(feedAfter.length).toBe(initialCount - 1);
      expect(feedAfter.some((p) => p.id === targetId)).toBe(false);
    });
  });

  describe('4. GET /api/matches', () => {
    it('starts empty before any mutual likes', async () => {
      const res = await getMatchesHandler();
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.matches).toEqual([]);
      expect(data.count).toBe(0);
    });

    it('lists mutual matches ordered by most recent first', async () => {
      const liker1 = PRE_SEEDED_INCOMING_LIKER_IDS[0]; // Ananya
      const liker2 = PRE_SEEDED_INCOMING_LIKER_IDS[1]; // Rhea

      // Swipe on first liker
      await swipeHandler(
        createJsonPostRequest('/api/swipe', {
          targetUserId: liker1,
          action: 'like',
        })
      );

      // Swipe on second liker
      await swipeHandler(
        createJsonPostRequest('/api/swipe', {
          targetUserId: liker2,
          action: 'like',
        })
      );

      const res = await getMatchesHandler();
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.count).toBe(2);
      expect(data.matches.length).toBe(2);

      // Most recent match should be liker2
      expect(data.matches[0].id).toBe(liker2);
      expect(data.matches[1].id).toBe(liker1);
    });
  });

  describe('5. Persistence & POST /api/reset', () => {
    it('resets all demo swipes and matches back to pristine initial state', async () => {
      // Perform a match
      await swipeHandler(
        createJsonPostRequest('/api/swipe', {
          targetUserId: PRE_SEEDED_INCOMING_LIKER_IDS[0],
          action: 'like',
        })
      );

      // Verify match exists
      const matchesBefore = await (await getMatchesHandler()).json();
      expect(matchesBefore.count).toBe(1);

      // Call reset
      const resetRes = await resetHandler();
      expect(resetRes.status).toBe(200);

      // Verify matches cleared
      const matchesAfter = await (await getMatchesHandler()).json();
      expect(matchesAfter.count).toBe(0);

      // Verify feed restored to full count
      const feedRes = await getFeedHandler();
      const feed = await feedRes.json();
      expect(feed.length).toBeGreaterThanOrEqual(30);

      // Verify pre-seeded incoming like still works to create a match after reset
      const rematchRes = await swipeHandler(
        createJsonPostRequest('/api/swipe', {
          targetUserId: PRE_SEEDED_INCOMING_LIKER_IDS[0],
          action: 'like',
        })
      );
      const rematchData = await rematchRes.json();
      expect(rematchData.matched).toBe(true);
    });
  });
});
