import { existsSync } from "fs";
import { join } from "path";
import { CATEGORY_AVATAR } from "../src/theme/avatars";

const KEYS = ["pupil_boy", "pupil_girl", "teacher_female", "teacher_male", "supervisor", "supervisor_female", "social_worker", "pedopsychiatrist", "orthophonist", "psychologist", "nurse", "staff_female"];
describe("avatars", () => {
  it.each(KEYS)("asset exists for %s", (k) => expect(existsSync(join(__dirname, "..", "assets", "avatars", `${k}.webp`))).toBe(true));
  it("every staff category has a default avatar", () => {
    for (const k of ["teacher", "supervisor", "medical", "social_counselor"] as const) expect(KEYS).toContain(CATEGORY_AVATAR[k]);
  });
});
