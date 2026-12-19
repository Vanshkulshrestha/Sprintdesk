export const stringToColor = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Base colors to ensure they are visible and nice looking
  const h = Math.abs(hash) % 360;
  const s = 65 + (Math.abs(hash) % 20); // 65-85%
  const l = 45 + (Math.abs(hash) % 15); // 45-60%
  
  return `hsl(${h}, ${s}%, ${l}%)`;
};

export const getInitials = (name: string): string => {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};
