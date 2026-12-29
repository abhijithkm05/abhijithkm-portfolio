export interface BeyondCodeSlot {
  id: string;
  index: string;
  title: string;
  medium: "4K edit" | "Color study" | "3D motion" | "Visual frame";
  // Drop your chosen personal file into site/public/media/beyond-code/ and set path below.
  // Keep zero dates and zero client or agency labels.
  mediaUrl: string;
  mediaType: "placeholder" | "video" | "image";
  posterUrl?: string;
}

export const BEYOND_CODE_SLOTS: BeyondCodeSlot[] = [
  {
    id: "CREATIVE_SLOT_01",
    index: "01",
    title: "ShadowList product reel",
    medium: "4K edit",
    mediaUrl: "/media/beyond-code/shadowlist-evergreen.mp4",
    mediaType: "video",
    posterUrl: "/media/beyond-code/shadowlist-evergreen-poster.jpg",
  },
];
