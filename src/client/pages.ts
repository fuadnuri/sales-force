/**
 * Simple list pages reached from the menu. Add entries to `items` to publish them;
 * a page with no items is kept out of search engines and the sitemap.
 */
export interface InfoItem {
  title: string;
  text: string;
}

export const infoPages: Record<string, { title: { en: string; am?: string }; items: InfoItem[] }> = {
  news: { title: { en: "News", am: "ዜና" }, items: [] },
  blog: { title: { en: "Blog", am: "ብሎግ" }, items: [] },
  "management-team": { title: { en: "Management Team", am: "የአስተዳደር ቡድን" }, items: [] },
  "sales-officers": { title: { en: "Sales Officers", am: "የሽያጭ ኦፊሰሮች" }, items: [] },
  "sales-agents": { title: { en: "Sales Agents", am: "የሽያጭ ወኪሎች" }, items: [] },
  "job-portal": { title: { en: "Job Portal", am: "ክፍት የሥራ ቦታ" }, items: [] },
};
