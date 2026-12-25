export type ProjectStatus = "in-progress" | "delivered" | "upcoming";

export const projectStatuses: ProjectStatus[] = ["in-progress", "delivered", "upcoming"];

/** The project portfolio. Projects without a status appear only in the full list. */
export const projects: { name: string; area: string; status?: ProjectStatus }[] = [
  { name: "Sarbet City Plus", area: "Sarbet" },
  { name: "Bulgaria", area: "Sarbet" },
  { name: "Ayat 49", area: "Ayat" },
  { name: "Gelan Shopping Center", area: "Gelan", status: "in-progress" },
  { name: "Aware", area: "Aware", status: "in-progress" },
  { name: "Lycee - Burat", area: "Piyassa", status: "in-progress" },
  { name: "Sarbet Blue Point", area: "Sarbet" },
  { name: "Lycee - NewRoad", area: "Piyassa", status: "in-progress" },
  { name: "Lycee - Seken", area: "Piyassa", status: "in-progress" },
  { name: "Ayat Feres Bet", area: "Ayat", status: "in-progress" },
  { name: "Ayat To Center", area: "Ayat", status: "in-progress" },
  { name: "Achante", area: "Ayat", status: "in-progress" },
  { name: "Sarbet-Seken", area: "Sarbet", status: "in-progress" },
  { name: "Adwa - Ewket", area: "Piyassa", status: "in-progress" },
  { name: "Adwa - Empire", area: "Piyassa", status: "in-progress" },
  { name: "Arada Site", area: "Piyassa", status: "in-progress" },
  { name: "Sumale Tera", area: "Piyassa", status: "in-progress" },
  { name: "Haile Garment", area: "Garment", status: "in-progress" },
  { name: "Sarbet Au 1", area: "Sarbet", status: "in-progress" },
  { name: "2MA", area: "Lebu", status: "delivered" },
  { name: "SAHIL", area: "Lebu", status: "delivered" },
  { name: "Mohammed S.", area: "Lebu", status: "delivered" },
  { name: "AGT Trading", area: "Atena Tera", status: "delivered" },
  { name: "Maw", area: "Ayat", status: "delivered" },
];
