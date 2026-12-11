import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Alert, Button, Card, ConfirmDialog } from '../../components/common/ui';
import { CheckboxField, TextAreaField, TextField } from '../../components/forms/fields';
import { DEFAULT_HOMEPAGE, HOMEPAGE_TARGETS, mergeHomepage } from '../../config/homepage';
import { useToast } from '../../hooks/useAuth';
import { schoolDetailsService } from '../../services/school-details.service';
import { getErrorMessage } from '../../utils/errors';

// Every editable part of the public homepage, grouped as it appears on the page.
// Field tuple: [key, label, type ('text' | 'textarea' | 'target'), hint]
const GROUPS = [
  {
    key: 'nav',
    title: 'Top menu',
    description: 'Links in the header and the footer’s quick links.',
    fields: [['homeLabel', 'Home link label'], ['loginLabel', 'Login button label']],
    list: {
      key: 'items',
      label: 'Menu links',
      itemName: 'link',
      blank: { label: 'New link', target: 'about' },
      fields: [['label', 'Label'], ['target', 'Goes to', 'target', 'A page section, or a full link such as https://…']],
    },
  },
  {
    key: 'hero',
    title: 'Hero (top banner)',
    description: 'The large banner at the top. The banner photo is the Cover / banner image in the Identity panel.',
    fields: [
      ['badge', 'Small badge above the headline'],
      ['titleLine1', 'Headline, line 1'],
      ['titleLine2', 'Headline, line 2 (highlighted)'],
      ['introduction', 'Intro paragraph', 'textarea', 'Leave empty to use the School introduction from the About tab.'],
      ['tagline', 'Tagline under the intro'],
      ['primaryCtaLabel', 'Main button label'],
      ['secondaryCtaLabel', 'Login button label'],
      ['scrollLabel', '“Scroll down” link text'],
      ['cardEyebrow', 'Floating card, small text'],
      ['cardTitle', 'Floating card, main text'],
      ['noImageText', 'Text shown when there is no banner photo', 'textarea'],
    ],
  },
  {
    key: 'stages',
    title: 'Stage strip',
    description: 'The row of school stages under the banner.',
    toggle: true,
    list: {
      key: 'items',
      label: 'Stages',
      itemName: 'stage',
      max: 4,
      blank: { label: 'New stage', value: '' },
      fields: [['label', 'Label'], ['value', 'Text']],
    },
  },
  {
    key: 'about',
    title: 'About section',
    description: 'The About text, history, mission, vision, values and Head’s message are edited in the “About the School” tab.',
    toggle: true,
    fields: [['eyebrow', 'Small heading'], ['title', 'Section title'], ['emptyText', 'Text when nothing is published', 'textarea']],
  },
  {
    key: 'academics',
    title: 'Academics section',
    description: 'Programme details are edited in the “Academic Information” tab.',
    toggle: true,
    fields: [
      ['eyebrow', 'Small heading'],
      ['title', 'Section title'],
      ['description', 'Section description', 'textarea'],
      ['emptyText', 'Text when nothing is published', 'textarea'],
    ],
    list: {
      key: 'stageCards',
      label: 'Stage cards',
      itemName: 'card',
      blank: { title: 'New stage', range: '', text: '' },
      fields: [['title', 'Small heading'], ['range', 'Title'], ['text', 'Description', 'textarea']],
    },
  },
  {
    key: 'activities',
    title: 'Activities section',
    description: 'The activity list itself is edited in the “Activities & Events” tab (one per line).',
    toggle: true,
    fields: [
      ['eyebrow', 'Small heading'],
      ['title', 'Section title'],
      ['description', 'Section description', 'textarea'],
      ['emptyText', 'Text when nothing is published', 'textarea'],
    ],
  },
  {
    key: 'achievements',
    title: 'Achievements section',
    description: 'Achievements and awards are edited in the “Academic Information” and “Awards & Achievements” tabs.',
    toggle: true,
    fields: [
      ['eyebrow', 'Small heading'],
      ['title', 'Section title'],
      ['description', 'Section description', 'textarea'],
      ['achievementsHeading', 'Achievements box heading'],
      ['awardsHeading', 'Awards box heading'],
      ['emptyText', 'Text when nothing is published', 'textarea'],
    ],
  },
  {
    key: 'gallery',
    title: 'Gallery section',
    description: 'Photos are managed in the Photo Gallery panel below.',
    toggle: true,
    fields: [
      ['eyebrow', 'Small heading'],
      ['title', 'Section title'],
      ['description', 'Section description', 'textarea'],
      ['emptyTitle', 'Heading when there are no photos'],
      ['emptyText', 'Text when there are no photos', 'textarea'],
    ],
  },
  {
    key: 'why',
    title: '“Why choose us” section',
    toggle: true,
    fields: [['eyebrow', 'Small heading'], ['title', 'Section title'], ['description', 'Section description', 'textarea']],
    list: {
      key: 'items',
      label: 'Reasons',
      itemName: 'reason',
      blank: { title: 'New reason', text: '' },
      fields: [['title', 'Title'], ['text', 'Text', 'textarea']],
    },
  },
  {
    key: 'news',
    title: 'News section',
    description: 'Announcements come from Notices marked “Show on public website”.',
    toggle: true,
    fields: [
      ['eyebrow', 'Small heading'],
      ['title', 'Section title'],
      ['description', 'Section description', 'textarea'],
      ['emptyText', 'Text when there are no announcements', 'textarea'],
    ],
  },
  {
    key: 'admission',
    title: 'Admission form',
    description: 'The online application form. Submitted applications appear under Admissions in the sidebar.',
    toggle: true,
    checks: [['open', 'Accept online applications', 'When off, the section shows the “closed” message instead of the form.']],
    fields: [
      ['eyebrow', 'Small heading'],
      ['title', 'Section title'],
      ['description', 'Section description', 'textarea'],
      ['submitLabel', 'Submit button label'],
      ['successTitle', 'Heading after submitting'],
      ['successText', 'Message after submitting', 'textarea'],
      ['closedText', 'Message when applications are closed', 'textarea'],
    ],
    lists: [
      {
        key: 'highlights',
        label: 'Points shown beside the form',
        itemName: 'point',
        blank: { text: '' },
        fields: [['text', 'Text', 'textarea']],
      },
      {
        key: 'classes',
        label: 'Classes parents can apply for',
        itemName: 'class',
        blank: { name: '' },
        fields: [['name', 'Class name']],
      },
    ],
  },
  {
    key: 'contact',
    title: 'Contact section',
    description: 'Leave address, phone or email empty to use the values from the school record.',
    toggle: true,
    fields: [
      ['eyebrow', 'Small heading'],
      ['title', 'Section title'],
      ['description', 'Section description', 'textarea'],
      ['address', 'Address', 'textarea'],
      ['mapUrl', 'Map link for the address', 'text', 'Optional, e.g. a Google Maps link.'],
      ['phone', 'Phone'],
      ['email', 'Email'],
      ['website', 'Website link', 'text', 'Leave empty to use the default school website.'],
      ['websiteLabel', 'Website link text'],
      ['emptyText', 'Text when no contact details exist', 'textarea'],
    ],
  },
  {
    key: 'identity',
    title: 'Site name & footer',
    fields: [
      ['schoolName', 'School name shown on the website', 'text', 'Leave empty to use the school record name. The Bengali name is in the About tab.'],
      ['footerDescription', 'Footer description', 'textarea'],
      ['copyright', 'Copyright text (after © year and name)'],
    ],
  },
  {
    key: 'footer',
    title: 'Footer labels',
    fields: [
      ['quickLinksTitle', 'Quick links heading'],
      ['portalTitle', 'Portal heading'],
      ['portalText', 'Portal text', 'textarea'],
      ['portalLinkLabel', 'Portal link label'],
      ['backToTopLabel', '“Back to top” label'],
    ],
  },
];

