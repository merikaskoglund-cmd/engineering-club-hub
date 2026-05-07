"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { SiteNav } from "@/components/site-nav";
import { getSupabaseBrowserClient } from "@/lib/supabase";

type OrganizationOption = {
  id: string;
  code: string;
  name: string;
};

type PostType = "event" | "internship" | "scholarship" | "article" | "student highlight";

const postTypes: PostType[] = ["event", "internship", "scholarship", "article", "student highlight"];

function cardClassName() {
  return "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm";
}

function inputClassName() {
  return "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500";
}

export default function AdminPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const [organizations, setOrganizations] = useState<OrganizationOption[]>([]);
  const [status, setStatus] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadOrganizations() {
      const { data, error } = await supabase
        .from("organizations")
        .select("id, code, name")
        .order("code", { ascending: true });

      if (error) {
        setStatus((prev) => ({ ...prev, orgs: `Failed to load organizations: ${error.message}` }));
        return;
      }

      setOrganizations(data ?? []);
    }

    void loadOrganizations();
  }, [supabase]);

  async function handleOrganizationSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      code: String(formData.get("code") ?? "").trim(),
      name: String(formData.get("name") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
    };

    const { error } = await supabase.from("organizations").insert(payload);
    if (error) {
      setStatus((prev) => ({ ...prev, organizations: `Error: ${error.message}` }));
      return;
    }

    setStatus((prev) => ({ ...prev, organizations: "Organization added." }));
    form.reset();

    const { data } = await supabase.from("organizations").select("id, code, name").order("code");
    setOrganizations(data ?? []);
  }

  async function handlePostSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      organization_id: String(formData.get("organization_id") ?? ""),
      post_type: String(formData.get("post_type") ?? ""),
      title: String(formData.get("title") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      event_starts_at: formData.get("event_starts_at")
        ? new Date(String(formData.get("event_starts_at"))).toISOString()
        : null,
    };

    const { error } = await supabase.from("posts").insert(payload);
    if (error) {
      setStatus((prev) => ({ ...prev, posts: `Error: ${error.message}` }));
      return;
    }

    setStatus((prev) => ({ ...prev, posts: "Post added." }));
    form.reset();
  }

  async function handleInternshipSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      title: String(formData.get("title") ?? "").trim(),
      company: String(formData.get("company") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      apply_by: String(formData.get("apply_by") ?? "") || null,
    };

    const { error } = await supabase.from("internships").insert(payload);
    if (error) {
      setStatus((prev) => ({ ...prev, internships: `Error: ${error.message}` }));
      return;
    }

    setStatus((prev) => ({ ...prev, internships: "Internship added." }));
    form.reset();
  }

  async function handleScholarshipSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      title: String(formData.get("title") ?? "").trim(),
      sponsor: String(formData.get("sponsor") ?? "").trim(),
      amount_text: String(formData.get("amount_text") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      apply_by: String(formData.get("apply_by") ?? "") || null,
    };

    const { error } = await supabase.from("scholarships").insert(payload);
    if (error) {
      setStatus((prev) => ({ ...prev, scholarships: `Error: ${error.message}` }));
      return;
    }

    setStatus((prev) => ({ ...prev, scholarships: "Scholarship added." }));
    form.reset();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 text-slate-900">
      <SiteNav />
      <main className="mx-auto w-full max-w-6xl space-y-6 px-6 py-10">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
          <p className="mt-2 text-sm text-slate-600">
            Hidden entry page for adding organizations and feed content directly to Supabase.
          </p>
        </header>

        <section className={cardClassName()}>
          <h2 className="text-xl font-semibold">Debug</h2>
          <p className="mt-3 text-sm text-slate-600">
            Current `NEXT_PUBLIC_SUPABASE_URL`:
          </p>
          <code className="mt-2 block rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800">
            {supabaseUrl || "(missing) NEXT_PUBLIC_SUPABASE_URL is not set"}
          </code>
        </section>

        <section className={cardClassName()}>
          <h2 className="text-xl font-semibold">Add Organization</h2>
          <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleOrganizationSubmit}>
            <label className="text-sm font-medium text-slate-700">
              Code
              <input name="code" required className={inputClassName()} placeholder="IISE" />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Name
              <input name="name" required className={inputClassName()} />
            </label>
            <label className="text-sm font-medium text-slate-700 md:col-span-2">
              Description
              <textarea name="description" required className={inputClassName()} rows={3} />
            </label>
            <button className="w-fit rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white" type="submit">
              Add organization
            </button>
          </form>
          {status.organizations && <p className="mt-3 text-sm text-slate-600">{status.organizations}</p>}
        </section>

        <section className={cardClassName()}>
          <h2 className="text-xl font-semibold">Add Post</h2>
          <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handlePostSubmit}>
            <label className="text-sm font-medium text-slate-700">
              Organization
              <select name="organization_id" required className={inputClassName()}>
                <option value="">Select organization</option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.code} - {org.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Post type
              <select name="post_type" required className={inputClassName()}>
                {postTypes.map((postType) => (
                  <option key={postType} value={postType}>
                    {postType}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700 md:col-span-2">
              Title
              <input name="title" required className={inputClassName()} />
            </label>
            <label className="text-sm font-medium text-slate-700 md:col-span-2">
              Description
              <textarea name="description" required className={inputClassName()} rows={3} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Event starts at (optional)
              <input name="event_starts_at" type="datetime-local" className={inputClassName()} />
            </label>
            <button className="w-fit rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white" type="submit">
              Add post
            </button>
          </form>
          {status.posts && <p className="mt-3 text-sm text-slate-600">{status.posts}</p>}
        </section>

        <section className={cardClassName()}>
          <h2 className="text-xl font-semibold">Add Internship</h2>
          <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleInternshipSubmit}>
            <label className="text-sm font-medium text-slate-700">
              Title
              <input name="title" required className={inputClassName()} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Company
              <input name="company" required className={inputClassName()} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Location
              <input name="location" required className={inputClassName()} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Apply by (optional)
              <input name="apply_by" type="date" className={inputClassName()} />
            </label>
            <label className="text-sm font-medium text-slate-700 md:col-span-2">
              Description
              <textarea name="description" required className={inputClassName()} rows={3} />
            </label>
            <button className="w-fit rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white" type="submit">
              Add internship
            </button>
          </form>
          {status.internships && <p className="mt-3 text-sm text-slate-600">{status.internships}</p>}
        </section>

        <section className={cardClassName()}>
          <h2 className="text-xl font-semibold">Add Scholarship</h2>
          <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleScholarshipSubmit}>
            <label className="text-sm font-medium text-slate-700">
              Title
              <input name="title" required className={inputClassName()} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Sponsor
              <input name="sponsor" required className={inputClassName()} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Amount text
              <input name="amount_text" required className={inputClassName()} placeholder="$2,500" />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Apply by (optional)
              <input name="apply_by" type="date" className={inputClassName()} />
            </label>
            <label className="text-sm font-medium text-slate-700 md:col-span-2">
              Description
              <textarea name="description" required className={inputClassName()} rows={3} />
            </label>
            <button className="w-fit rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white" type="submit">
              Add scholarship
            </button>
          </form>
          {status.scholarships && <p className="mt-3 text-sm text-slate-600">{status.scholarships}</p>}
        </section>
      </main>
    </div>
  );
}
