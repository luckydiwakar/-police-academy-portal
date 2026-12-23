
import { useState } from "react";

import {
  FileText,
  ClipboardList,
  Building2,
  FileSearch,
  ShieldCheck,
  Camera,
  Users,
  Fingerprint,
  BookOpen,
  Menu,
  X,
  Home,
  Search,
  SunMoon,
} from "lucide-react";
import { ArrowLeft } from "lucide-react";
import "./MurderCasesPage.css";
import NavbarAccountAction from "./NavbarAccountAction";

function MurderPage({
  onBack,
  onBackToCases,
  setActivePage,
  onNavigateToFIR,
  authUser,
  authToken,
  onOpenProfile,
  onOpenAuth,
  onOpenAdminLogin,
  onOpenAdminDashboard,
  onLogout,
}) {

  const [menuOpen, setMenuOpen] = useState(false);

  const options = [
    {
      title: "FIR",
      description: "Watch FIR training video, complete the FIR quiz, and register Murder FIR records.",
      icon: FileText,
      page: "murder-fir",
      color: "card-blue"
    },
    {
      title: "SOC",
      description: "Open Scene of Crime Case 1 assessment (Stages 1–9, Q1–Q16).",
      icon: ClipboardList,
      page: "murder-soc",
      color: "card-gold"
    },
    {
      title: "Police Station",
      description: "Explore Police Station investigation details.",
      icon: Building2,
      page: "murder-police-station",
      color: "card-purple"
    },
    {
      title: "Investigation",
      description: "Study the murder investigation process.",
      icon: FileSearch,
      page: "murder-investigation",
      color: "card-green"
    },
    {
      title: "Search & Seizure",
      description: "Explore evidence collection procedures.",
      icon: ShieldCheck,
      page: "murder-evidence",
      color: "card-blue"
    },
    {
      title: "Witness Examination",
      description: "View witness examination details.",
      icon: Camera,
      page: "murder-witness-examination",
      color: "card-gold"
    },
    {
      title: "Witness Statements",
      description: "Study witness statements and details.",
      icon: Users,
      page: "murder-witness",
      color: "card-purple"
    },
    {
      title: "Forensic Reports",
      description: "Explore forensic investigation reports.",
      icon: Fingerprint,
      page: "murder-forensic",
      color: "card-green"
    },
    {
      title: "Case Study",
      description: "Explore the complete murder case study.",
      icon: BookOpen,
      page: "murder-case-study",
      color: "card-blue"
    }
  ];

  return (
    <div className="murder-website">

      {/* HEADER WITH GOVERNMENT LOGOS */}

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
            <p>
              Sardar Vallabhbhai Patel National Police Academy
            </p>
          </div>

        </div>

        <div className="header-tools">

          <form
            className="search-box"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="search"
              placeholder="Search..."
            />

            <button type="submit">
              <Search size={19} />
            </button>
          </form>

          <button className="tool-btn" type="button">
            <SunMoon size={18} />
          </button>

          <select className="language-select" defaultValue="English">
            <option value="English">English</option>
            <option value="Hindi">हिन्दी</option>
          </select>

        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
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
                onBack();
              }}
            >
              <Home size={17} />
              <span>Home</span>
            </a>

            <a href="#about" className="nav-link">
              <ShieldCheck size={17} />
              <span>About Academy</span>
            </a>

            <a href="#investigation" className="nav-link">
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

      {/* MURDER CASE STUDY SECTION */}

      <section className="fir-services murder-page">
        <div className="murder-cases-topbar">
          <button
            type="button"
            className="murder-cases-back-btn"
            onClick={() => (onBackToCases ? onBackToCases() : onBack?.())}
          >
            <ArrowLeft size={16} />
            <span>Back to Murder Case Studies</span>
          </button>
        </div>

        <div className="services-heading">

          <span>MURDER CASE STUDY</span>

          <h2>Murder Investigation</h2>

          <p>
            Select an option below to explore the
            Murder case study modules.
          </p>

        </div>

        {/* NINE CARDS */}

        <div className="murder-options-grid">

          {options.map((item) => {

            const Icon = item.icon;

            return (

              <div
                className={`service-card ${item.color}`}
                key={item.page}
              >

                <div className="service-icon">
                  <Icon size={46} strokeWidth={1.7} />
                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                <button
                  type="button"
                  onClick={() => setActivePage(item.page)}
                  className="murder-explore-btn"
                >
                  Explore →
                </button>

              </div>

            );

          })}

        </div>

      </section>

    </div>
  );
}

export default MurderPage;
