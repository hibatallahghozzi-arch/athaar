import { MIN_TARGET, colors, contrastRatio } from "../src/theme/tokens";

const AA = 4.5;
describe("official palette is unchanged", () => {
  it("brand colours", () => {
    expect(colors).toMatchObject({ navy: "#19273C", cerulean: "#19A5D8", marigold: "#F1AA28", raspberry: "#DE1B54", leaf: "#68AF45" });
  });
});

describe("text contrast >= 4.5:1 for every text/background pair used", () => {
  const pairs: [string, string, string][] = [
    ["navy on canvas", colors.navy, colors.canvas],
    ["muted on canvas", colors.muted, colors.canvas],
    ["muted on white", colors.muted, colors.white],
    ["navy on cerulean (buttons)", colors.navy, colors.cerulean],
    ["navy on leaf (CTA)", colors.navy, colors.leaf],
    ["navy on marigold (demo button)", colors.navy, colors.marigold],
    ["white on navy", colors.white, colors.navy],
    ["sky on navy", colors.skyOnNavy, colors.navy],
    ["marigold on navy", colors.marigold, colors.navy],
    ["cerulean-ink on canvas", colors.ceruleanInk, colors.canvas],
    ["cerulean-ink on cerulean-tint", colors.ceruleanInk, colors.ceruleanTint],
    ["marigold-ink on canvas", colors.marigoldInk, colors.canvas],
    ["marigold-ink on marigold-tint", colors.marigoldInk, colors.marigoldTint],
    ["leaf-ink on canvas", colors.leafInk, colors.canvas],
    ["leaf-ink on leaf-tint", colors.leafInk, colors.leafTint],
    ["raspberry-ink on canvas (errors)", colors.raspberryInk, colors.canvas],
    ["raspberry-ink on white (errors)", colors.raspberryInk, colors.white],
    ["white on raspberry-ink (badge)", colors.white, colors.raspberryInk],
    ["navy on white bubble", colors.navy, colors.white],
  ];
  it.each(pairs)("%s", (_n, fg, bg) => expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA));

  it("documents the known failure: white on raw cerulean", () => expect(contrastRatio(colors.white, colors.cerulean)).toBeLessThan(AA));
  it("touch target constant is 44", () => expect(MIN_TARGET).toBe(44));
});
