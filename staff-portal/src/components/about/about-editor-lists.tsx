"use client";

import type { ReactNode } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, Select, Textarea } from "@/components/ui/form-bits";
import { ImageField } from "@/components/ui/image-field";
import {
  FLOW_ICONS,
  VALUE_THEMES,
  type AboutFlowItem,
  type AboutIncorpDate,
  type AboutMediaPair,
  type AboutPillarItem,
  type AboutPurposeItem,
  type AboutValueItem,
  type AboutYardItem,
} from "@/lib/about-page";

function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function move<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const next = index + direction;
  if (next < 0 || next >= list.length) return list;
  const copy = list.slice();
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item);
  return copy;
}

function RowTools({
  index,
  total,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" className="rounded p-1 text-[#6b7785] hover:bg-[#eef1f4]" disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move up">
        <ChevronUp className="h-4 w-4" />
      </button>
      <button type="button" className="rounded p-1 text-[#6b7785] hover:bg-[#eef1f4]" disabled={index >= total - 1} onClick={() => onMove(1)} aria-label="Move down">
        <ChevronDown className="h-4 w-4" />
      </button>
      <button type="button" className="rounded p-1 text-[#b42318] hover:bg-[#fff1f0]" onClick={onRemove} aria-label="Remove">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function MediaPairList({
  canEdit,
  items,
  onChange,
}: {
  canEdit: boolean;
  items: AboutMediaPair[];
  onChange: (items: AboutMediaPair[]) => void;
}) {
  const setPair = (index: number, patch: Partial<AboutMediaPair>) => {
    onChange(items.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };
  return (
    <div className="space-y-3">
      <span className="flex items-center justify-between gap-2">
        <p className="m-0 text-[13px] font-semibold text-[#0b1f3a]">Photo pairs</p>
        {canEdit ? (
          <Button type="button" variant="secondary" onClick={() => onChange([...items, { image: "", hoverImage: "", imageAlt: "", hoverAlt: "", imageSlot: "" }])}>
            <Plus className="h-4 w-4" /> Add pair
          </Button>
        ) : null}
      </span>
      {items.map((pair, index) => (
        <div key={`media-${index}`} className="flex gap-3 rounded-[8px] border border-[#e3e8ee] p-3">
          <div className="min-w-0 flex-1 space-y-2">
            <Field label="Main photo">
              <ImageField module="organization" value={pair.image} onChange={(image) => setPair(index, { image })} />
            </Field>
            <Field label="Hover photo">
              <ImageField module="organization" value={pair.hoverImage} onChange={(hoverImage) => setPair(index, { hoverImage })} />
            </Field>
            <Field label="Main alt text">
              <Input value={pair.imageAlt} disabled={!canEdit} onChange={(e) => setPair(index, { imageAlt: e.target.value })} />
            </Field>
          </div>
          {canEdit ? (
            <RowTools index={index} total={items.length} onMove={(d) => onChange(move(items, index, d))} onRemove={() => onChange(items.filter((_, i) => i !== index))} />
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function IncorpDateList({
  canEdit,
  items,
  onChange,
}: {
  canEdit: boolean;
  items: AboutIncorpDate[];
  onChange: (items: AboutIncorpDate[]) => void;
}) {
  const setRow = (index: number, patch: Partial<AboutIncorpDate>) => onChange(items.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  return (
    <div className="space-y-3">
      <span className="flex items-center justify-between gap-2">
        <p className="m-0 text-[13px] font-semibold text-[#0b1f3a]">Key dates</p>
        {canEdit ? (
          <Button type="button" variant="secondary" onClick={() => onChange([...items, { id: newId("date"), isoDate: "", dayLabel: "", monthLabel: "", title: "", summary: "" }])}>
            <Plus className="h-4 w-4" /> Add date
          </Button>
        ) : null}
      </span>
      {items.map((row, index) => (
        <div key={row.id} className="flex gap-3 rounded-[8px] border border-[#e3e8ee] p-3">
          <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
            <Field label="ISO date (YYYY-MM-DD)">
              <Input value={row.isoDate} disabled={!canEdit} onChange={(e) => setRow(index, { isoDate: e.target.value })} />
            </Field>
            <Field label="Title">
              <Input value={row.title} disabled={!canEdit} onChange={(e) => setRow(index, { title: e.target.value })} />
            </Field>
            <Field label="Day label">
              <Input value={row.dayLabel} disabled={!canEdit} onChange={(e) => setRow(index, { dayLabel: e.target.value })} />
            </Field>
            <Field label="Month label">
              <Input value={row.monthLabel} disabled={!canEdit} onChange={(e) => setRow(index, { monthLabel: e.target.value })} />
            </Field>
            <Field label="Summary" className="sm:col-span-2">
              <Textarea rows={2} value={row.summary} disabled={!canEdit} onChange={(e) => setRow(index, { summary: e.target.value })} />
            </Field>
          </div>
          {canEdit ? <RowTools index={index} total={items.length} onMove={(d) => onChange(move(items, index, d))} onRemove={() => onChange(items.filter((_, i) => i !== index))} /> : null}
        </div>
      ))}
    </div>
  );
}

export function PurposeList({ canEdit, items, onChange }: { canEdit: boolean; items: AboutPurposeItem[]; onChange: (items: AboutPurposeItem[]) => void }) {
  const setRow = (index: number, patch: Partial<AboutPurposeItem>) => onChange(items.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  return (
    <ListShell canEdit={canEdit} label="Purpose cards" onAdd={() => onChange([...items, { id: newId("purpose"), label: "", text: "", image: "", imageAlt: "", imageSlot: "" }])}>
      {items.map((row, index) => (
        <div key={row.id} className="flex gap-3 rounded-[8px] border border-[#e3e8ee] p-3">
          <div className="min-w-0 flex-1 space-y-2">
            <Field label="Label">
              <Input value={row.label} disabled={!canEdit} onChange={(e) => setRow(index, { label: e.target.value })} />
            </Field>
            <Field label="Text">
              <Textarea rows={2} value={row.text} disabled={!canEdit} onChange={(e) => setRow(index, { text: e.target.value })} />
            </Field>
            <Field label="Photo">
              <ImageField module="organization" value={row.image} onChange={(image) => setRow(index, { image })} />
            </Field>
          </div>
          {canEdit ? <RowTools index={index} total={items.length} onMove={(d) => onChange(move(items, index, d))} onRemove={() => onChange(items.filter((_, i) => i !== index))} /> : null}
        </div>
      ))}
    </ListShell>
  );
}

function ListShell({ canEdit, label, onAdd, children }: { canEdit: boolean; label: string; onAdd: () => void; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <span className="flex items-center justify-between gap-2">
        <p className="m-0 text-[13px] font-semibold text-[#0b1f3a]">{label}</p>
        {canEdit ? (
          <Button type="button" variant="secondary" onClick={onAdd}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        ) : null}
      </span>
      {children}
    </div>
  );
}

export function FlowList({ canEdit, items, onChange }: { canEdit: boolean; items: AboutFlowItem[]; onChange: (items: AboutFlowItem[]) => void }) {
  const setRow = (index: number, patch: Partial<AboutFlowItem>) => onChange(items.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  return (
    <ListShell canEdit={canEdit} label="Work types" onAdd={() => onChange([...items, { id: newId("flow"), icon: "build", title: "", text: "" }])}>
      {items.map((row, index) => (
        <div key={row.id} className="flex gap-3 rounded-[8px] border border-[#e3e8ee] p-3">
          <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
            <Field label="Icon">
              <Select value={row.icon} disabled={!canEdit} onChange={(e) => setRow(index, { icon: e.target.value as AboutFlowItem["icon"] })}>
                {FLOW_ICONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Title">
              <Input value={row.title} disabled={!canEdit} onChange={(e) => setRow(index, { title: e.target.value })} />
            </Field>
            <Field label="Text" className="sm:col-span-2">
              <Textarea rows={2} value={row.text} disabled={!canEdit} onChange={(e) => setRow(index, { text: e.target.value })} />
            </Field>
          </div>
          {canEdit ? <RowTools index={index} total={items.length} onMove={(d) => onChange(move(items, index, d))} onRemove={() => onChange(items.filter((_, i) => i !== index))} /> : null}
        </div>
      ))}
    </ListShell>
  );
}

export function ValuesList({ canEdit, items, onChange }: { canEdit: boolean; items: AboutValueItem[]; onChange: (items: AboutValueItem[]) => void }) {
  const setRow = (index: number, patch: Partial<AboutValueItem>) => onChange(items.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  return (
    <ListShell canEdit={canEdit} label="Values" onAdd={() => onChange([...items, { id: newId("value"), title: "", text: "", theme: "integrity" }])}>
      {items.map((row, index) => (
        <div key={row.id} className="flex gap-3 rounded-[8px] border border-[#e3e8ee] p-3">
          <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
            <Field label="Title">
              <Input value={row.title} disabled={!canEdit} onChange={(e) => setRow(index, { title: e.target.value })} />
            </Field>
            <Field label="Colour theme">
              <Select value={row.theme} disabled={!canEdit} onChange={(e) => setRow(index, { theme: e.target.value as AboutValueItem["theme"] })}>
                {VALUE_THEMES.map((theme) => (
                  <option key={theme} value={theme}>
                    {theme}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Text" className="sm:col-span-2">
              <Textarea rows={2} value={row.text} disabled={!canEdit} onChange={(e) => setRow(index, { text: e.target.value })} />
            </Field>
          </div>
          {canEdit ? <RowTools index={index} total={items.length} onMove={(d) => onChange(move(items, index, d))} onRemove={() => onChange(items.filter((_, i) => i !== index))} /> : null}
        </div>
      ))}
    </ListShell>
  );
}

export function PillarList({ canEdit, items, onChange }: { canEdit: boolean; items: AboutPillarItem[]; onChange: (items: AboutPillarItem[]) => void }) {
  const setRow = (index: number, patch: Partial<AboutPillarItem>) => onChange(items.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  return (
    <ListShell canEdit={canEdit} label="Pillars" onAdd={() => onChange([...items, { id: newId("pillar"), title: "", text: "" }])}>
      {items.map((row, index) => (
        <div key={row.id} className="flex gap-3 rounded-[8px] border border-[#e3e8ee] p-3">
          <div className="min-w-0 flex-1 space-y-2">
            <Field label="Title">
              <Input value={row.title} disabled={!canEdit} onChange={(e) => setRow(index, { title: e.target.value })} />
            </Field>
            <Field label="Text">
              <Textarea rows={2} value={row.text} disabled={!canEdit} onChange={(e) => setRow(index, { text: e.target.value })} />
            </Field>
          </div>
          {canEdit ? <RowTools index={index} total={items.length} onMove={(d) => onChange(move(items, index, d))} onRemove={() => onChange(items.filter((_, i) => i !== index))} /> : null}
        </div>
      ))}
    </ListShell>
  );
}

export function YardList({ canEdit, items, onChange }: { canEdit: boolean; items: AboutYardItem[]; onChange: (items: AboutYardItem[]) => void }) {
  const setRow = (index: number, patch: Partial<AboutYardItem>) => onChange(items.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  return (
    <ListShell
      canEdit={canEdit}
      label="Yard cards"
      onAdd={() =>
        onChange([
          ...items,
          { id: newId("yard"), place: "", title: "", text: "", image: "", imageAlt: "", imageSlot: "", metrics: [], specs: [] },
        ])
      }
    >
      {items.map((row, index) => (
        <div key={row.id} className="space-y-3 rounded-[8px] border border-[#e3e8ee] p-3">
          <div className="flex gap-3">
            <div className="min-w-0 flex-1 space-y-2">
              <Field label="Place line">
                <Input value={row.place} disabled={!canEdit} onChange={(e) => setRow(index, { place: e.target.value })} />
              </Field>
              <Field label="Title">
                <Input value={row.title} disabled={!canEdit} onChange={(e) => setRow(index, { title: e.target.value })} />
              </Field>
              <Field label="Text">
                <Textarea rows={3} value={row.text} disabled={!canEdit} onChange={(e) => setRow(index, { text: e.target.value })} />
              </Field>
              <Field label="Photo">
                <ImageField module="organization" value={row.image} onChange={(image) => setRow(index, { image })} />
              </Field>
            </div>
            {canEdit ? <RowTools index={index} total={items.length} onMove={(d) => onChange(move(items, index, d))} onRemove={() => onChange(items.filter((_, i) => i !== index))} /> : null}
          </div>
          <Field label="Metrics" hint="One per line: value | label">
            <Textarea
              rows={3}
              disabled={!canEdit}
              value={row.metrics.map((m) => `${m.strong} | ${m.label}`).join("\n")}
              onChange={(e) => {
                const metrics = e.target.value
                  .split("\n")
                  .map((line) => {
                    const [strong, label] = line.split("|").map((p) => p.trim());
                    return strong || label ? { strong: strong || "", label: label || "" } : null;
                  })
                  .filter(Boolean) as AboutYardItem["metrics"];
                setRow(index, { metrics });
              }}
            />
          </Field>
          <Field label="Specs" hint="One per line: term | detail">
            <Textarea
              rows={4}
              disabled={!canEdit}
              value={row.specs.map((s) => `${s.term} | ${s.detail}`).join("\n")}
              onChange={(e) => {
                const specs = e.target.value
                  .split("\n")
                  .map((line) => {
                    const [term, detail] = line.split("|").map((p) => p.trim());
                    return term || detail ? { term: term || "", detail: detail || "" } : null;
                  })
                  .filter(Boolean) as AboutYardItem["specs"];
                setRow(index, { specs });
              }}
            />
          </Field>
        </div>
      ))}
    </ListShell>
  );
}
