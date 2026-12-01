"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { COUNTRIES, CURRICULA } from "@/lib/types";
import { Button, Field, Input, Textarea, cx } from "@/components/ui";

const YEARS = ["2027", "2028", "2029", "2030"];
const STEPS = ["About you", "Countries", "Entry year", "Interests", "Universities"];

export default function Onboarding() {
  const { ready, data, saveProfile, completeOnboarding } = useStore();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [curriculum, setCurriculum] = useState("");
  const [countries, setCountries] = useState<string[]>([]);
  const [entryYear, setEntryYear] = useState("");
  const [majors, setMajors] = useState("");
  const [targets, setTargets] = useState("");
  const [demo, setDemo] = useState(false);

  useEffect(() => { if (ready && data.profile.onboarded) router.replace("/overview"); }, [ready, data.profile.onboarded, router]);

  const toggle = (c: string) => setCountries((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));
  const skip = () => { saveProfile({ onboarded: true }); router.replace("/overview"); };
  const finish = () => {
    const names = targets.split("\n").map((s) => s.trim()).filter(Boolean);
    completeOnboarding({ name: name.trim(), curriculum, countries, entryYear, majors: majors.trim() }, names, demo);
    router.replace("/overview");
  };

  const chip = (on: boolean) =>
    cx("rounded-md border px-3 py-1.5 text-[13px] transition-colors", on ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink hover:bg-subtle");

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-10">
      <div className="mb-8 flex items-center justify-between">
        <span className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-md bg-ink text-[12px] font-semibold text-white">A</span><span className="text-[14px] font-semibold">APPLY</span></span>
        <button onClick={skip} className="text-[12px] text-muted underline-offset-2 hover:underline">Skip setup</button>
      </div>
      <div className="mb-6 flex gap-1.5" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
        {STEPS.map((s, i) => <span key={s} className={cx("h-1 flex-1 rounded-full", i <= step ? "bg-ink" : "bg-line")} />)}
      </div>

      <div className="rounded-lg border border-line bg-surface p-6 shadow-card">
        {step === 0 && (
          <div className="space-y-4">
            <h1 className="text-lg font-semibold tracking-tight">Let's set up your workspace</h1>
            <Field label="Your name (optional)"><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <div>
              <span className="mb-1.5 block text-[12px] font-medium text-muted">Your curriculum</span>
              <div className="flex flex-wrap gap-2">{CURRICULA.map((c) => <button key={c} onClick={() => setCurriculum(c)} className={chip(curriculum === c)}>{c}</button>)}</div>
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <h1 className="text-lg font-semibold tracking-tight">Where are you applying?</h1>
            <p className="text-[13px] text-muted">Pick all that apply.</p>
            <div className="flex flex-wrap gap-2">{COUNTRIES.map((c) => <button key={c} onClick={() => toggle(c)} className={chip(countries.includes(c))}>{c}</button>)}</div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <h1 className="text-lg font-semibold tracking-tight">When do you want to start?</h1>
            <div className="flex flex-wrap gap-2">{YEARS.map((y) => <button key={y} onClick={() => setEntryYear(y)} className={chip(entryYear === y)}>{y}</button>)}</div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-4">
            <h1 className="text-lg font-semibold tracking-tight">What do you want to study?</h1>
            <Field label="Intended major or interests"><Input autoFocus value={majors} onChange={(e) => setMajors(e.target.value)} placeholder="e.g. Economics, Computer Science" /></Field>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-4">
            <h1 className="text-lg font-semibold tracking-tight">Target universities</h1>
            <Field label="One per line" hint="Each one gets a workspace with a few starter tasks. You add deadlines and requirements yourself from the official site.">
              <Textarea autoFocus value={targets} onChange={(e) => setTargets(e.target.value)} placeholder={"University of Edinburgh\nUniversity of Toronto"} />
            </Field>
            <label className="flex items-start gap-2 text-[13px] text-muted">
              <input type="checkbox" className="mt-0.5" checked={demo} onChange={(e) => setDemo(e.target.checked)} />
              <span>Also add illustrative demo data so I can look around. It is clearly marked and can be cleared in one click.</span>
            </label>
          </div>
        )}
        <div className="mt-6 flex justify-between">
          <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
          {step < STEPS.length - 1 ? (
            <Button variant="primary" onClick={() => setStep(step + 1)}>Continue</Button>
          ) : (
            <Button variant="primary" onClick={finish}>Create workspace</Button>
          )}
        </div>
      </div>
    </div>
  );
}
