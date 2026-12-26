// Standalone pages embed previews; hosted pages load them on demand.
export const photo = (index) => window.veloraPhotos?.[index] ?? `${index}.png`;
