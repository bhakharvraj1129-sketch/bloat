import { SideNav, TabBar } from "@/components/tabs";
import { ConnectionBanner } from "@/components/pwa";

// Signed-in frame: a sidebar from tablet width up, a bottom bar (four tabs and a log button) on phones.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell md:grid md:min-h-dvh md:grid-cols-[13.5rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)]">
      <SideNav />
      <div className="min-w-0">{children}</div>
      <TabBar />
      <ConnectionBanner />
    </div>
  );
}
