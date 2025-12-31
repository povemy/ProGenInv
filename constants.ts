import { InvoiceData, ThemePreset } from './types';

export const INITIAL_DATA: InvoiceData = {
  sender: {
    name: "MUHAMMAD AIMAN BIN AHMAD",
    company: "POVE PRODUCTION",
    address: "Kuala Lumpur, Malaysia",
    phone: "60122769500",
    email: "pove.my@gmail.com",
    website: "www.pove.my"
  },
  recipient: {
    company: "RS HERITAGE CATERING & WEDDING",
    attn: "(Remy)",
    address: "Lot 11571 Bukit Dugang, Sg Merab, Desa Putra, 43000 Kajang, Selangor",
    phone: "60122294287"
  },
  payment: {
    payToName: "MUHAMMAD AIMAN BIN AHMAD",
    account: "164548204391",
    bank: "MAYBANK",
    termsPrefix: "by or before"
  },
  meta: {
    title: "INVOICE",
    number: "261025-RSH",
    date: new Date().toISOString().split('T')[0],
    footerNote: "Current invoice as of"
  },
  items: [
    {
      id: "1",
      description: "Fitri & Aisyah (22.11.2025) - Pusat Komuniti Lembah Pantai\nVideography Service",
      quantity: 1,
      unitPrice: 75.00
    },
    {
      id: "2",
      description: "Photography Service Additional Hour",
      quantity: 1,
      unitPrice: 75.00
    }
  ],
  financials: {
    discountLabel: "(DISCOUNT VENDOR)",
    discountAmount: 50.00,
    taxRate: 0,
    shipping: 0.00
  }
};

export const THEMES: ThemePreset[] = [
  {
    name: "Original (Purple)",
    style: {
      primaryColor: "#581c87", // purple-900 text
      secondaryColor: "#a855f7", // purple-500 blocks
      accentColor: "#f3e8ff", // purple-100 table header
      fontFamily: "font-sans",
    }
  },
  {
    name: "Corporate Blue",
    style: {
      primaryColor: "#1e3a8a", 
      secondaryColor: "#2563eb",
      accentColor: "#eff6ff",
      fontFamily: "font-sans",
    }
  },
  {
    name: "Midnight Bold",
    style: {
      primaryColor: "#000000",
      secondaryColor: "#0f172a",
      accentColor: "#e2e8f0",
      fontFamily: "font-mono",
    }
  },
  {
    name: "Emerald Nature",
    style: {
      primaryColor: "#064e3b",
      secondaryColor: "#10b981",
      accentColor: "#ecfdf5",
      fontFamily: "font-serif",
    }
  },
  {
    name: "Sunset Warmth",
    style: {
      primaryColor: "#7c2d12",
      secondaryColor: "#f97316",
      accentColor: "#ffedd5",
      fontFamily: "font-sans",
    }
  },
  {
    name: "Rose Pastel",
    style: {
      primaryColor: "#881337",
      secondaryColor: "#fb7185",
      accentColor: "#fff1f2",
      fontFamily: "font-serif",
    }
  },
  {
    name: "Slate Minimal",
    style: {
      primaryColor: "#334155",
      secondaryColor: "#64748b",
      accentColor: "#f8fafc",
      fontFamily: "font-sans",
    }
  },
  {
    name: "Experimental Neon",
    style: {
      primaryColor: "#171717",
      secondaryColor: "#d946ef", // Fuschia
      accentColor: "#fae8ff",
      fontFamily: "font-mono",
    }
  },
  {
    name: "Teal Professional",
    style: {
      primaryColor: "#134e4a",
      secondaryColor: "#14b8a6",
      accentColor: "#f0fdfa",
      fontFamily: "font-sans",
    }
  },
  {
    name: "Crimson Bold",
    style: {
      primaryColor: "#7f1d1d",
      secondaryColor: "#ef4444",
      accentColor: "#fef2f2",
      fontFamily: "font-serif",
    }
  }
];