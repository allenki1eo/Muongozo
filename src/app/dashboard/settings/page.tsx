'use client';

import { useEffect, useState } from 'react';
import { Loader2, Save, Check, Building2, Bot, Palette, Zap } from 'lucide-react';

interface OrgSettings {
  name: string;
  assistantName: string;
  assistantPersonality: string;
  primaryColor: string;
  widgetPosition: 'bottom-right' | 'bottom-left';
  welcomeMessage: string;
  smartTriggers: {
    inactivity: boolean;
    inactivityDelay: number;
    rageClick: boolean;
    errorDetection: boolean;
  };
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<OrgSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    fetch('/api/settings').then((r) => r.json()).then(setSettings);
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (!settings) {
    return (
      <div className="flex items-center justify-center py-20 text-[#565068] text-sm">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading…
      </div>
    );
  }

  return (
    <div className="dash-page">
      <div className="max-w-3xl">
      <header className="mb-7">
        <span className="dash-eyebrow">Operator · Settings</span>
        <h1 className="dash-title">Settings</h1>
        <p className="dash-sub">Configure your AI guide&apos;s identity and behaviour.</p>
      </header>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Organisation */}
        <section className="dash-card overflow-hidden">
          <div className="dash-card-head"><h2 className="dash-card-title"><Building2 className="w-4 h-4" strokeWidth={1.8} />Organisation</h2><span className="dash-card-meta">01</span></div>
          <div className="space-y-4 p-5 md:p-6">
            <Field label="Organisation Name">
              <input
                value={settings.name}
                onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
        </section>

        {/* Assistant */}
        <section className="dash-card overflow-hidden">
          <div className="dash-card-head"><h2 className="dash-card-title"><Bot className="w-4 h-4" strokeWidth={1.8} />AI Assistant</h2><span className="dash-card-meta">02</span></div>
          <div className="space-y-4 p-5 md:p-6">
            <Field label="Assistant Name" hint="This is what users see in the widget header.">
              <input
                value={settings.assistantName}
                onChange={(e) => setSettings({ ...settings, assistantName: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Personality" hint="Describe the tone and style in a few words.">
              <input
                value={settings.assistantPersonality}
                onChange={(e) => setSettings({ ...settings, assistantPersonality: e.target.value })}
                placeholder="e.g. friendly, concise, solution-focused"
                className={inputCls}
              />
            </Field>
            <Field label="Welcome Message">
              <input
                value={settings.welcomeMessage}
                onChange={(e) => setSettings({ ...settings, welcomeMessage: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
        </section>

        {/* Appearance */}
        <section className="dash-card overflow-hidden">
          <div className="dash-card-head"><h2 className="dash-card-title"><Palette className="w-4 h-4" strokeWidth={1.8} />Appearance</h2><span className="dash-card-meta">03</span></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 md:p-6">
            <Field label="Brand Colour">
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className="h-10 w-12 flex-shrink-0 rounded-[10px] cursor-pointer border border-[rgba(15,23,42,0.16)] bg-white p-1"
                />
                <input
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className="dash-input font-mono"
                />
              </div>
            </Field>
            <Field label="Widget Position">
              <select
                value={settings.widgetPosition}
                onChange={(e) =>
                  setSettings({ ...settings, widgetPosition: e.target.value as OrgSettings['widgetPosition'] })
                }
                className="dash-input"
              >
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
              </select>
            </Field>
          </div>
        </section>

        {/* Smart Triggers */}
        <section className="dash-card overflow-hidden">
          <div className="dash-card-head"><h2 className="dash-card-title"><Zap className="w-4 h-4" strokeWidth={1.8} />Smart Triggers</h2><span className="dash-card-meta">04</span></div>
          <div className="p-5 md:p-6">
          <p className="text-[13px] text-[#565068] mb-4">
            Proactively offer help when the widget detects user friction.
          </p>
          <div className="space-y-1">
            <Toggle
              label="Idle detection"
              hint={`Offer help after ${settings.smartTriggers.inactivityDelay}s of inactivity`}
              checked={settings.smartTriggers.inactivity}
              onChange={(v) =>
                setSettings({ ...settings, smartTriggers: { ...settings.smartTriggers, inactivity: v } })
              }
            />
            <Toggle
              label="Rage-click detection"
              hint="Detect rapid repeated clicks on the same element"
              checked={settings.smartTriggers.rageClick}
              onChange={(v) =>
                setSettings({ ...settings, smartTriggers: { ...settings.smartTriggers, rageClick: v } })
              }
            />
            <Toggle
              label="JavaScript error detection"
              hint="Offer help when an unhandled error occurs on the page"
              checked={settings.smartTriggers.errorDetection}
              onChange={(v) =>
                setSettings({ ...settings, smartTriggers: { ...settings.smartTriggers, errorDetection: v } })
              }
            />
            {settings.smartTriggers.inactivity && (
              <div className="pl-6 pt-1">
                <label className="block text-xs font-medium text-[#565068] mb-1">
                  Inactivity delay (seconds)
                </label>
                <input
                  type="number"
                  min={10}
                  max={300}
                  value={settings.smartTriggers.inactivityDelay}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      smartTriggers: {
                        ...settings.smartTriggers,
                        inactivityDelay: parseInt(e.target.value),
                      },
                    })
                  }
                  className="dash-input w-24 font-mono tabular-nums"
                />
              </div>
            )}
          </div>
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="btn pill-sun btn-lg"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : saved ? (
            <Check className="w-4 h-4" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saved ? 'Saved!' : saving ? 'Saving…' : 'Save Settings'}
        </button>
      </form>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="dash-label">{label}</label>
      {hint && <p className="dash-hint">{hint}</p>}
      {children}
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 cursor-pointer rounded-xl px-3 py-2.5 -mx-3 transition-colors hover:bg-[#f6f6f8]">
      <div className="mt-0.5">
        <input type="checkbox" role="switch" className="sr-only dash-toggle-input" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <div className="dash-toggle" data-on={checked} aria-hidden="true" />
      </div>
      <div>
        <div className="text-sm font-medium text-[#090d1c]">{label}</div>
        <div className="text-xs text-[#565068] mt-0.5">{hint}</div>
      </div>
    </label>
  );
}

const inputCls = 'dash-input';
