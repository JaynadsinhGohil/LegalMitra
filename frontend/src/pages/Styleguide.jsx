import React, { useState } from 'react';
import {
  Button, Badge, Input, Select, Modal, Stepper, ProgressBar, SectionHeading
} from '../components/ui';
import { StatusBadge } from '../components/common/StatusBadge';
import { Upload, Sparkles, FileText, CheckCircle, Trash2 } from 'lucide-react';

export const Styleguide = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [selectValue, setSelectValue] = useState('rental');
  const [progress] = useState(65);

  const stepsDemo = [
    { label: 'Upload Notice' },
    { label: 'AI Clause Analysis' },
    { label: 'Legal Report' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 px-4 sm:px-6 lg:px-8 py-10 space-y-10 max-w-7xl mx-auto pb-24">
      
      {/* ── Header ── */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 text-white rounded-2xl p-6 sm:p-8 shadow-sm space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold backdrop-blur-xs">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Design System Primitives</span>
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
          LegalMitra Visual Design Tokens
        </h1>
        <p className="text-slate-300 text-xs sm:text-sm max-w-2xl leading-relaxed">
          Theme: Modern Trustworthy SaaS — Slate #F8FAFC canvas, 1px soft borders (border-slate-200/80), subtle elevations, and vibrant indigo/blue accents.
        </p>
      </div>

      {/* ── 1. Color Palette Tokens ── */}
      <section className="space-y-4">
        <SectionHeading
          title="Color Palette Tokens"
          subtitle="Defined in index.css @theme tokens & Tailwind utilities"
          badge="Brand Palette"
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="p-4 bg-indigo-600 text-white rounded-2xl shadow-xs text-center">
            <div className="font-bold text-sm">Indigo 600</div>
            <div className="text-xs font-mono opacity-80 mt-1">#4F46E5</div>
          </div>
          <div className="p-4 bg-blue-600 text-white rounded-2xl shadow-xs text-center">
            <div className="font-bold text-sm">Blue 600</div>
            <div className="text-xs font-mono opacity-80 mt-1">#2563EB</div>
          </div>
          <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-xs text-center">
            <div className="font-bold text-sm">Slate 900</div>
            <div className="text-xs font-mono opacity-80 mt-1">#0F172A</div>
          </div>
          <div className="p-4 bg-emerald-600 text-white rounded-2xl shadow-xs text-center">
            <div className="font-bold text-sm">Emerald 600</div>
            <div className="text-xs font-mono opacity-80 mt-1">#059669</div>
          </div>
          <div className="p-4 bg-rose-600 text-white rounded-2xl shadow-xs text-center">
            <div className="font-bold text-sm">Rose 600</div>
            <div className="text-xs font-mono opacity-80 mt-1">#E11D48</div>
          </div>
          <div className="p-4 bg-amber-500 text-white rounded-2xl shadow-xs text-center">
            <div className="font-bold text-sm">Amber 500</div>
            <div className="text-xs font-mono opacity-80 mt-1">#F59E0B</div>
          </div>
        </div>
      </section>

      {/* ── 2. Typography ── */}
      <section className="space-y-4">
        <SectionHeading
          title="Typography & Sizing"
          subtitle="Font family: Plus Jakarta Sans with clear responsive scales"
          badge="Typography"
        />
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-xs space-y-4">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Heading 1</span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Understand Legal Documents in Plain English
            </h1>
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Heading 2</span>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              कानूनी नोटिस को आसानी से समझें (Legal Document Analysis)
            </h2>
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Body Text</span>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
              LegalMitra converts dense legal contracts, rental agreements, tax notices, and NDAs into plain, friendly language with actionable summary cards.
            </p>
          </div>
        </div>
      </section>

      {/* ── 3. Buttons ── */}
      <section className="space-y-4">
        <SectionHeading
          title="Button Primitives"
          subtitle="Variants, sizes, icon slots, loading and disabled states"
          badge="Interactive"
        />
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-xs space-y-6">
          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Variants</h4>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" iconLeft={Upload}>Primary Action</Button>
              <Button variant="secondary" iconRight={Sparkles}>Secondary</Button>
              <Button variant="ghost">Ghost Button</Button>
              <Button variant="danger" iconLeft={Trash2}>Danger Action</Button>
              <Button variant="mint" iconLeft={CheckCircle}>Mint Action</Button>
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-100">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Sizes & States</h4>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm" variant="primary">Small</Button>
              <Button size="md" variant="primary">Medium (42px)</Button>
              <Button size="lg" variant="primary">Large (48px)</Button>
              <Button isLoading variant="primary">Processing...</Button>
              <Button isDisabled variant="primary">Disabled</Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. Badges ── */}
      <section className="space-y-4">
        <SectionHeading
          title="Badge & Severity Primitives"
          subtitle="Used for risk levels, status indicators, and document tags"
          badge="Badges"
        />
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-wrap items-center gap-3">
          <Badge variant="high">High Risk</Badge>
          <Badge variant="medium">Medium Risk</Badge>
          <Badge variant="low">Low Risk</Badge>
          <Badge variant="info">Informational</Badge>
          <Badge variant="violet">AI Extracted</Badge>
          <Badge variant="default">Tax Notice</Badge>
          <StatusBadge status="completed" />
          <StatusBadge status="processing" />
          <StatusBadge status="uploaded" />
          <StatusBadge status="failed" />
        </div>
      </section>

      {/* ── 5. Form Controls ── */}
      <section className="space-y-4">
        <SectionHeading
          title="Form Controls"
          subtitle="Accessible Input and Select controls with focus rings"
          badge="Forms"
        />
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Input
            label="Document Title"
            placeholder="e.g. Property Tax Assessment Notice"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            helperText="Enter a descriptive title to organize in your vault."
            icon={FileText}
          />
          <Select
            label="Document Type"
            value={selectValue}
            onChange={(e) => setSelectValue(e.target.value)}
            options={[
              { value: 'rental', label: 'Rental / Lease Agreement' },
              { value: 'tax', label: 'Property Tax Notice' },
              { value: 'employment', label: 'Employment Agreement' },
            ]}
          />
        </div>
      </section>

      {/* ── 6. Interactive Modal Demo ── */}
      <section className="space-y-4">
        <SectionHeading
          title="Modal Dialog"
          subtitle="Accessible dialog with focus trapping and backdrop dismissal"
          badge="Overlays"
        />
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
          <Button onClick={() => setIsModalOpen(true)}>
            Open Accessible Modal Demo
          </Button>

          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Sample Confirmation Modal"
            footer={
              <>
                <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" onClick={() => setIsModalOpen(false)}>
                  Save & Continue
                </Button>
              </>
            }
          >
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              This modal contains an accessible focus trap, autofocuses its first interactive element, listens to the Escape key, and restores focus upon closing.
            </p>
          </Modal>
        </div>
      </section>

      {/* ── 7. Stepper & Progress ── */}
      <section className="space-y-4">
        <SectionHeading
          title="Stepper & Progress Indicators"
          subtitle="Progress bar and multi-step pipeline indicators"
          badge="Feedback"
        />
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-xs space-y-6">
          <ProgressBar value={progress} label="Document Processing Progress" showPercentage />
          <div className="pt-2">
            <Stepper steps={stepsDemo} currentStep={1} />
          </div>
        </div>
      </section>

    </div>
  );
};
