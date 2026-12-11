import { AboutEditor } from "@/components/about/about-editor";
import { PageHeader } from "@/components/portal/page-header";
import { getStaffSession } from "@/lib/session";
import { canAccess } from "@/lib/modules";
import { redirect } from "next/navigation";

export default async function AboutAdminPage() {
  const session = await getStaffSession();
  if (!session || !canAccess(session.permissions, "organization", "view", session.isSuperAdmin)) {
    redirect("/");
  }

  return (
    <>
      <PageHeader
        title="Who we are"
        description="The public About page: story, values, strategic pillars, and shipyard cards. Drag rows to reorder. Published changes appear on about.html."
      />
      <AboutEditor />
    </>
  );
}