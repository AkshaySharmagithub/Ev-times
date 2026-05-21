export type NavLinkItem = {
  label: string;
  href: string;
  icon?: string;
};

export const navLinks: NavLinkItem[] = [
  { label: "Vehicles", href: "/vehicle" },
  { label: "Charging", href: "/charging" },
  { label: "Policy", href: "/policy" },
  { label: "Battery Tech", href: "/battery-tech" },
  { label: "Startups", href: "/startups" },
  { label: "Market", href: "/market" },
];
