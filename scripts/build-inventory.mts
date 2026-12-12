// Generates docs/design/SCREEN_INVENTORY.md from src/data/screens.ts.
// Run: npm run docs:inventory
import { writeFileSync } from "node:fs";
import { screens } from "../src/data/screens.ts";

const sections = [...new Set(screens.map((s) => s.section))];
let md = `# Screen inventory\n\nGenerated from \`src/data/screens.ts\`. Do not edit by hand; run \`npm run docs:inventory\`.\n\n`;
md += `**${screens.length} screens** in ${sections.length} areas. Every screen is implemented in the Phase 01 build with sample data. `;
md += `Append \`?state=loading\`, \`?state=empty\`, \`?state=error\` or \`?state=locked\` to any route to see that state, or use the Preview control.\n\n`;
md += sections.map((s) => `- [${s}](#${s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")})`).join("\n") + "\n";
for (const sec of sections) {
  md += `\n## ${sec}\n`;
  for (const s of screens.filter((x) => x.section === sec)) {
    md += `\n### ${s.name}\n\n`;
    md += `| | |\n|---|---|\n`;
    md += `| Route | \`${s.route}\` |\n| Purpose | ${s.purpose} |\n| Layout | ${s.layout} |\n| Components | ${s.components} |\n| Buttons and actions | ${s.actions} |\n`;
    md += `| Empty state | ${s.states.empty} |\n| Loading state | ${s.states.loading} |\n| Error state | ${s.states.error} |\n| Success state | ${s.states.success} |\n| Locked state | ${s.states.locked} |\n`;
    md += `| Responsive | ${s.responsive} |\n| Navigates to | ${s.navigatesTo} |\n`;
  }
}
writeFileSync(new URL("../docs/design/SCREEN_INVENTORY.md", import.meta.url), md);
console.log(`Wrote ${screens.length} screens`);
