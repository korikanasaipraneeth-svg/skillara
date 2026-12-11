import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileText,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CandidateProfile,
  GeneratedResumeContent,
  ResumeDoc,
  ResumeTemplateId,
} from '../../types/dashboard';
import { extractTextFromResumeFile, ResumeScanResult, scanResumeText } from '../../services/resumeScanner';
import { EmptyState, SectionCard, StatusBadge } from './DashboardShell';

const TEMPLATES: { id: ResumeTemplateId; name: string; desc: string }[] = [
  { id: 'Professional', name: 'Professional', desc: 'Traditional structured layout for corporate roles.' },
  { id: 'Editorial', name: 'Editorial', desc: 'Refined typography with clear visual hierarchy.' },
  { id: 'Modern', name: 'Modern', desc: 'Clean two-column presentation separating skills & history.' },
  { id: 'Minimal', name: 'Minimal', desc: 'Distraction-free, high-readability layout.' },
  { id: 'ATS-Friendly', name: 'ATS-Friendly', desc: 'Single-column standard headings, machine-readable.' },
];

export function buildResumeFromProfile(
  fullName: string,
  email: string,
  profile: CandidateProfile
): GeneratedResumeContent {
  return {
    fullName,
    email,
    phone: profile.phone?.trim() || '',
    location: profile.location?.trim() || '',
    headline: profile.headline?.trim() || '',
    summary: profile.bio?.trim() || '',
    skills: Array.from(new Set(profile.skills.filter((s) => s.trim()))),
    softSkills: (profile.softSkills || []).filter((s) => s.trim()),
    hobbies: (profile.hobbies || []).filter((h) => h.trim()),
    languages: (profile.languages || []).filter((l) => l.trim()),
    education: profile.education.filter((e) => e.institution?.trim()),
    experience: profile.experience.filter((e) => e.company?.trim()),
    projects: profile.projects.filter((p) => p.title?.trim()),
    certifications: profile.certifications.filter((c) => c.trim()),
    achievements: profile.achievements.filter((a) => a.trim()),
    links: {
      portfolio: profile.portfolioUrl?.trim() || undefined,
      linkedin: profile.linkedinUrl?.trim() || undefined,
      github: profile.githubUrl?.trim() || undefined,
    },
    hiddenSections: [],
  };
}

