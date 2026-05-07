import { SiteNav } from "@/components/site-nav";
import { getOrgStyle, isOrgCode } from "@/lib/org-styles";
import { getSupabaseServerClient } from "@/lib/supabase-server";

type Organization = {
  id: string;
  code: string;
  name: string;
  description: string;
};

export default async function OrganizationsPage() {
  const supabase = getSupabaseServerClient();
  let organizations: Organization[] = [];

  if (supabase) {
    const { data, error } = await supabase
      .from("organizations")
      .select("id, code, name, description")
      .order("name", { ascending: true });

    if (error) {
      console.error("Failed to load organizations:", error.message);
    } else {
      organizations = data ?? [];
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 text-slate-900">
      <SiteNav />

      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <section className="mb-8">
          <h2 className="text-3xl font-semibold tracking-tight">Organizations</h2>
          <p className="mt-2 text-slate-600">
            Explore engineering organizations and find your community.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {organizations.map((org) => {
            const style = getOrgStyle(org.code);
            const buttonClass = isOrgCode(org.code)
              ? org.code === "IISE"
                ? "bg-amber-500 hover:bg-amber-600"
                : org.code === "ASME"
                  ? "bg-rose-500 hover:bg-rose-600"
                  : "bg-cyan-500 hover:bg-cyan-600"
              : "bg-slate-600 hover:bg-slate-700";
            return (
              <article
                key={org.id}
                className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow hover:shadow-md ${style.border}`}
              >
                <div className={`h-24 bg-gradient-to-r ${style.header}`} />
                <div className="p-6">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${style.badge}`}>
                    {org.code}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-slate-900">{org.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{org.description}</p>
                  <button
                    type="button"
                    className={`mt-5 w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors ${buttonClass}`}
                  >
                    Join {org.code}
                  </button>
                </div>
              </article>
            );
          })}
          {organizations.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              No organizations found yet. Run the SQL seed inserts to populate this page.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}