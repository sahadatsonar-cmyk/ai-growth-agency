import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import AdminDashboardView from "./AdminDashboardView";

async function AdminDashboardContent() {
  await connection();

  const isAuthenticated = await isAdminAuthenticated();

  if (!isAuthenticated) {
    redirect("/admin/login");
  }

  return <AdminDashboardView />;
}

function AdminDashboardFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#070B14] px-6 text-white">
      <p className="text-sm text-gray-400">Verifying admin session...</p>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminDashboardFallback />}>
      <AdminDashboardContent />
    </Suspense>
  );
}
