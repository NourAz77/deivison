import { useState, useEffect } from "react";
import {
  content as defaultContent,
  type Lang,
  type SiteContent,
} from "../cms/content";
import { CMS_STORAGE_KEY } from "../context/LanguageContext";
import {
  loadProducts,
  saveProducts,
  emptyProduct,
  defaultProducts,
  type Product,
  type FrameShape,
} from "../cms/products";

const ADMIN_PASS = "division2025";
const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
];

function deepClone<T>(o: T): T {
  return JSON.parse(JSON.stringify(o));
}

function loadDraft(): Record<Lang, SiteContent> {
  try {
    const raw = localStorage.getItem(CMS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return deepClone({
    en: defaultContent.en,
    fr: defaultContent.fr,
    ar: defaultContent.ar,
  });
}

// ---------- tiny path-based state helper ----------
function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split(".");
  let cur: Record<string, unknown> = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    cur = cur[keys[i]] as Record<string, unknown>;
  }
  cur[keys[keys.length - 1]] = value;
}

function getPath(obj: Record<string, unknown>, path: string): unknown {
  return path
    .split(".")
    .reduce((acc: unknown, k) => (acc as Record<string, unknown>)?.[k], obj);
}

// ---------- form helpers ----------
interface FieldProps {
  label: string;
  path: string;
  draft: Record<Lang, SiteContent>;
  lang: Lang;
  onUpdate: (path: string, val: string) => void;
  multiline?: boolean;
}

function Field({ label, path, draft, lang, onUpdate, multiline }: FieldProps) {
  const val = String(
    getPath(draft[lang] as unknown as Record<string, unknown>, path) ?? "",
  );
  if (multiline) {
    return (
      <div className="af-field">
        <label className="af-label">{label}</label>
        <textarea
          className="af-input af-textarea"
          value={val}
          onChange={(e) => onUpdate(path, e.target.value)}
          rows={3}
        />
      </div>
    );
  }
  return (
    <div className="af-field">
      <label className="af-label">{label}</label>
      <input
        className="af-input"
        type="text"
        value={val}
        onChange={(e) => onUpdate(path, e.target.value)}
      />
    </div>
  );
}

interface ArrayFieldProps {
  label: string;
  path: string;
  draft: Record<Lang, SiteContent>;
  lang: Lang;
  onUpdate: (path: string, val: string) => void;
}

function ArrayField({ label, path, draft, lang, onUpdate }: ArrayFieldProps) {
  const arr =
    (getPath(
      draft[lang] as unknown as Record<string, unknown>,
      path,
    ) as string[]) ?? [];
  return (
    <div className="af-field">
      <label className="af-label">{label}</label>
      <div className="af-array">
        {arr.map((item, i) => (
          <input
            key={i}
            className="af-input af-array-item"
            type="text"
            value={item}
            onChange={(e) => onUpdate(`${path}.${i}`, e.target.value)}
          />
        ))}
      </div>
    </div>
  );
}

