import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminHeader from "../../../../components/admin/AdminHeader";
import AdminGate from "../../../../components/admin/AdminGate";
import AdminSidebar from "../../../../components/admin/AdminSidebar";

function withLocalePrefix(locale: string, pathname: string) {
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (locale === "en") return cleanPath;
  return cleanPath === "/" ? `/${locale}` : `/${locale}${cleanPath}`;
}

export default function AdminLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const cookieStore = cookies();
  const hasAccess = cookieStore.get("admin_access")?.value;
  if (!hasAccess) {
    redirect(withLocalePrefix(params.locale, "/access-denied"));
  }

  const hasSession = cookieStore.get("admin_session")?.value;
  if (!hasSession) {
    redirect(withLocalePrefix(params.locale, "/admin/login"));
  }

  return (
    <div className="admin-shell min-h-screen text-flora-muted">
      <AdminHeader />
      <AdminGate>
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[240px,1fr]">
          <AdminSidebar />
          <div className="min-w-0">{children}</div>
        </div>
      </AdminGate>
    </div>
  );
}
