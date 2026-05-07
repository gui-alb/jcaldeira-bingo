export const generateCardLayout = (phraseIds: string[]): string[] => {
  const shuffled = [...phraseIds].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 9);
};
