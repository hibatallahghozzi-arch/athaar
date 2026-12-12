import type { ImageSourcePropType } from "react-native";
import type { StaffCategory } from "../types/parent";

/** Role avatars: head-and-shoulders crops of the approved ATHAR persona illustrations (decorative). */
export type AvatarKey =
  | "pupil_boy" | "pupil_girl" | "teacher_female" | "teacher_male" | "supervisor"
  | "supervisor_female" | "social_worker" | "pedopsychiatrist" | "orthophonist" | "psychologist" | "nurse" | "staff_female";

export const AVATARS: Record<AvatarKey, ImageSourcePropType> = {
  pupil_boy: require("../../assets/avatars/pupil_boy.webp"),
  pupil_girl: require("../../assets/avatars/pupil_girl.webp"),
  teacher_female: require("../../assets/avatars/teacher_female.webp"),
  teacher_male: require("../../assets/avatars/teacher_male.webp"),
  supervisor: require("../../assets/avatars/supervisor.webp"),
  supervisor_female: require("../../assets/avatars/supervisor_female.webp"),
  social_worker: require("../../assets/avatars/social_worker.webp"),
  pedopsychiatrist: require("../../assets/avatars/pedopsychiatrist.webp"),
  orthophonist: require("../../assets/avatars/orthophonist.webp"),
  psychologist: require("../../assets/avatars/psychologist.webp"),
  nurse: require("../../assets/avatars/nurse.webp"),
  staff_female: require("../../assets/avatars/staff_female.webp"),
};

/** Default avatar per staff category when a person has no explicit avatar (no gender is guessed). */
export const CATEGORY_AVATAR: Record<StaffCategory, AvatarKey> = {
  teacher: "teacher_female",
  supervisor: "supervisor",
  medical: "pedopsychiatrist",
  social_counselor: "social_worker",
};