// ---------- main component ----------
export default function AdminPanel() {
  const [authed, setAuthed] = useState(
    () => sessionStorage.getItem("division-admin") === "1",
  );
  const [passInput, setPassInput] = useState("");
  const [passError, setPassError] = useState(false);
  const [activeLang, setActiveLang] = useState<Lang>("en");
  const [draft, setDraft] = useState<Record<Lang, SiteContent>>(loadDraft);
  const [saved, setSaved] = useState(false);
  const [activeSection, setActiveSection] = useState("products");
  const [productsDraft, setProductsDraft] = useState<Product[]>(() => loadProducts());
  const [productsSaved, setProductsSaved] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passInput === ADMIN_PASS) {
      sessionStorage.setItem("division-admin", "1");
      setAuthed(true);
    } else {
      setPassError(true);
    }
  };

  const update = (path: string, val: string) => {
    setDraft((prev) => {
      const next = deepClone(prev);
      setPath(
        next[activeLang] as unknown as Record<string, unknown>,
        path,
        val,
      );
      return next;
    });
  };

  const handleSave = () => {
    localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(draft));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    if (!confirm("Reset all content to defaults?")) return;
    localStorage.removeItem(CMS_STORAGE_KEY);
    setDraft(
      deepClone({
        en: defaultContent.en,
        fr: defaultContent.fr,
        ar: defaultContent.ar,
      }),
    );
  };

  const handleSaveProducts = () => {
    saveProducts(productsDraft);
    setProductsSaved(true);
    setTimeout(() => setProductsSaved(false), 2500);
  };

  const handleResetProducts = () => {
    if (!confirm("Reset all products to defaults?")) return;
    localStorage.removeItem('division-products');
    setProductsDraft(JSON.parse(JSON.stringify(defaultProducts)));
  };

  useEffect(() => {
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.setAttribute("data-theme", "dark");
    document.documentElement.setAttribute("dir", "ltr");
    document.documentElement.setAttribute("lang", "en");
  }, []);

  const SECTIONS = [
    "products",
    "meta",
    "navbar",
    "hero",
    "about",
    "collections",
    "b2bcta",
    "footer",
    "modal",
    "b2bBar",
  ];

  if (!authed) {
    return (
      <div className="admin-login">
        <div className="admin-login-box">
          <div className="admin-logo">
            Di<em>Vision</em> <span>Admin</span>
          </div>
          <form onSubmit={handleLogin}>
            <div className="af-field">
              <label className="af-label">Admin password</label>
              <input
                className="af-input"
                type="password"
                autoFocus
                value={passInput}
                onChange={(e) => {
                  setPassInput(e.target.value);
                  setPassError(false);
                }}
              />
            </div>
            {passError && <p className="admin-error">Incorrect password</p>}
            <button className="admin-save-btn" type="submit">
              Sign In
            </button>
          </form>
          <a href="/" className="admin-back">
            ← Back to site
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-wrap">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          Di<em>Vision</em> <span>CMS</span>
        </div>
        <nav className="admin-nav">
          {SECTIONS.map((s) => (
            <button
              key={s}
              className={`admin-nav-btn ${activeSection === s ? "active" : ""}`}
              onClick={() => setActiveSection(s)}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <a href="/" className="admin-back">
            ← View site
          </a>
        </div>
      </aside>

      {/* Main */}
      <div className="admin-main">
        {/* Top bar */}
        <div className="admin-topbar">
          <div className="admin-section-title">
            {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
          </div>
          {activeSection === 'products' ? (
            <div className="admin-actions">
              <button className="admin-reset-btn" onClick={handleResetProducts}>Reset products</button>
              <button className={`admin-save-btn ${productsSaved ? 'saved' : ''}`} onClick={handleSaveProducts}>
                {productsSaved ? '✓ Saved' : 'Save products'}
              </button>
            </div>
          ) : (
            <>
              <div className="admin-lang-tabs">
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    className={`admin-lang-tab ${activeLang === l.code ? "active" : ""}`}
                    onClick={() => setActiveLang(l.code)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <div className="admin-actions">
                <button className="admin-reset-btn" onClick={handleReset}>
                  Reset defaults
                </button>
                <button
                  className={`admin-save-btn ${saved ? "saved" : ""}`}
                  onClick={handleSave}
                >
                  {saved ? "✓ Saved" : "Save changes"}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Form */}
        <div className="admin-form">
          {activeSection === "products" && (
            <ProductsEditor products={productsDraft} setProducts={setProductsDraft} />
          )}

          {activeSection === "meta" && (
            <Section title="Site metadata">
              <Field
                label="Tagline"
                path="meta.tagline"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
              />
              <Field
                label="Phone"
                path="meta.phone"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
              />
              <Field
                label="Email"
                path="meta.email"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
              />
            </Section>
          )}

          {activeSection === "navbar" && (
            <Section title="Navigation">
              <div className="af-grid-2">
                <Field
                  label="Home link"
                  path="navbar.home"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Collections link"
                  path="navbar.collections"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="About link"
                  path="navbar.about"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Contact link"
                  path="navbar.contact"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="B2B button"
                  path="navbar.b2bButton"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Dropdown: Optical"
                  path="navbar.dropdownOptical"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Dropdown: Sunglasses"
                  path="navbar.dropdownSunglasses"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </div>
              <Section title="Optical dropdown items">
                <ArrayField
                  label="Items (one per row)"
                  path="navbar.dropdownItems.optical"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </Section>
              <Section title="Sunglasses dropdown items">
                <ArrayField
                  label="Items (one per row)"
                  path="navbar.dropdownItems.sunglasses"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </Section>
            </Section>
          )}

          {activeSection === "hero" && (
            <Section title="Hero section">
              <div className="af-grid-2">
                <Field
                  label="Eyebrow text"
                  path="hero.eyebrow"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Title line 1"
                  path="hero.titleLine1"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Title line 2"
                  path="hero.titleLine2"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Title accent (italic)"
                  path="hero.titleAccent"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="CTA button 1"
                  path="hero.cta1"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="CTA button 2"
                  path="hero.cta2"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </div>
              <Field
                label="Subtitle paragraph"
                path="hero.sub"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
                multiline
              />
              <Section title="Stats">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="af-grid-2">
                    <Field
                      label={`Stat ${i + 1} number`}
                      path={`hero.stats.${i}.num`}
                      draft={draft}
                      lang={activeLang}
                      onUpdate={update}
                    />
                    <Field
                      label={`Stat ${i + 1} label`}
                      path={`hero.stats.${i}.label`}
                      draft={draft}
                      lang={activeLang}
                      onUpdate={update}
                    />
                  </div>
                ))}
              </Section>
            </Section>
          )}

          {activeSection === "about" && (
            <Section title="About section">
              <div className="af-grid-2">
                <Field
                  label="Eyebrow"
                  path="about.eyebrow"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Title"
                  path="about.title"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Title accent (italic)"
                  path="about.titleAccent"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </div>
              <Field
                label="Body paragraph 1"
                path="about.body1"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
                multiline
              />
              <Field
                label="Body paragraph 2"
                path="about.body2"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
                multiline
              />
              <Section title="Stat labels (3 items)">
                <ArrayField
                  label=""
                  path="about.statLabels"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </Section>
              <Section title="Brand pillars">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="af-grid-2">
                    <Field
                      label={`Pillar ${i + 1} title`}
                      path={`about.pillars.${i}.title`}
                      draft={draft}
                      lang={activeLang}
                      onUpdate={update}
                    />
                    <Field
                      label={`Pillar ${i + 1} description`}
                      path={`about.pillars.${i}.desc`}
                      draft={draft}
                      lang={activeLang}
                      onUpdate={update}
                    />
                  </div>
                ))}
              </Section>
            </Section>
          )}

          {activeSection === "collections" && (
            <Section title="Collections section">
              <div className="af-grid-2">
                <Field
                  label="Eyebrow"
                  path="collections.eyebrow"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Title"
                  path="collections.title"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Title accent"
                  path="collections.titleAccent"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="View All button"
                  path="collections.viewAll"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Showing X styles text"
                  path="collections.showing"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="B2B price badge"
                  path="collections.b2bBadge"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Price lock CTA"
                  path="collections.priceLockCta"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Price lock text"
                  path="collections.priceLockText"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </div>
              <Section title="Filter labels (5 items)">
                <ArrayField
                  label=""
                  path="collections.filters"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </Section>
              <Section title="Products (4 items)">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="af-grid-3">
                    <Field
                      label={`#${i + 1} Name`}
                      path={`collections.products.${i}.name`}
                      draft={draft}
                      lang={activeLang}
                      onUpdate={update}
                    />
                    <Field
                      label={`#${i + 1} Category`}
                      path={`collections.products.${i}.category`}
                      draft={draft}
                      lang={activeLang}
                      onUpdate={update}
                    />
                    <Field
                      label={`#${i + 1} Badge`}
                      path={`collections.products.${i}.badge`}
                      draft={draft}
                      lang={activeLang}
                      onUpdate={update}
                    />
                  </div>
                ))}
              </Section>
            </Section>
          )}

          {activeSection === "b2bcta" && (
            <Section title="B2B Call-to-action">
              <div className="af-grid-2">
                <Field
                  label="Eyebrow"
                  path="b2bcta.eyebrow"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Title"
                  path="b2bcta.title"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Title accent"
                  path="b2bcta.titleAccent"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="CTA button"
                  path="b2bcta.cta"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </div>
              <Field
                label="Subtitle paragraph"
                path="b2bcta.sub"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
                multiline
              />
              <Section title="Feature labels (4 items)">
                <ArrayField
                  label=""
                  path="b2bcta.features"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </Section>
            </Section>
          )}

          {activeSection === "footer" && (
            <Section title="Footer">
              <Field
                label="Brand description"
                path="footer.desc"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
                multiline
              />
              <div className="af-grid-2">
                <Field
                  label="Newsletter label"
                  path="footer.newsletter"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Email placeholder"
                  path="footer.newsletterPlaceholder"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Copyright text"
                  path="footer.copyright"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </div>
              <Section title="Legal links (3 items)">
                <ArrayField
                  label=""
                  path="footer.legal"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </Section>
              {(["collections", "company", "support"] as const).map((col) => (
                <Section key={col} title={`Column: ${col}`}>
                  <Field
                    label="Column title"
                    path={`footer.cols.${col}.title`}
                    draft={draft}
                    lang={activeLang}
                    onUpdate={update}
                  />
                  <ArrayField
                    label="Links (one per row)"
                    path={`footer.cols.${col}.links`}
                    draft={draft}
                    lang={activeLang}
                    onUpdate={update}
                  />
                </Section>
              ))}
            </Section>
          )}

          {activeSection === "modal" && (
            <Section title="B2B Modal">
              <div className="af-grid-2">
                <Field
                  label="Small label"
                  path="modal.smallLabel"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Modal title"
                  path="modal.title"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Login tab"
                  path="modal.tabLogin"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Register tab"
                  path="modal.tabRegister"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Demo label"
                  path="modal.demoLabel"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Demo hint"
                  path="modal.demoHint"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Email label"
                  path="modal.emailLabel"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Email placeholder"
                  path="modal.emailPlaceholder"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Password label"
                  path="modal.passLabel"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Password placeholder"
                  path="modal.passPh"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Login button"
                  path="modal.loginBtn"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="No account text"
                  path="modal.noAccount"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Request access link"
                  path="modal.requestAccess"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </div>
              <Field
                label="Error message"
                path="modal.errorMsg"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
              />
              <Field
                label="Company section title"
                path="modal.companySection"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
              />
              <div className="af-grid-2">
                <Field
                  label="First name label"
                  path="modal.firstName"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Last name label"
                  path="modal.lastName"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Company name label"
                  path="modal.companyName"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Business email label"
                  path="modal.bizEmail"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Country label"
                  path="modal.country"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Phone label"
                  path="modal.phone"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Submit button"
                  path="modal.submitBtn"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
                <Field
                  label="Success title"
                  path="modal.successTitle"
                  draft={draft}
                  lang={activeLang}
                  onUpdate={update}
                />
              </div>
              <Field
                label="Terms note"
                path="modal.termsNote"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
                multiline
              />
              <Field
                label="Success body"
                path="modal.successBody"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
                multiline
              />
            </Section>
          )}

          {activeSection === "b2bBar" && (
            <Section title="B2B Access Bar">
              <Field
                label="Bar text"
                path="b2bBar.text"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
              />
              <Field
                label="Bold part"
                path="b2bBar.boldPart"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
              />
              <Field
                label="Logout button"
                path="b2bBar.logout"
                draft={draft}
                lang={activeLang}
                onUpdate={update}
              />
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="af-section">
      {title && <div className="af-section-title">{title}</div>}
      {children}
    </div>
  );
}

