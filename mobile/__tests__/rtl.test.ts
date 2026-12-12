import { Platform } from "react-native";
import { setupI18n } from "../src/i18n";
import i18n from "../src/i18n";
import { ls } from "../src/theme/rtl";

describe("ls(): logical -> physical styles on web only", () => {
  const original = Platform.OS;
  beforeAll(() => { setupI18n("fr"); });
  afterEach(() => { Platform.OS = original; });

  it("is a no-op on native (React Native flips start/end itself)", async () => {
    Platform.OS = "ios";
    const s = { start: 1, borderStartWidth: 4 };
    expect(ls(s)).toBe(s);
  });
  it("maps start/end to left/right in LTR on web", async () => {
    Platform.OS = "web"; await i18n.changeLanguage("fr");
    expect(ls({ start: 1, end: 2, borderStartWidth: 4, paddingEnd: 5, borderTopStartRadius: 9 }))
      .toEqual({ left: 1, right: 2, borderLeftWidth: 4, paddingRight: 5, borderTopLeftRadius: 9 });
  });
  it("swaps sides in RTL on web", async () => {
    Platform.OS = "web"; await i18n.changeLanguage("ar");
    expect(ls({ start: 1, end: 2, borderStartColor: "red", paddingStart: 3, borderBottomEndRadius: 9 }))
      .toEqual({ right: 1, left: 2, borderRightColor: "red", paddingRight: 3, borderBottomLeftRadius: 9 });
  });
});
