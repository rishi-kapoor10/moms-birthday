export type ChapterId = 1 | 2 | 3 | 4;

export type PhotoChapterPlacement = 'chapter1' | 'chapter2' | 'chapter4' | 'all';

export interface MemoryPhoto {
  id: string;
  src: string;
  caption: string;
  date?: string;
  chapter: PhotoChapterPlacement;
  isCover?: boolean;
  source: 'uploaded' | 'public';
  order: number;
  createdAt: number;
}

export interface MiniGift {
  id: string;
  title: string;
  message: string;
}

export interface StarMessage {
  id: number;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  size: 'sm' | 'md' | 'lg';
  message: string;
  connections: number[]; // adjacent star IDs
}

export interface LetterItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
  closing?: string;
  isFinal?: boolean;
}
