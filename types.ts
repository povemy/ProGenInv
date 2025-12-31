
export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceData {
  sender: {
    name: string;
    company: string;
    address: string;
    phone: string;
    email: string;
    website: string;
  };
  recipient: {
    company: string;
    attn: string;
    address: string;
    phone: string;
  };
  payment: {
    payToName: string;
    account: string;
    bank: string;
    termsPrefix: string; // "by or before"
  };
  meta: {
    title: string;
    number: string;
    date: string; // ISO Date string (YYYY-MM-DD)
    footerNote: string;
  };
  items: InvoiceItem[];
  financials: {
    discountLabel: string;
    discountAmount: number;
    taxRate: number;
    shipping: number;
  };
}

export interface InvoiceStyle {
  themeName: string;
  fontFamily: string;
  headerTitleSize: string; // text-2xl, 3xl, etc.
  primaryColor: string; // Main text, borders, accents
  secondaryColor: string; // Solid blocks (Pay To, Balance Due)
  accentColor: string; // Light backgrounds (Table headers)
  logoUrl: string;
  logoSize: number;
  borderRadius: string; // rounded-none, rounded-md, etc.
  itemLineStyle: string; // border-b, border-dashed, etc.
  margins: string; // tight, comfortable, spacious
  contentScale?: number; // Scaling factor (0.1 to 1.0)
}

export interface ThemePreset {
  name: string;
  style: Partial<InvoiceStyle>;
}

export interface SavedInvoice {
  id: string;
  name: string;
  lastModified: number;
  data: InvoiceData;
  style: InvoiceStyle;
}

export interface Vendor {
  id: string;
  company: string;
  attn: string;
  address: string;
  phone: string;
  email: string;
}
