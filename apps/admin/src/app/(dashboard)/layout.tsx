// Shell for every authenticated admin page: guards the whole route group behind
// requireAdmin() (redirects to /login if there's no valid ADMIN session), then renders
// the sidebar + topbar frame around the page content.
import { requireAdmin } from '@/lib/auth';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <Topbar name={me.name} email={me.email} />
        <main className="flex-1 bg-background p-6">{children}</main>
      </div>
    </div>
  );
}
