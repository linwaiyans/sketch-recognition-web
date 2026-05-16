// Synced with C:\Users\WilliamLize\sketch-recognition\categories.py
// Order MUST match the Python list — model output index → label.

export const CATEGORIES = [
  "apple", "bicycle", "bird", "book", "butterfly",
  "camera", "car", "cat", "chair", "cloud",
  "cup", "dog", "fish", "flower", "guitar",
  "hand", "hat", "house", "key", "laptop",
  "mushroom", "pizza", "rabbit", "star", "sun",
  "sword", "tree", "umbrella", "wristwatch", "wheel",
] as const;

export type Category = (typeof CATEGORIES)[number];
