import { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Clock,
  FileSearch,
  FileText,
  Fingerprint,
  Home,
  Menu,
  Search,
  ShieldCheck,
  SunMoon,
  X,
} from "lucide-react";
import NavbarAccountAction from "./NavbarAccountAction";
import "./MurderCasesPage.css";

const MURDER_CASE_OPTIONS = [
  {
    id: "murder-1",
    title: "Murder 1",
    description:
      "Investigate Case 1 homicide at H.No. 4-12/3 — complete FIR registration, 9-stage Scene of Crime examination, inquest, and FSL forwarding.",
    icon: FileSearch,
    color: "card-blue",
    available: true,
  },
  {
    id: "murder-2",
    title: "Murder 2",
    description:
      "Multi-scene homicide investigation case study focusing on forensic evidence correlation, suspect tracking, and field reconstruction.",
    icon: ClipboardCheck,
    color: "card-gold",
    available: false,
  },
  {
    id: "murder-3",
    title: "Murder 3",
    description:
      "Complex circumstantial homicide investigation covering digital call-record analysis, CCTV verification, and charge-sheet preparation.",
    icon: Fingerprint,
    color: "card-purple",
    available: false,
  },
];

function MurderCasesPage({
  onBack,
  onSelectMurder1,
  onNavigateToFIR,
  authUser,
  authToken,
  dark = false,
  onToggleDark,
  onOpenProfile,
  onOpenAuth,
  onOpenAdminLogin,
  onOpenAdminDashboard,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [comingSoonCase, setComingSoonCase] = useState("");

  const handleCardAction = (caseItem) => {
    if (caseItem.available) {
      setComingSoonCase("");
      onSelectMurder1?.();
      return;
    }
    setComingSoonCase(caseItem.title);
  };

  return (
    <div className={`murder-website ${dark ? "dark-mode" : ""}`}>
      {/* TOP HEADER */}
      <header className="top-header">
        <div className="brand-section">
          <div className="government-logo">
            <img src="/emblem.svg" alt="Government Emblem" />
          </div>

          <div className="academy-logo">
            <img src="/svpnpaLogo.svg" alt="SVPNPA Logo" />
          </div>

          <div className="academy-title">
            <span>गृह मंत्रालय</span>
            <h2>सरदार वल्लभभाई पटेल</h2>
            <h2>राष्ट्रीय पुलिस अकादमी</h2>
            <p>Sardar Vallabhbhai Patel National Police Academy</p>
          </div>
        </div>

        <div className="header-tools">
          <form className="search-box" onSubmit={(e) => e.preventDefault()}>
            <input type="search" placeholder="Search..." />
            <button type="submit" aria-label="Search">
              <Search size={19} />
            </button>
          </form>

          <button
            className="tool-btn"
            type="button"
            onClick={onToggleDark}
            title="Toggle Theme"
            aria-label="Toggle Theme"
          >
            <SunMoon size={18} />
          </button>

          <select
            className="language-select"
            defaultValue="English"
            aria-label="Language"
          >
            <option value="English">English</option>
            <option value="Hindi">हिन्दी</option>
          </select>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </header>

      {/* NAVBAR */}
      <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`}>
        <div className="nav-inner">
          <div className="nav-links">
            <a
              href="#home"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                setMenuOpen(false);
                onBack?.();
              }}
            >
              <Home size={17} />
              <span>Home</span>
            </a>

            <a
              href="#about"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                setMenuOpen(false);
                onBack?.();
              }}
            >
              <ShieldCheck size={17} />
              <span>About Academy</span>
            </a>

            <a
              href="#investigation"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                setMenuOpen(false);
                onBack?.();
              }}
            >
              <BookOpen size={17} />
              <span>Investigation</span>
            </a>

            <a
              href="#services"
              className="nav-link"
              onClick={(e) => {
                if (onNavigateToFIR) {
                  e.preventDefault();
                  setMenuOpen(false);
                  onNavigateToFIR();
                }
              }}
            >
              <FileText size={17} />
              <span>FIR Module</span>
            </a>
          </div>

          <NavbarAccountAction
            user={authUser}
            token={authToken}
            onOpenAuth={onOpenAuth}
            onOpenProfile={onOpenProfile}
            onOpenAdminLogin={onOpenAdminLogin}
            onOpenAdminDashboard={onOpenAdminDashboard}
            onLogout={onLogout}
          />
        </div>
      </nav>

      {/* MURDER CASE SELECTION SECTION */}
      <section className="fir-services murder-page">
        <div className="murder-cases-topbar">
          <button
            type="button"
            className="murder-cases-back-btn"
            onClick={() => onBack?.()}
          >
            <ArrowLeft size={16} />
            <span>Back to Investigation</span>
          </button>
        </div>

        <div className="services-heading">
          <span>MURDER INVESTIGATION</span>
          <h2>Murder Case Studies</h2>
          <p>
            Select a murder case study to begin your investigation training.
          </p>
        </div>

        {comingSoonCase && (
          <div className="murder-coming-soon-banner" role="status">
            <Clock size={18} />
            <span>
              <strong>{comingSoonCase} — Coming Soon.</strong> This case study
              training module is currently under development. Please select{" "}
              <strong>Murder 1</strong> to continue training.
            </span>
          </div>
        )}

        <div className="murder-options-grid murder-cases-grid">
          {MURDER_CASE_OPTIONS.map((caseItem) => {
            const Icon = caseItem.icon;

            return (
              <div
                className={`service-card ${caseItem.color} murder-case-card`}
                key={caseItem.id}
                onClick={() => handleCardAction(caseItem)}
                style={{ cursor: "pointer" }}
              >
                <div className="service-icon">
                  <Icon size={44} strokeWidth={1.7} />
                </div>

                <div className="murder-case-title-row">
                  <h3>{caseItem.title}</h3>
                  {!caseItem.available && (
                    <span className="murder-case-soon-badge">Coming Soon</span>
                  )}
                </div>

                <p>{caseItem.description}</p>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCardAction(caseItem);
                  }}
                  className="murder-explore-btn"
                >
                  Explore Case Study →
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default MurderCasesPage;