function Field({ field, value, onChange }) {
  const [, label, type = 'text', hint] = field;
  const placeholder = undefined;
  if (type === 'textarea') {
    return <TextAreaField label={label} hint={hint} rows={3} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
  }
  if (type === 'target') {
    return (
      <TextField
        label={label}
        hint={hint}
        list="homepage-targets"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  return <TextField label={label} hint={hint} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

function ListEditor({ list, items, onChange }) {
  const move = (from, to) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };
  const canAdd = !list.max || items.length < list.max;
  return (
    <div className="space-y-3">
      <p className="label">{list.label}</p>
      {items.length === 0 && <p className="text-sm text-slate-500">No {list.itemName}s. This part is hidden on the homepage.</p>}
      {items.map((item, index) => (
        <div key={index} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {list.itemName} {index + 1}
            </span>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" onClick={() => move(index, index - 1)} disabled={index === 0} aria-label="Move up">
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => move(index, index + 1)} disabled={index === items.length - 1} aria-label="Move down">
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onChange(items.filter((_, i) => i !== index))} aria-label={`Remove ${list.itemName}`}>
                <Trash2 className="h-4 w-4 text-red-600" />
              </Button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {list.fields.map((field) => (
              <div key={field[0]} className={field[2] === 'textarea' ? 'sm:col-span-2' : ''}>
                <Field
                  field={field}
                  value={item?.[field[0]]}
                  onChange={(value) => onChange(items.map((it, i) => (i === index ? { ...it, [field[0]]: value } : it)))}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
      {canAdd && (
        <Button size="sm" variant="secondary" onClick={() => onChange([...items, { ...list.blank }])}>
          <Plus className="mr-1 h-4 w-4" /> Add {list.itemName}
        </Button>
      )}
    </div>
  );
}

export default function HomepageEditor({ details, onSaved }) {
  const toast = useToast();
  const [content, setContent] = useState(() => mergeHomepage(details?.homepage));
  const [published, setPublished] = useState(Boolean(details?.published));
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setContent(mergeHomepage(details?.homepage));
    setPublished(Boolean(details?.published));
    setDirty(false);
  }, [details]);

  const setGroupValue = (group, key, value) => {
    setContent((current) => ({ ...current, [group]: { ...current[group], [key]: value } }));
    setDirty(true);
  };

  async function save() {
    setSaving(true);
    try {
      await schoolDetailsService.update({ homepage: content, published });
      toast.success(published ? 'Homepage saved and live.' : 'Homepage saved. Tick “Published” to show it on the website.');
      setDirty(false);
      onSaved?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  function resetToDefaults() {
    setContent(structuredClone(DEFAULT_HOMEPAGE));
    setDirty(true);
    setConfirmReset(false);
    toast.success('Default text restored. Click “Save homepage” to apply it.');
  }

  const saveBar = (
    <div className="flex flex-wrap items-center gap-3">
      <CheckboxField
        label="Published"
        description="Show the school’s saved content on the public website."
        checked={published}
        onChange={(value) => {
          setPublished(value);
          setDirty(true);
        }}
      />
      <div className="ml-auto flex flex-wrap gap-2">
        <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          View homepage <ExternalLink className="h-4 w-4" />
        </a>
        <Button variant="secondary" onClick={() => setConfirmReset(true)}>Reset to default text</Button>
        <Button onClick={save} loading={saving} disabled={!dirty && !saving}>Save homepage</Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <datalist id="homepage-targets">
        {HOMEPAGE_TARGETS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </datalist>
      <Card>
        <p className="mb-4 text-sm text-slate-600">
          Edit every part of the public homepage below. Any field left empty uses the original text.
          Use “Show this section” to hide a section completely.
        </p>
        {saveBar}
        {!published && (
          <Alert type="info" className="mt-4" title="Not published">
            The website shows the default text until “Published” is ticked and saved.
          </Alert>
        )}
        {dirty && <p className="mt-3 text-sm text-amber-700">You have unsaved changes.</p>}
      </Card>

      {GROUPS.map((group) => {
        const values = content[group.key] ?? {};
        return (
          <details key={group.key} className="card group" open={group.key === 'hero'}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4">
              <span>
                <span className="block text-sm font-semibold text-slate-900">{group.title}</span>
                {group.description && <span className="mt-0.5 block text-xs text-slate-500">{group.description}</span>}
              </span>
              <span className="flex items-center gap-3">
                {group.toggle && (
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${values.visible ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {values.visible ? 'Shown' : 'Hidden'}
                  </span>
                )}
                <span className="text-slate-400 transition group-open:rotate-180">▾</span>
              </span>
            </summary>
            <div className="space-y-4 border-t border-slate-100 p-5">
              {group.toggle && (
                <CheckboxField
                  label="Show this section on the homepage"
                  checked={Boolean(values.visible)}
                  onChange={(value) => setGroupValue(group.key, 'visible', value)}
                />
              )}
              {group.checks?.map(([key, label, description]) => (
                <CheckboxField
                  key={key}
                  label={label}
                  description={description}
                  checked={Boolean(values[key])}
                  onChange={(value) => setGroupValue(group.key, key, value)}
                />
              ))}
              {group.fields && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {group.fields.map((field) => (
                    <div key={field[0]} className={field[2] === 'textarea' ? 'sm:col-span-2' : ''}>
                      <Field field={field} value={values[field[0]]} onChange={(value) => setGroupValue(group.key, field[0], value)} />
                    </div>
                  ))}
                </div>
              )}
              {[...(group.list ? [group.list] : []), ...(group.lists ?? [])].map((list) => (
                <ListEditor
                  key={list.key}
                  list={list}
                  items={values[list.key] ?? []}
                  onChange={(items) => setGroupValue(group.key, list.key, items)}
                />
              ))}
            </div>
          </details>
        );
      })}

      <Card>{saveBar}</Card>

      <ConfirmDialog
        open={confirmReset}
        title="Reset homepage text?"
        message="All homepage text, menu links and lists return to the original wording. Nothing changes on the website until you save."
        confirmLabel="Reset text"
        tone="primary"
        onConfirm={resetToDefaults}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
