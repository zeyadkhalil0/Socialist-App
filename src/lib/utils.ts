export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatUrl(url: string): string {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return `https://${url}`;
  }
  return url;
}

export function getPlatformColor(iconName: string): string {
  const colorMap: Record<string, string> = {
    linkedin: '#0A66C2',
    github: '#181717',
    instagram: '#E1306C',
    facebook: '#1877F2',
    tiktok: '#000000',
    youtube: '#FF0000',
    behance: '#1769FF',
    dribbble: '#EA4C89',
    twitter: '#1DA1F2',
    discord: '#5865F2',
    whatsapp: '#25D366',
    email: '#EA4335',
    portfolio: '#389efd',
    default: '#389efd',
    none: 'transparent',
  };
  const key = iconName?.toLowerCase() ?? '';
  return colorMap[key] || colorMap.default;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number) {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
}
