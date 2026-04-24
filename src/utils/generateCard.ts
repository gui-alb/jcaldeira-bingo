export const generateCardLayout = (phraseIds: string[]): string[] => {
  const shuffled = [...phraseIds].sort(() => Math.random() - 0.5);
  
  // For 3x3, we need 8 phrases + 1 center FREE space
  const selected = shuffled.slice(0, 8);
  
  const layout = [
    ...selected.slice(0, 4),
    'FREE',
    ...selected.slice(4)
  ];
  
  return layout;
};
