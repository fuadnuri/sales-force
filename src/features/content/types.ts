export interface CompanyProfile {
  name: string;
  title: string;
  biography: string;
  foundedInEC: string;
  completedProjects: number;
  deliveredUnits: number;
  phone: string;
  whatsapp: string;
  email: string | null;
  officeAddress: string;
  website: string;
}

export interface PageContent {
  title: string;
  body: string;
}