// ─── Mini SVG for product list thumbnails ────────────────────────
function MiniSVG({ shape, color }: { shape: string; color: string }) {
  const s = color;
  const fill = s;
  return (
    <svg viewBox="0 0 200 130" fill="none" width="100%" height="100%">
      {shape === 'round' && (
        <>
          <ellipse cx="54" cy="65" rx="42" ry="42" fill={fill} fillOpacity="0.18" stroke={s} strokeWidth="2.5" strokeOpacity="0.8" />
          <ellipse cx="146" cy="65" rx="42" ry="42" fill={fill} fillOpacity="0.18" stroke={s} strokeWidth="2.5" strokeOpacity="0.8" />
          <path d="M100 65 Q100 58 108 65" stroke={s} strokeWidth="1.5" fill="none" strokeOpacity="0.6" />
          <line x1="12" y1="46" x2="0" y2="26" stroke={s} strokeWidth="2" strokeOpacity="0.5" />
          <line x1="188" y1="46" x2="200" y2="26" stroke={s} strokeWidth="2" strokeOpacity="0.5" />
        </>
      )}
      {shape === 'square' && (
        <>
          <rect x="10" y="30" width="76" height="64" rx="6" fill={fill} fillOpacity="0.18" stroke={s} strokeWidth="2.5" strokeOpacity="0.8" />
          <rect x="114" y="30" width="76" height="64" rx="6" fill={fill} fillOpacity="0.18" stroke={s} strokeWidth="2.5" strokeOpacity="0.8" />
          <line x1="86" y1="62" x2="114" y2="62" stroke={s} strokeWidth="2.5" strokeOpacity="0.6" />
          <line x1="10" y1="46" x2="0" y2="26" stroke={s} strokeWidth="2" strokeOpacity="0.5" />
          <line x1="190" y1="46" x2="200" y2="26" stroke={s} strokeWidth="2" strokeOpacity="0.5" />
        </>
      )}
      {shape === 'wayfarer' && (
        <>
          <path d="M10 42 L80 34 L86 78 L12 90 Z" fill={fill} fillOpacity="0.18" stroke={s} strokeWidth="2.5" strokeOpacity="0.8" />
          <path d="M120 34 L190 42 L188 90 L114 78 Z" fill={fill} fillOpacity="0.18" stroke={s} strokeWidth="2.5" strokeOpacity="0.8" />
          <line x1="86" y1="58" x2="114" y2="58" stroke={s} strokeWidth="2.5" strokeOpacity="0.6" />
          <line x1="10" y1="42" x2="0" y2="26" stroke={s} strokeWidth="2" strokeOpacity="0.5" />
          <line x1="190" y1="42" x2="200" y2="26" stroke={s} strokeWidth="2" strokeOpacity="0.5" />
        </>
      )}
      {shape !== 'round' && shape !== 'square' && shape !== 'wayfarer' && (
        <>
          <path d="M10 38 Q52 20 86 42 L80 90 Q52 102 10 80 Z" fill={fill} fillOpacity="0.18" stroke={s} strokeWidth="2.5" strokeOpacity="0.8" />
          <path d="M190 38 Q148 20 114 42 L120 90 Q148 102 190 80 Z" fill={fill} fillOpacity="0.18" stroke={s} strokeWidth="2.5" strokeOpacity="0.8" />
          <line x1="86" y1="62" x2="114" y2="62" stroke={s} strokeWidth="2.5" strokeOpacity="0.6" />
          <line x1="10" y1="38" x2="0" y2="22" stroke={s} strokeWidth="2" strokeOpacity="0.5" />
          <line x1="190" y1="38" x2="200" y2="22" stroke={s} strokeWidth="2" strokeOpacity="0.5" />
        </>
      )}
    </svg>
  );
}

