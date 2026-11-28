export type SwipeDirection = "left" | "right";

/** Full profile record as stored server-side. NEVER send `hasLikedCurrentUser` to the client. */
export interface Profile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  affiliation: string;
  interests: string[];
  /** Server-only flag: has this profile already liked the current user? */
  hasLikedCurrentUser: boolean;
}

/** Profile shape that is safe to send over the wire. */
export type SanitizedProfile = Omit<Profile, "hasLikedCurrentUser">;

export interface Swipe {
  targetId: string;
  direction: SwipeDirection;
  timestamp: string;
}

export interface Match {
  profileId: string;
  matchedAt: string;
}

export interface CurrentUser {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  affiliation: string;
  interests: string[];
}

export interface Db {
  currentUser: CurrentUser;
  profiles: Profile[];
  swipes: Swipe[];
  matches: Match[];
}

export function sanitizeProfile(profile: Profile): SanitizedProfile {
  const { hasLikedCurrentUser: _sensitive, ...safe } = profile;
  return safe;
}
