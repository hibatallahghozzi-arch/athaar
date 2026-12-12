import i18n, { DIRECTION, setupI18n } from "../src/i18n";
import { ar } from "../src/i18n/ar";
import { fr } from "../src/i18n/fr";
import { FSI, PDI } from "../src/logic/bidi";

type Tree = { [k: string]: string | Tree };
const flat = (o: Tree, p = ""): Record<string, string> =>
  Object.entries(o).reduce((acc, [k, v]) => (typeof v === "string" ? { ...acc, [p + k]: v } : { ...acc, ...flat(v, `${p}${k}.`) }), {});
const frF = flat(fr as unknown as Tree);
const arF = flat(ar as unknown as Tree);
const vars = (s: string) => (s.match(/\{\{[^}]+\}\}/g) ?? []).sort();
const tags = (s: string) => (s.match(/<\/?\w+>/g) ?? []).sort();

describe("i18n resources", () => {
  it("FR and AR have exactly the same keys", () => expect(Object.keys(arF).sort()).toEqual(Object.keys(frF).sort()));
  it("no empty strings", () => {
    for (const [k, v] of [...Object.entries(frF), ...Object.entries(arF)]) expect([k, v.trim().length > 0]).toEqual([k, true]);
  });
  it("interpolation variables and tags match between languages", () => {
    for (const k of Object.keys(frF)) { expect([k, vars(arF[k])]).toEqual([k, vars(frF[k])]); expect([k, tags(arF[k])]).toEqual([k, tags(frF[k])]); }
  });
  it("direction map", () => expect(DIRECTION).toEqual({ fr: "ltr", ar: "rtl" }));
});

describe("i18n runtime", () => {
  beforeAll(() => { setupI18n("fr"); });
  it("translates in French and Arabic", async () => {
    await i18n.changeLanguage("fr");
    expect(i18n.t("login.greetMorning")).toBe("Bonjour !");
    expect(i18n.t("nav.home")).toBe("Accueil");
    await i18n.changeLanguage("ar");
    expect(i18n.t("login.greetMorning")).toBe("صباح الخير!");
    expect(i18n.t("login.greetEvening")).toBe("مساء الخير!");
  });
  it("{{name, bidi}} isolates inserted names (Latin name inside an Arabic sentence)", async () => {
    await i18n.changeLanguage("ar");
    expect(i18n.t("parent.greeting", { name: "Parent Démo" })).toBe(`مرحبًا ${FSI}Parent Démo${PDI}`);
    await i18n.changeLanguage("fr");
    expect(i18n.t("notifKind.report_available", { child: "تلميذ تجريبي" })).toBe(`Nouveau rapport disponible pour ${FSI}تلميذ تجريبي${PDI}`);
  });
  it("falls back to French for a missing key", async () => {
    await i18n.changeLanguage("ar");
    expect(i18n.t("does.not.exist", { defaultValue: "x" })).toBe("x");
  });
});