// ─── Products list + editor ──────────────────────────────────────
interface ProductsEditorProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

function ProductsEditor({ products, setProducts }: ProductsEditorProps) {
  const [editIdx, setEditIdx] = useState<number | null>(null); // null=list, -1=new

  if (editIdx !== null) {
    const isNew = editIdx === -1;
    const product = isNew ? emptyProduct() : JSON.parse(JSON.stringify(products[editIdx]));
    return (
      <ProductForm
        key={editIdx}
        initialProduct={product}
        isNew={isNew}
        onSave={(p) => {
          if (isNew) {
            setProducts(prev => [...prev, p]);
          } else {
            setProducts(prev => prev.map((x, i) => i === editIdx ? p : x));
          }
          setEditIdx(null);
        }}
        onDelete={() => {
          setProducts(prev => prev.filter((_, i) => i !== editIdx));
          setEditIdx(null);
        }}
        onBack={() => setEditIdx(null)}
      />
    );
  }

  return (
    <Section title={`All Products (${products.length})`}>
      <div className="prod-list">
        {products.map((p, i) => (
          <div key={p.id || i} className="prod-row">
            <div className="prod-row-thumb">
              <MiniSVG shape={p.shape} color={p.colors[0]?.hex || '#0D9DA8'} />
            </div>
            <div className="prod-row-info">
              <div className="prod-row-name">{p.name.en || '(unnamed)'}</div>
              <div className="prod-row-ref">{p.ref}</div>
            </div>
            {p.badge && <span className="prod-row-badge">{p.badge}</span>}
            <div className="prod-row-actions">
              <button className="prod-edit-btn" onClick={() => setEditIdx(i)}>Edit</button>
              <button className="prod-del-btn" onClick={() => {
                if (confirm(`Delete "${p.name.en || 'this product'}"?`)) {
                  setProducts(prev => prev.filter((_, j) => j !== i));
                }
              }}>×</button>
            </div>
          </div>
        ))}
        <button className="prod-add-btn" onClick={() => setEditIdx(-1)}>
          + Add New Product
        </button>
      </div>
    </Section>
  );
}

