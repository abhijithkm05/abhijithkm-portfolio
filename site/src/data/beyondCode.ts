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
    title: "4K sequence",
    medium: "4K edit",
    mediaUrl: "",
    mediaType: "placeholder",
  },
  {
    id: "CREATIVE_SLOT_02",
    index: "02",
    title: "Color study",
    medium: "Color study",
    mediaUrl: "",
    mediaType: "placeholder",
  },
  {
    id: "CREATIVE_SLOT_03",
    index: "03",
    title: "3D motion study",
    medium: "3D motion",
    mediaUrl: "",
    mediaType: "placeholder",
  },
  {
    id: "CREATIVE_SLOT_04",
    index: "04",
    title: "Lighting frame",
    medium: "Visual frame",
    mediaUrl: "",
    mediaType: "placeholder",
  },
];