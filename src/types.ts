export type ServiceGroup =
  | 'حلول بيئات العمل'
  | 'الأجهزة وأنظمة الطباعة والعرض'
  | 'الأنظمة الأمنية والحضور'
  | 'الشبكات والبنية التحتية'
  | 'الحلول السحابية';

export type InquiryStatus = 'جديد' | 'قيد المراجعة' | 'تم التواصل' | 'مكتمل';

export interface CompanyValueItem {
  title: string;
  englishTitle: string;
  description: string;
}

export interface SiteSettings {
  brandName: string;
  englishBrandName: string;
  tagline: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  aboutTitle: string;
  aboutDescription: string;
  vision: string;
  mission: string;
  values: CompanyValueItem[];
  contactEmail: string;
  supportPhone: string;
  managementPhone: string;
  socialHandle: string;
  contactAddress: string;
  workingHours: string;
  profilePdfUrl: string;
  stats: {
    specialisedServices: number;
    sectorsServed: number;
    deliveryStages: number;
  };
}

export interface ServiceItem {
  id: string;
  order: string;
  title: string;
  englishTitle: string;
  group: ServiceGroup;
  summary: string;
  visible: boolean;
}

export interface SectorItem {
  id: string;
  order: string;
  title: string;
  englishTitle: string;
  description: string;
}

export interface MethodologyStage {
  order: string;
  title: string;
  englishTitle: string;
  description: string;
}

export interface WhyWahjItem {
  order: string;
  title: string;
  subtitle: string;
}

export interface InquiryItem {
  id: string;
  code: string;
  clientName: string;
  phone: string;
  email: string;
  company: string;
  serviceType: string;
  details: string;
  status: InquiryStatus;
  notes: string;
  createdAt: string;
}

export interface WahjDatabase {
  schemaVersion: number;
  settings: SiteSettings;
  services: ServiceItem[];
  sectors: SectorItem[];
  methodology: MethodologyStage[];
  whyWahj: WhyWahjItem[];
  inquiries: InquiryItem[];
  analytics: {
    totalViews: number;
  };
}

export interface PublicSiteData {
  settings: SiteSettings;
  services: ServiceItem[];
  sectors: SectorItem[];
  methodology: MethodologyStage[];
  whyWahj: WhyWahjItem[];
}
