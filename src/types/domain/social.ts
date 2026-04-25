export type Platform = 'tiktok' | 'instagram' | 'snapchat';

export type SyncStatus = 'running' | 'success' | 'failed';

export interface PlatformKpi {
  platform: Platform;
  followers: number | null;
  capturedAt: string | null;
  delta7d: number | null;
  delta30d: number | null;
}

export interface SocialSnapshot {
  id: string;
  platform: Platform;
  brandId: string;
  capturedAt: string;
  followers: number | null;
  totalLikes: number | null;
  totalVideos: number | null;
  createdAt: string;
}

export interface SocialPost {
  id: string;
  platform: Platform;
  brandId: string;
  externalId: string;
  url: string | null;
  caption: string | null;
  postedAt: string | null;
  durationSeconds: number | null;
  plays: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  hashtags: string[];
  thumbnailUrl: string | null;
  lastSyncedAt: string;
  createdAt: string;
}

export interface SyncStatusSummary {
  lastSync: string | null;
  status: SyncStatus | null;
  platform: Platform | null;
  error: string | null;
  lastByPlatform: Array<{
    platform: Platform;
    status: SyncStatus;
    finishedAt: string | null;
    error: string | null;
  }>;
}
