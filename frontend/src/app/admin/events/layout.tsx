import AdminSidebar from "@/components/admin/AdminSidebar";

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return <AdminSidebar>{children}</AdminSidebar>;
}
