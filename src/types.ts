/**
 * Types and Data for "BÉ VUI HỌC CHỮ o - ô - ơ"
 */

export type Letter = 'o' | 'ô' | 'ơ';

export interface DragItem {
  id: string;
  name: string;
  emoji: string;
  correctLetter: Letter;
  voiceText: string;
  color: string;
}

export interface HouseInfo {
  letter: Letter;
  title: string;
  colorClass: string;
  bgGrad: string;
  borderColor: string;
  desc: string;
}

// 9 visual items for Game 1
export const GAME_ITEMS: DragItem[] = [
  // Letter o
  { id: 'grapes', name: 'quả nho', emoji: '🍇', correctLetter: 'o', voiceText: 'quả nho', color: 'bg-amber-100 border-amber-300' },
  { id: 'cow', name: 'con bò', emoji: '🐄', correctLetter: 'o', voiceText: 'con bò', color: 'bg-stone-100 border-stone-300' },
  { id: 'seashell', name: 'con sò', emoji: '🐚', correctLetter: 'o', voiceText: 'con sò', color: 'bg-emerald-100 border-emerald-300' },
  
  // Letter ô
  { id: 'car', name: 'ô tô', emoji: '🚗', correctLetter: 'ô', voiceText: 'ô tô', color: 'bg-rose-100 border-rose-300' },
  { id: 'umbrella', name: 'cái ô', emoji: '☂️', correctLetter: 'ô', voiceText: 'cái ô', color: 'bg-sky-100 border-sky-300' },
  { id: 'house', name: 'ngôi nhà', emoji: '🏠', correctLetter: 'ô', voiceText: 'ngôi nhà', color: 'bg-indigo-100 border-indigo-300' },
  
  // Letter ơ
  { id: 'flag', name: 'lá cờ', emoji: '🚩', correctLetter: 'ơ', voiceText: 'lá cờ', color: 'bg-red-100 border-red-300' },
  { id: 'bow', name: 'cái nơ', emoji: '🎀', correctLetter: 'ơ', voiceText: 'cái nơ', color: 'bg-pink-100 border-pink-300' },
  { id: 'avocado', name: 'quả bơ', emoji: '🥑', correctLetter: 'ơ', voiceText: 'quả bơ', color: 'bg-lime-100 border-lime-300' },
];

export const HOUSES: Record<Letter, HouseInfo> = {
  o: {
    letter: 'o',
    title: 'Nhà chữ o',
    colorClass: 'text-orange-600 border-orange-400 bg-orange-50',
    bgGrad: 'from-orange-400 to-amber-500',
    borderColor: 'border-orange-500',
    desc: 'Quả nho, con bò, con sò',
  },
  ô: {
    letter: 'ô',
    title: 'Nhà chữ ô',
    colorClass: 'text-emerald-600 border-emerald-400 bg-emerald-50',
    bgGrad: 'from-emerald-400 to-teal-500',
    borderColor: 'border-emerald-500',
    desc: 'Ô tô, cái ô, ngôi nhà',
  },
  ơ: {
    letter: 'ơ',
    title: 'Nhà chữ ơ',
    colorClass: 'text-sky-600 border-sky-400 bg-sky-50',
    bgGrad: 'from-sky-400 to-blue-500',
    borderColor: 'border-blue-500',
    desc: 'Lá cờ, cái nơ, quả bơ',
  },
};
