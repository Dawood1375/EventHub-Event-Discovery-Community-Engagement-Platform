import { AdminSidebar } from '@/components/admin/AdminSidebar';

/**
 * Shares the site's Navbar/Footer and adds an admin navigation: a sidebar on
 * large screens and a tab bar on small ones. Access to anything under /admin
 * is gated by the Next.js proxy (app_role === "admin") and again by the API.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col lg:flex-row">
      <AdminSidebar />
      <div className="min-w-0 flex-1 bg-bg">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
