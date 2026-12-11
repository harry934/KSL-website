"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FormSection, SaveBar, Textarea } from "@/components/ui/form-bits";
import { useFeedback } from "@/components/ui/feedback";
import { useCan } from "@/components/portal/session-context";
import { appPath } from "@/lib/base-path";
import { awaitingReview, DRAFT_SAVED, sendJson } from "@/lib/upload-client";
import { SHIPPED_ABOUT_PAGE, type AboutPageDocument } from "@/lib/about-page";
import {
  FlowList,
  IncorpDateList,
  MediaPairList,
  PillarList,
  PurposeList,
  ValuesList,
  YardList,
} from "@/components/about/about-editor-lists";

export function AboutEditor() {
  const { toast } = useFeedback();
  const canEdit = useCan("organization", "edit");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState<AboutPageDocument>(SHIPPED_ABOUT_PAGE);

  const load = useCallback(async () => {
    const res = await fetch(appPath("/api/about"));
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast(data.error ?? "Could not load Who we are.", "error");
      setLoading(false);
      return;
    }
    if (data.page) setPage(data.page as AboutPageDocument);
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    if (!canEdit) {
      toast("You can view this page but cannot publish changes.", "error");
      return;
    }
    setSaving(true);
    try {
      const data = await sendJson("/api/about", "POST", { page });
      if (awaitingReview(data)) {
        toast(DRAFT_SAVED);
      } else {
        toast("Who we are saved on the website.");
      }
      await load();
    } catch (err) {
      toast((err as Error).message, "error");
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-[14px] text-[#5b6775]">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading Who we are…
      </div>
    );
  }

  const patch = (next: Partial<AboutPageDocument>) => setPage((p) => ({ ...p, ...next }));

  return (
    <div className="space-y-6 pb-24">
      <FormSection title="Hero" description="Top of about.html — story, badges, and photo pairs.">
        <Field label="Kicker">
          <Input value={page.hero.kicker} disabled={!canEdit} onChange={(e) => patch({ hero: { ...page.hero, kicker: e.target.value } })} />
        </Field>
        <Field label="Heading">
          <Input value={page.hero.title} disabled={!canEdit} onChange={(e) => patch({ hero: { ...page.hero, title: e.target.value } })} />
        </Field>
        <Field label="Lead">
          <Textarea rows={3} value={page.hero.lead} disabled={!canEdit} onChange={(e) => patch({ hero: { ...page.hero, lead: e.target.value } })} />
        </Field>
        <Field label="Badges" hint="One per line on the website.">
          <Textarea
            rows={2}
            disabled={!canEdit}
            value={page.hero.badges.join("\n")}
            onChange={(e) =>
              patch({
                hero: {
                  ...page.hero,
                  badges: e.target.value.split(/\n/).map((line) => line.trim()).filter(Boolean),
                },
              })
            }
          />
        </Field>
        <MediaPairList canEdit={canEdit} items={page.hero.media} onChange={(media) => patch({ hero: { ...page.hero, media } })} />
      </FormSection>

      <FormSection title="Incorporation" description="Companies Act block and key dates.">
        <Field label="Kicker">
          <Input value={page.incorporation.kicker} disabled={!canEdit} onChange={(e) => patch({ incorporation: { ...page.incorporation, kicker: e.target.value } })} />
        </Field>
        <Field label="Heading">
          <Input value={page.incorporation.title} disabled={!canEdit} onChange={(e) => patch({ incorporation: { ...page.incorporation, title: e.target.value } })} />
        </Field>
        <Field label="Body">
          <Textarea rows={3} value={page.incorporation.body} disabled={!canEdit} onChange={(e) => patch({ incorporation: { ...page.incorporation, body: e.target.value } })} />
        </Field>
        <IncorpDateList canEdit={canEdit} items={page.incorporation.dates} onChange={(dates) => patch({ incorporation: { ...page.incorporation, dates } })} />
      </FormSection>

      <FormSection title="Vision, mission, mandate" description="Rotating purpose cards.">
        <PurposeList canEdit={canEdit} items={page.purpose} onChange={(purpose) => patch({ purpose })} />
      </FormSection>

      <FormSection title="Four kinds of work" description="Build, refit, maintain, repair row.">
        <FlowList canEdit={canEdit} items={page.flow} onChange={(flow) => patch({ flow })} />
      </FormSection>

      <FormSection title="Core values" description="Accordion on the public page.">
        <Field label="Section heading">
          <Input value={page.valuesTitle} disabled={!canEdit} onChange={(e) => patch({ valuesTitle: e.target.value })} />
        </Field>
        <ValuesList canEdit={canEdit} items={page.values} onChange={(values) => patch({ values })} />
      </FormSection>

      <FormSection title="Strategic pillars" description="Numbered cards with even spacing on the site.">
        <Field label="Heading">
          <Input value={page.pillars.title} disabled={!canEdit} onChange={(e) => patch({ pillars: { ...page.pillars, title: e.target.value } })} />
        </Field>
        <Field label="Introduction">
          <Textarea rows={2} value={page.pillars.lead} disabled={!canEdit} onChange={(e) => patch({ pillars: { ...page.pillars, lead: e.target.value } })} />
        </Field>
        <Field label="Strategic plan document" hint="Path under docs/ on the public site.">
          <Input value={page.pillars.planHref} disabled={!canEdit} onChange={(e) => patch({ pillars: { ...page.pillars, planHref: e.target.value } })} />
        </Field>
        <Field label="Download button label">
          <Input value={page.pillars.planLabel} disabled={!canEdit} onChange={(e) => patch({ pillars: { ...page.pillars, planLabel: e.target.value } })} />
        </Field>
        <PillarList canEdit={canEdit} items={page.pillars.items} onChange={(items) => patch({ pillars: { ...page.pillars, items } })} />
      </FormSection>

      <FormSection title="Shipyards and workshops" description="Large cards with metrics and specs.">
        <Field label="Heading">
          <Input value={page.yards.title} disabled={!canEdit} onChange={(e) => patch({ yards: { ...page.yards, title: e.target.value } })} />
        </Field>
        <Field label="Introduction">
          <Textarea rows={3} value={page.yards.lead} disabled={!canEdit} onChange={(e) => patch({ yards: { ...page.yards, lead: e.target.value } })} />
        </Field>
        <YardList canEdit={canEdit} items={page.yards.items} onChange={(items) => patch({ yards: { ...page.yards, items } })} />
      </FormSection>

      <SaveBar>
        <Button type="button" disabled={!canEdit || saving} onClick={() => void save()}>
          {saving ? "Saving…" : "Save on the website"}
        </Button>
      </SaveBar>
    </div>
  );
}