export function ResumeBuilderModule({
  fullName,
  email,
  profile,
  profileCompletion,
  resumes,
  onSave,
  onSetDefault,
  onDelete,
  onToast,
}: {
  fullName: string;
  email: string;
  profile: CandidateProfile;
  profileCompletion: number;
  resumes: ResumeDoc[];
  onSave: (doc: Omit<ResumeDoc, 'id' | 'candidateId' | 'updatedAt'> & { id?: string }) => void;
  onSetDefault: (id: string) => void;
  onDelete: (id: string) => void;
  onToast: (msg: string) => void;
}) {
  const [selectedTemplate, setSelectedTemplate] = useState<ResumeTemplateId>('Professional');
  const [resumeTitle, setResumeTitle] = useState(`${fullName.replace(/\s+/g, '_')}_Resume.pdf`);
  const [generated, setGenerated] = useState<GeneratedResumeContent | null>(null);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [isEditing, setIsEditing] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [scanText, setScanText] = useState('');
  const [scanResult, setScanResult] = useState<ResumeScanResult | null>(null);
  const [scanning, setScanning] = useState(false);

  const handleGenerate = () => {
    const content = buildResumeFromProfile(fullName, email, profile);
    setGenerated(content);
    setEditingId(undefined);
    setIsEditing(false);
    onToast(`Generated ${selectedTemplate} resume from your Skillara profile.`);
  };

  const handleSaveCurrent = (asNewVersion = false) => {
    if (!generated) return;
    const title = resumeTitle.trim() || `${fullName.replace(/\s+/g, '_')}_${selectedTemplate}.pdf`;
    onSave({
      id: asNewVersion ? undefined : editingId,
      title,
      template: selectedTemplate,
      isDefault: resumes.length === 0,
      summary: generated.summary,
      skills: generated.skills,
      experienceCount: generated.experience.length,
      educationCount: generated.education.length,
      version: resumes.length + 1,
      content: generated,
    });
    onToast('Resume saved to My Resumes.');
  };

  const handleDownloadPdf = () => {
    if (!generated) return;
    const printWin = window.open('', '_blank', 'width=900,height=1100');
    if (!printWin) {
      window.print();
      return;
    }
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    printWin.document.write(`<!doctype html><html><head><title>${esc(resumeTitle)}</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; margin: 36px; line-height: 1.5; }
        h1 { margin: 0; font-size: 24px; color: #3F0D12; }
        h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #2E1065; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; margin-top: 18px; }
        .meta { font-size: 12px; color: #4b5563; margin-top: 4px; }
        p, li { font-size: 12px; }
        ul { padding-left: 18px; margin: 6px 0; }
      </style></head><body>
      <h1>${esc(generated.fullName)}</h1>
      <div class="meta">${[generated.email, generated.phone, generated.location].filter(Boolean).map(esc).join(' · ')}</div>
      ${generated.headline ? `<div class="meta"><strong>${esc(generated.headline)}</strong></div>` : ''}
      ${generated.summary ? `<h2>Professional Summary</h2><p>${esc(generated.summary)}</p>` : ''}
      ${generated.skills.length ? `<h2>Technical Skills</h2><p>${generated.skills.map(esc).join(' · ')}</p>` : ''}
      ${generated.softSkills?.length ? `<h2>Soft Skills</h2><p>${generated.softSkills.map(esc).join(' · ')}</p>` : ''}
      ${generated.languages?.length ? `<h2>Languages Known</h2><p>${generated.languages.map(esc).join(' · ')}</p>` : ''}
      ${generated.hobbies?.length ? `<h2>Hobbies & Interests</h2><p>${generated.hobbies.map(esc).join(' · ')}</p>` : ''}
      ${generated.experience.length ? `<h2>Experience</h2>${generated.experience.map((e) => `<p><strong>${esc(e.role)}</strong> — ${esc(e.company)} (${esc(e.startDate)} – ${esc(e.endDate)})<br/>${esc(e.description)}</p>`).join('')}` : ''}
      ${generated.education.length ? `<h2>Education</h2>${generated.education.map((e) => `<p><strong>${esc(e.institution)}</strong> — ${esc(e.degree)} ${esc(e.field)} (${esc(e.startYear)} – ${esc(e.endYear)}) ${e.grade ? `· ${esc(e.grade)}` : ''}</p>`).join('')}` : ''}
      ${generated.projects.length ? `<h2>Projects</h2>${generated.projects.map((p) => `<p><strong>${esc(p.title)}</strong>: ${esc(p.description)}</p>`).join('')}` : ''}
      ${generated.certifications.length ? `<h2>Certifications</h2><ul>${generated.certifications.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
      ${generated.achievements.length ? `<h2>Achievements</h2><ul>${generated.achievements.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
      </body></html>`);
    printWin.document.close();
    printWin.focus();
    printWin.print();
  };

  return (
    <div className="space-y-6">
      {/* Header & Profile Completion */}
      <SectionCard
        title="Resume Builder"
        subtitle="Create a professional resume directly from your Skillara profile"
        action={
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#F5F3FF] border border-[#A78BFA]/40 px-3 py-1 text-xs font-bold text-[#2E1065]">
              Profile: {profileCompletion}% Complete
            </span>
            <button
              type="button"
              onClick={handleGenerate}
              className="rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-[#FEF2F2] hover:bg-[#2E1065] transition inline-flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#F87171]" /> Generate Resume
            </button>
          </div>
        }
      >
        {/* Template Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {TEMPLATES.map((tpl) => {
            const active = selectedTemplate === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplate(tpl.id)}
                className={`text-left rounded-xl border p-3 transition ${
                  active
                    ? 'border-[#3F0D12] bg-[#F5F3FF] shadow-xs'
                    : 'border-[#ebe0e0] bg-[#FEF2F2]/40 hover:border-[#A78BFA]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-[#3F0D12]">{tpl.name}</span>
                  {active && <CheckCircle2 className="h-3.5 w-3.5 text-[#3F0D12]" />}
                </div>
                <p className="text-[11px] text-[#2E1065]/75 mt-1 leading-snug">{tpl.desc}</p>
              </button>
            );
          })}
        </div>
      </SectionCard>

      {/* Live Preview & Editor */}
      {generated && (
        <SectionCard
          title={`Live Preview · ${selectedTemplate} Template`}
          subtitle="Customized edits here do not overwrite your My Profile data"
          action={
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setZoom((z) => Math.max(75, z - 10))} className="p-1.5 rounded-lg border border-[#ebe0e0] text-[#3F0D12]" title="Zoom out">
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="text-xs font-semibold text-[#2E1065]">{zoom}%</span>
              <button type="button" onClick={() => setZoom((z) => Math.min(120, z + 10))} className="p-1.5 rounded-lg border border-[#ebe0e0] text-[#3F0D12]" title="Zoom in">
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF] px-3 py-1.5 text-xs font-semibold text-[#2E1065] inline-flex items-center gap-1"
              >
                <Edit3 className="h-3.5 w-3.5" /> {isEditing ? 'Done Editing' : 'Edit Resume'}
              </button>
              <button
                type="button"
                onClick={handleGenerate}
                className="rounded-xl border border-[#ebe0e0] bg-[#fffbff] px-3 py-1.5 text-xs font-semibold text-[#3F0D12] inline-flex items-center gap-1"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Regenerate
              </button>
              <button
                type="button"
                onClick={() => handleSaveCurrent(false)}
                className="rounded-xl bg-[#3F0D12] px-3.5 py-1.5 text-xs font-semibold text-[#FEF2F2] inline-flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Save Resume
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="rounded-xl bg-[#2E1065] px-3.5 py-1.5 text-xs font-semibold text-[#FEF2F2] inline-flex items-center gap-1"
              >
                <Download className="h-3.5 w-3.5" /> Download PDF
              </button>
            </div>
          }
        >
          {isEditing && (
            <div className="mb-4 rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/60 p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#2E1065]/70 mb-1">Resume Title</label>
                  <input value={resumeTitle} onChange={(e) => setResumeTitle(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#fffbff] px-3 py-1.5 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#2E1065]/70 mb-1">Skills (comma-separated)</label>
                  <input
                    value={generated.skills.join(', ')}
                    onChange={(e) =>
                      setGenerated({
                        ...generated,
                        skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      })
                    }
                    className="w-full rounded-xl border border-[#ebe0e0] bg-[#fffbff] px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#2E1065]/70 mb-1">Professional Summary</label>
                <textarea
                  rows={2}
                  value={generated.summary}
                  onChange={(e) => setGenerated({ ...generated, summary: e.target.value })}
                  className="w-full rounded-xl border border-[#ebe0e0] bg-[#fffbff] px-3 py-1.5 text-xs"
                />
              </div>
            </div>
          )}

          {/* Rendered Resume Sheet */}
          <div className="overflow-x-auto rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 p-4">
            <div
              style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
              className={`mx-auto max-w-3xl bg-white p-8 shadow-sm border border-[#ebe0e0] text-[#1f2937] ${
                selectedTemplate === 'Editorial' ? 'font-serif' : 'font-sans'
              }`}
            >
              <div className="border-b border-[#ebe0e0] pb-4">
                <h3 className="text-2xl font-extrabold text-[#3F0D12]">{generated.fullName}</h3>
                {generated.headline && <p className="text-sm font-semibold text-[#2E1065] mt-0.5">{generated.headline}</p>}
                <p className="text-xs text-gray-600 mt-1">
                  {[generated.email, generated.phone, generated.location].filter(Boolean).join(' · ')}
                </p>
              </div>

              <div className={selectedTemplate === 'Modern' ? 'grid grid-cols-1 md:grid-cols-3 gap-6 pt-4' : 'space-y-4 pt-4'}>
                <div className={selectedTemplate === 'Modern' ? 'md:col-span-1 space-y-4' : 'space-y-4'}>
                  {generated.skills.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#2E1065] border-b border-gray-200 pb-1 mb-2">
                        Technical Skills
                      </h4>
                      <p className="text-xs leading-relaxed">{generated.skills.join(' · ')}</p>
                    </div>
                  )}
                  {generated.softSkills && generated.softSkills.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#2E1065] border-b border-gray-200 pb-1 mb-2">
                        Soft Skills
                      </h4>
                      <p className="text-xs leading-relaxed">{generated.softSkills.join(' · ')}</p>
                    </div>
                  )}
                  {generated.languages && generated.languages.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#2E1065] border-b border-gray-200 pb-1 mb-2">
                        Languages
                      </h4>
                      <p className="text-xs leading-relaxed">{generated.languages.join(' · ')}</p>
                    </div>
                  )}
                  {generated.hobbies && generated.hobbies.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#2E1065] border-b border-gray-200 pb-1 mb-2">
                        Hobbies & Interests
                      </h4>
                      <p className="text-xs leading-relaxed">{generated.hobbies.join(' · ')}</p>
                    </div>
                  )}
                  {generated.certifications.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#2E1065] border-b border-gray-200 pb-1 mb-2">
                        Certifications
                      </h4>
                      <ul className="text-xs space-y-1">
                        {generated.certifications.map((c, i) => <li key={i}>• {c}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

                <div className={selectedTemplate === 'Modern' ? 'md:col-span-2 space-y-4' : 'space-y-4'}>
                  {generated.summary && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#2E1065] border-b border-gray-200 pb-1 mb-2">
                        Professional Summary
                      </h4>
                      <p className="text-xs leading-relaxed">{generated.summary}</p>
                    </div>
                  )}
                  {generated.experience.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#2E1065] border-b border-gray-200 pb-1 mb-2">
                        Experience
                      </h4>
                      <div className="space-y-2.5">
                        {generated.experience.map((exp) => (
                          <div key={exp.id} className="text-xs">
                            <p className="font-bold text-[#3F0D12]">{exp.role} · {exp.company}</p>
                            <p className="text-[11px] text-gray-500">{exp.startDate} – {exp.endDate}</p>
                            <p className="mt-0.5">{exp.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {generated.education.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#2E1065] border-b border-gray-200 pb-1 mb-2">
                        Education
                      </h4>
                      <div className="space-y-1.5">
                        {generated.education.map((edu) => (
                          <div key={edu.id} className="text-xs flex justify-between">
                            <div>
                              <span className="font-bold text-[#3F0D12]">{edu.institution}</span> — {edu.degree} {edu.field}
                            </div>
                            <span className="text-gray-500">{edu.startYear} – {edu.endYear}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </SectionCard>
      )}

      {/* ATS Resume Scanner */}
      <SectionCard
        title="ATS Resume Scanner"
        subtitle="Validate resume structure, extract skills, and check ATS readiness"
        action={
          <label className="cursor-pointer rounded-xl border border-[#ebe0e0] bg-[#F5F3FF] px-3 py-1.5 text-xs font-semibold text-[#2E1065]">
            {scanning ? 'Extracting PDF...' : 'Upload Resume File'}
            <input
              type="file"
              accept=".txt,.md,.pdf"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setScanning(true);
                try {
                  const txt = await extractTextFromResumeFile(file);
                  setScanText(txt);
                  setScanResult(scanResumeText(txt));
                } catch {
                  onToast('Could not read file. Please try another PDF or paste text.');
                } finally {
                  setScanning(false);
                }
              }}
            />
          </label>
        }
      >
        <div className="space-y-3">
          <textarea
            rows={3}
            value={scanText}
            onChange={(e) => setScanText(e.target.value)}
            placeholder="Paste your resume text here or upload a file above to run the ATS scanner..."
            className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-xs"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setScanResult(scanResumeText(scanText))}
              className="rounded-xl bg-[#2E1065] px-4 py-2 text-xs font-semibold text-[#FEF2F2] hover:bg-[#3F0D12] transition"
            >
              Scan Resume
            </button>
          </div>
          {scanResult && (
            <div className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/60 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#3F0D12]">{scanResult.message}</p>
                <span className="rounded-full bg-[#3F0D12] px-3 py-1 text-xs font-extrabold text-[#FEF2F2]">
                  ATS Score: {scanResult.atsScore}%
                </span>
              </div>
              {scanResult.techSkills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {scanResult.techSkills.map((s) => (
                    <span key={s} className="rounded-full bg-[#fffbff] border border-[#A78BFA]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#2E1065]">
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </SectionCard>

      {/* My Resumes */}
      <SectionCard title="My Resumes" subtitle="Manage multiple saved versions and set your default">
        {resumes.length === 0 ? (
          <EmptyState
            title="No saved resumes yet"
            description="Select a template above and click Generate Resume to create your first resume."
            action={
              <button type="button" onClick={handleGenerate} className="rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-[#FEF2F2]">
                Generate Resume
              </button>
            }
          />
        ) : (
          <div className="space-y-3">
            {resumes.map((r) => (
              <div key={r.id} className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/50 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-[#2E1065]" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#3F0D12]">{r.title}</p>
                      {r.isDefault && <StatusBadge status="Active" />}
                    </div>
                    <p className="text-xs text-[#2E1065]/75 mt-0.5">
                      Template: {r.template} · Updated {new Date(r.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTemplate(r.template);
                      setResumeTitle(r.title);
                      setEditingId(r.id);
                      setGenerated(r.content || buildResumeFromProfile(fullName, email, profile));
                      setIsEditing(false);
                    }}
                    className="rounded-lg border border-[#ebe0e0] bg-[#fffbff] px-3 py-1.5 text-xs font-semibold text-[#3F0D12] inline-flex items-center gap-1"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </button>
                  {!r.isDefault && (
                    <button type="button" onClick={() => onSetDefault(r.id)} className="rounded-lg border border-[#ebe0e0] bg-[#fffbff] px-3 py-1.5 text-xs font-semibold text-[#2E1065]">
                      Set Default
                    </button>
                  )}
                  <button type="button" onClick={() => onDelete(r.id)} className="p-1.5 rounded-lg text-[#F87171] hover:bg-[#FEF2F2]" title="Delete resume">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
