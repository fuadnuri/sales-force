/** Header menu. `path` is relative to the language root; items with `children` open a dropdown. */
export interface MenuItem {
  label: { en: string; am?: string };
  path?: string;
  children?: MenuItem[];
}

export const menu: MenuItem[] = [
  { label: { en: "Home", am: "መነሻ" }, path: "" },
  {
    label: { en: "Projects", am: "ፕሮጀክቶች" },
    children: [
      { label: { en: "Properties Standard List", am: "የንብረት ዝርዝር" }, path: "sale" },
      { label: { en: "All Projects", am: "ሁሉም ፕሮጀክቶች" }, path: "projects" },
      {
        label: { en: "Construction Update", am: "የግንባታ ሁኔታ" },
        children: [
          { label: { en: "In Progress", am: "በግንባታ ላይ" }, path: "projects?status=in-progress" },
          { label: { en: "Delivered", am: "የተላለፉ" }, path: "projects?status=delivered" },
          { label: { en: "Upcoming", am: "ቀጣይ" }, path: "projects?status=upcoming" },
        ],
      },
    ],
  },
  { label: { en: "About", am: "ስለ እኛ" }, path: "about" },
  {
    label: { en: "Events", am: "ዝግጅቶች" },
    children: [
      { label: { en: "News", am: "ዜና" }, path: "news" },
      { label: { en: "Blog", am: "ብሎግ" }, path: "blog" },
    ],
  },
  {
    label: { en: "Our Team", am: "ቡድናችን" },
    children: [
      { label: { en: "Management Team", am: "የአስተዳደር ቡድን" }, path: "management-team" },
      { label: { en: "Sales Officers", am: "የሽያጭ ኦፊሰሮች" }, path: "sales-officers" },
      { label: { en: "Sales Agents", am: "የሽያጭ ወኪሎች" }, path: "sales-agents" },
      { label: { en: "Job Portal", am: "ክፍት የሥራ ቦታ" }, path: "job-portal" },
    ],
  },
  { label: { en: "Book Now", am: "አሁን ያስይዙ" }, path: "contact" },
];
