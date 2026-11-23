export function getImageUrl(
  imagePath?: string | null,
  width: number = 400,
  height: number = 300,
  fallback: string = 'photo-1558618666-fcd25c85cd64'
): string {
  if (!imagePath || !imagePath.trim()) {
    return `https://images.unsplash.com/${fallback}?w=${width}&h=${height}&fit=crop&auto=format`;
  }

  const clean = imagePath.trim();
  if (clean.startsWith('http://') || clean.startsWith('https://') || clean.startsWith('data:') || clean.startsWith('/')) {
    return clean;
  }

  return `https://images.unsplash.com/${clean}?w=${width}&h=${height}&fit=crop&auto=format`;
}