function ProductForm({
  initialProduct,
  isNew,
  onSave,
  onDelete,
  onBack,
}: {
  initialProduct: Product;
  isNew: boolean;
  onSave: (p: Product) => void;
  onDelete: () => void;
  onBack: () => void;
}) {
  const [p, setP] = useState<Product>(() => JSON.parse(JSON.stringify(initialProduct)));
  const [contentLang, setContentLang] = useState<'en' | 'fr' | 'ar'>('en');

  const set = (key: keyof Product, val: unknown) =>
    setP(prev => ({ ...prev, [key]: val }));

  const handleSave = () => {
    const id = p.id.trim() ||
      (p.name.en || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    onSave({ ...p, id });
  };

  const SHAPE_OPTIONS: FrameShape[] = ['round', 'square', 'wayfarer', 'aviator'];
  const TAG_OPTIONS = ['optical', 'sunglasses', 'womens', 'mens'] as const;
  const CONTENT_LANGS = [
    { code: 'en' as const, label: 'English' },
    { code: 'fr' as const, label: 'Français' },
    { code: 'ar' as const, label: 'العربية' },
  ];

  return (
    <>
      {/* Form header */}
      <div className="prod-form-header">
        <button className="prod-back-btn" onClick={onBack}>← Back</button>
        <span className="prod-form-title">{isNew ? 'New Product' : (p.name.en || 'Edit Product')}</span>
      </div>

      {/* Basic info */}
      <Section title="Basic Info">
        <div className="af-grid-2">
          <div className="af-field">
            <label className="af-label">ID / Slug</label>
            <input className="af-input" value={p.id} placeholder="auto-generated"
              onChange={e => set('id', e.target.value)} />
          </div>
          <div className="af-field">
            <label className="af-label">Reference</label>
            <input className="af-input" value={p.ref} placeholder="DV-OPT-2401"
              onChange={e => set('ref', e.target.value)} />
          </div>
          <div className="af-field">
            <label className="af-label">Frame Shape</label>
            <select className="af-input" value={p.shape}
              onChange={e => set('shape', e.target.value as FrameShape)}>
              {SHAPE_OPTIONS.map(s => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="af-field">
            <label className="af-label">Badge (optional)</label>
            <input className="af-input" value={p.badge || ''} placeholder="New, New 2025, etc."
              onChange={e => set('badge', e.target.value || null)} />
          </div>
          <div className="af-field">
            <label className="af-label">Retail Price</label>
            <input className="af-input" value={p.price} placeholder="240.00 TND"
              onChange={e => set('price', e.target.value)} />
          </div>
          <div className="af-field">
            <label className="af-label">Wholesale Price (B2B)</label>
            <input className="af-input" value={p.wholesalePrice} placeholder="48.00 TND"
              onChange={e => set('wholesalePrice', e.target.value)} />
          </div>
          <div className="af-field">
            <label className="af-label">Card Background Colour</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="color" className="af-input" value={p.cardBg} style={{ width: 48, padding: 2 }}
                onChange={e => set('cardBg', e.target.value)} />
              <input className="af-input" value={p.cardBg} style={{ flex: 1 }}
                onChange={e => set('cardBg', e.target.value)} />
            </div>
          </div>
        </div>
        <div className="af-field">
          <label className="af-label">Filter Tags</label>
          <div className="prod-tags">
            {TAG_OPTIONS.map(tag => (
              <label key={tag} className="prod-tag-label">
                <input type="checkbox"
                  checked={(p.filterTags as string[]).includes(tag)}
                  onChange={e => set('filterTags',
                    e.target.checked
                      ? [...p.filterTags, tag]
                      : p.filterTags.filter(t => t !== tag)
                  )}
                />
                {tag}
              </label>
            ))}
          </div>
        </div>
      </Section>

      {/* Images */}
      <Section title="Product Images (URL — leave empty to use SVG illustration)">
        <div className="af-array">
          {p.images.map((url, i) => (
            <div key={i} className="prod-color-item">
              <input className="af-input" value={url} placeholder="https://..."
                style={{ flex: 1 }}
                onChange={e => set('images', p.images.map((u, j) => j === i ? e.target.value : u))} />
              <button className="prod-rm-btn"
                onClick={() => set('images', p.images.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}
        </div>
        <button className="prod-add-item-btn" onClick={() => set('images', [...p.images, ''])}>
          + Add Image URL
        </button>
      </Section>

      {/* Colors */}
      <Section title="Colors">
        <div className="af-array">
          {p.colors.map((c, i) => (
            <div key={i} className="prod-color-item">
              <div className="prod-color-preview" style={{ background: c.hex }} />
              <input className="af-input" value={c.label} placeholder="Color name" style={{ flex: 1 }}
                onChange={e => set('colors', p.colors.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} />
              <input type="color" className="af-input" value={c.hex} style={{ width: 48, padding: 2 }}
                onChange={e => set('colors', p.colors.map((x, j) => j === i ? { ...x, hex: e.target.value } : x))} />
              <input className="af-input prod-color-hex" value={c.hex} placeholder="#0D9DA8"
                onChange={e => set('colors', p.colors.map((x, j) => j === i ? { ...x, hex: e.target.value } : x))} />
              <button className="prod-rm-btn"
                onClick={() => set('colors', p.colors.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}
        </div>
        <button className="prod-add-item-btn"
          onClick={() => set('colors', [...p.colors, { label: '', hex: '#0D9DA8' }])}>
          + Add Color
        </button>
      </Section>

      {/* Sizes */}
      <Section title="Sizes">
        <div className="af-array">
          {p.sizes.map((s, i) => (
            <div key={i} className="prod-color-item">
              <input className="af-input" value={s} placeholder="49 MM" style={{ flex: 1 }}
                onChange={e => set('sizes', p.sizes.map((x, j) => j === i ? e.target.value : x))} />
              <button className="prod-rm-btn"
                onClick={() => set('sizes', p.sizes.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}
        </div>
        <button className="prod-add-item-btn" onClick={() => set('sizes', [...p.sizes, ''])}>
          + Add Size
        </button>
      </Section>

      {/* Multilingual content */}
      <Section title="Product Content">
        <div className="prod-lang-tabs">
          {CONTENT_LANGS.map(l => (
            <button key={l.code}
              className={`prod-lang-tab ${contentLang === l.code ? 'active' : ''}`}
              onClick={() => setContentLang(l.code)}>
              {l.label}
            </button>
          ))}
        </div>
        <div className="af-field">
          <label className="af-label">Name</label>
          <input className="af-input" value={p.name[contentLang]}
            onChange={e => set('name', { ...p.name, [contentLang]: e.target.value })} />
        </div>
        <div className="af-field">
          <label className="af-label">Category</label>
          <input className="af-input" value={p.category[contentLang]}
            onChange={e => set('category', { ...p.category, [contentLang]: e.target.value })} />
        </div>
        <div className="af-field">
          <label className="af-label">Description</label>
          <textarea className="af-input af-textarea" rows={4} value={p.description[contentLang]}
            onChange={e => set('description', { ...p.description, [contentLang]: e.target.value })} />
        </div>
      </Section>

      {/* Save / Delete */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 32 }}>
        <button className="prod-save-btn" onClick={handleSave}>Save Product</button>
        {!isNew && (
          <button className="prod-del-product-btn"
            onClick={() => { if (confirm(`Delete "${p.name.en || 'this product'}"?`)) onDelete(); }}>
            Delete Product
          </button>
        )}
      </div>
    </>
  );
}
