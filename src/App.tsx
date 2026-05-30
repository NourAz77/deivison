import { useState } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider, useLang } from "./context/LanguageContext";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Collections from "./components/Collections";
import B2BCTA from "./components/B2BCTA";
import Footer from "./components/Footer";
import B2BModal from "./components/B2BModal";
import ProductPage from "./components/ProductPage";
import AdminPanel from "./admin/AdminPanel";

function AppInner() {
  const [page, setPage] = useState("home");
  const [modalOpen, setModalOpen] = useState(false);
  const [isB2B, setIsB2B] = useState(false);
  const [productId, setProductId] = useState<string | null>(null);
  const { t } = useLang();

  const handleViewProduct = (id: string) => {
    setProductId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackFromProduct = () => {
    setProductId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {isB2B && (
        <div className="b2b-bar">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
          >
            <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <span>
            {t.b2bBar.text}
            <strong>{t.b2bBar.boldPart}</strong>
          </span>
          <button className="b2b-logout" onClick={() => setIsB2B(false)}>
            {t.b2bBar.logout}
          </button>
        </div>
      )}

      <Navbar onOpenModal={() => setModalOpen(true)} onNavigate={(p) => { setPage(p); setProductId(null); }} />

      {/* Product detail page */}
      {productId && (
        <main>
          <ProductPage
            productId={productId}
            onBack={handleBackFromProduct}
            isB2B={isB2B}
            onOpenModal={() => setModalOpen(true)}
          />
          <Footer />
        </main>
      )}

      {/* Home page */}
      {!productId && page === "home" && (
        <main>
          <Hero onNavigate={setPage} onOpenModal={() => setModalOpen(true)} />
          <About />
          <Collections
            onOpenModal={() => setModalOpen(true)}
            isB2B={isB2B}
            onViewProduct={handleViewProduct}
          />
          <B2BCTA onOpenModal={() => setModalOpen(true)} />
          <Footer />
        </main>
      )}

      {/* Collections page */}
      {!productId && page === "collections" && (
        <main>
          <div className="page-hero">
            <div className="page-hero-bg" />
            <div className="page-hero-content">
              <div className="colpage-eyebrow">{t.collections.eyebrow}</div>
              <h1 className="colpage-title">
                {t.collections.title}
                <em>{t.collections.titleAccent}</em>
              </h1>
            </div>
          </div>
          <Collections
            onOpenModal={() => setModalOpen(true)}
            isB2B={isB2B}
            onViewProduct={handleViewProduct}
          />
          <Footer />
        </main>
      )}

      <B2BModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onLogin={() => setIsB2B(true)}
      />
    </>
  );
}

export default function App() {
  const isAdmin = window.location.pathname === "/admin";

  if (isAdmin) {
    return <AdminPanel />;
  }

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppInner />
      </LanguageProvider>
    </ThemeProvider>
  );
}
