export interface UserProfile {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  location: string;
  interests: string[];
}

export type SwipeAction = "like" | "pass";

export interface SwipeRequestBody {
  targetUserId: string;
  action: SwipeAction;
}

export interface MatchProfile extends UserProfile {
  matchedAt: string;
}

export interface SwipeResponse {
  matched: boolean;
  match?: MatchProfile;
  error?: string;
}

export interface MatchesResponse {
  matches: MatchProfile[];
  count: number;
}
