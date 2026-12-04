"use client";

/** A select that applies itself when changed (the hidden button keeps it working without JavaScript). */
export function AutoSelect({ id, name, defaultValue, label, options, submitLabel }: {
  id: string; name: string; defaultValue: string; label: string; options: [string, string][]; submitLabel: string;
}) {
  return (
    <>
      <label className="sr-only" htmlFor={id}>{label}</label>
      <select id={id} name={name} defaultValue={defaultValue} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <noscript><button className="btn btn-ghost btn-sm" type="submit">{submitLabel}</button></noscript>
    </>
  );
}
