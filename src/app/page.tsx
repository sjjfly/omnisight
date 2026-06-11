import { SiteHeader } from "@/components/site-header";
import { Dashboard } from "@/components/dashboard";

export default function Home() {
  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,theme(colors.primary/10%),transparent_55%)]" />
      <SiteHeader />
      <Dashboard />
    </div>
  );
}
