import type { APIRoute } from "astro";
import { readFileSync } from "node:fs";
import { create } from "fontkit";
import sharp from "sharp";
import { directoryTitle } from "@/data/qaSkillTaskPaths";
import { getQASkills, getQASkillAvatarSrc, LIFECYCLE_PATH_STAGES } from "@/utils/qaskills";

export async function getStaticPaths() {
  const paths = [];
  for (const lang of ["zh-cn", "en"] as const) {
    const library = lang === "zh-cn" ? "软件测试技能库" : "Software Testing Library";
    paths.push({ params: { lang, slug: "library" }, props: { title: library } });
    for (const stage of LIFECYCLE_PATH_STAGES) {
      paths.push({ params: { lang, slug: "stage-" + stage.key }, props: { title: stage.title[lang] } });
    }
    for (const skill of await getQASkills(lang)) {
      const title = lang === "zh-cn" ? skill.chineseName || skill.title : directoryTitle(skill);
      paths.push({ params: { lang, slug: skill.slug }, props: { title, avatar: getQASkillAvatarSrc(skill.slug) } });
    }
  }
  return paths;
}

// 使用相同的字体轮廓，避免构建机缺中文字体。字体不下发给浏览器。
const font = create(readFileSync(new URL(import.meta.resolve("@fontsource/noto-sans-sc/files/noto-sans-sc-chinese-simplified-700-normal.woff"))));
if (!("layout" in font)) throw new Error("Expected a single Noto Sans SC font");
const face = font;

function label(text: string, y: number, size: number, color: string) {
  const run = face.layout(text);
  const scale = Math.min(size / face.unitsPerEm, 690 / run.advanceWidth);
  let x = 0;
  const paths = run.glyphs.map((glyph, i) => {
    if (!glyph.id) throw new Error(`Missing glyph in QA Skill image: ${text}`);
    const path = `<path transform="translate(${x} 0)" d="${glyph.path.toSVG()}"/>`;
    x += run.positions[i].xAdvance;
    return path;
  });
  return `<g transform="translate(74 ${y}) scale(${scale} ${-scale})" fill="${color}">${paths.join("")}</g>`;
}

// 在词间或汉字间平衡两行，较短的名称保留单行。
function heading(title: string) {
  const middle = face.layout(title).advanceWidth / 2;
  if (middle <= face.unitsPerEm * 5.5) return label(title, 348, 74, "#122f38");
  const breaks = Array.from(title.matchAll(/\s+|(?<=\p{Script=Han})(?=\p{Script=Han})/gu), m => m.index!);
  const distance = (at: number) => Math.abs(face.layout(title.slice(0, at)).advanceWidth - middle);
  const split = breaks.sort((a, b) => distance(a) - distance(b))[0];
  if (!split) return label(title, 348, 74, "#122f38");
  const lines = [title.slice(0, split), title.slice(split).trim()];
  const width = Math.max(...lines.map(line => face.layout(line).advanceWidth));
  const size = Math.min(70, 690 * face.unitsPerEm / width);
  return lines.map((line, i) => label(line, 330 + (i - 0.5) * size * 1.25, size, "#122f38")).join("");
}

export const GET: APIRoute = async ({ props, params }) => {
  const { title, avatar } = props;
  const badge = params.lang === "zh-cn" ? "QA Skills   /   软件测试" : "QA Skills   /   Software Testing";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="wash" x2="1" y2=".5"><stop stop-color="#f8fcfc"/><stop offset="1" stop-color="#d9f3ef"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#wash)"/>
    <circle cx="977" cy="315" r="185" fill="#fff" opacity=".72"/>
    <path d="M74 148h84" stroke="#15948f" stroke-width="7"/>
    ${label(badge, 108, 32, "#116d72")}${heading(title)}${label("inaodeng.com", 550, 30, "#42676b")}
    </svg>`;
  const mask = Buffer.from('<svg width="320" height="320"><circle cx="160" cy="160" r="160" fill="white"/></svg>');
  const art = await sharp("public" + (avatar || "/images/qaskills/layers.svg"), { density: 144 })
    .resize(320, 320, { fit: "contain", background: "transparent" })
    .composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const jpg = await sharp(Buffer.from(svg)).composite([{ input: art, left: 817, top: 155 }]).jpeg({ quality: 90 }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg" } });
};
