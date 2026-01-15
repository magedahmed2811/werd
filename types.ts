
export interface Comment {
  id: string;
  user: string;
  text: string;
  timestamp?: string;
}

export interface FilterRules {
  matchPrediction: string;
  mentionsCount: number;
  mustLike: boolean;
  keywords: []
}

export interface AnalysisResult {
  userId: string;
  userName: string;
  commentText: string;
  isWinner: boolean;
  reason: string;
  predictionExtracted?: string;
  mentionsDetected: number;
  confidenceScore?: number; // 0 to 100 representing how confident the AI is in the match
  commentUrl?: string; // Link to the specific comment if found
}

export interface StatsData {
  name: string;
  value: number;
}
