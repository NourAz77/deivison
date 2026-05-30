import { useLang } from "../context/LanguageContext";

// social icons as inline SVGs since lucide-react doesn't export brand icons
const SocialIcons = [
  <svg
    key="ig"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>,
  <svg
    key="li"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
  >
    <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>,
  <svg
    key="tw"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
  >
    <path d="M4 4l16 16M4 20L20 4" />
  </svg>,
];

export default function Footer() {
  const { t } = useLang();
  const cols = [
    t.footer.cols.collections,
    t.footer.cols.company,
    t.footer.cols.support,
  ];

  return (
    <footer id="contact">
      <div className="footer-grid">
        {/* Brand */}
        <div className="footer-brand">
          <span className="footer-logo">
            Di<em>Vision</em>
          </span>
          <p className="footer-desc">{t.footer.desc}</p>
          <div className="footer-social">
            {SocialIcons.map((icon, i) => (
              <button key={i} className="social-btn" aria-label="social">
                {icon}
              </button>
            ))}
          </div>

          {/* Newsletter */}
          <div className="nl-wrap">
            <div className="nl-label">{t.footer.newsletter}</div>
            <form className="nl-form" onSubmit={(e) => e.preventDefault()}>
              <input
                className="nl-input"
                type="email"
                placeholder={t.footer.newsletterPlaceholder}
              />
              <button className="nl-btn" type="submit">
                →
              </button>
            </form>
          </div>
        </div>

        {/* Link columns */}
        {cols.map((col) => (
          <div key={col.title} className="footer-col">
            <div className="footer-col-title">{col.title}</div>
            <ul className="footer-links">
              {col.links.map((link) => (
                <li key={link}>
                  <a href="#">{link}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="footer-bottom">
        <span>{t.footer.copyright}</span>
        <div className="footer-bottom-links">
          {t.footer.legal.map((item) => (
            <a key={item} href="#">
              {item}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
