import { useState, useRef } from "react";
import {
  Play, Search, FileText, ChevronRight,
  ShieldCheck, Lock, Menu, X, SunMoon, Home, BookOpen,
  ArrowLeft, CheckCircle, Clock, Sparkles, Video,
  GraduationCap, PlayCircle, Languages
} from "lucide-react";

import NavbarAccountAction from "./NavbarAccountAction";
import "./TrainingVideo.css";

const laws = {
  All: [
    {
      law: "BNS", section: "101", title: "Murder",
      desc: "Defines murder and culpable homicide not amounting to murder under the Bharatiya Nyaya Sanhita.",
      keyPoint: "Requires proof of intention or bodily injury sufficient in ordinary course of nature to cause death."
    },
    {
      law: "BNS", section: "103", title: "Punishment for Murder",
      desc: "Specifies punishment of death or imprisonment for life, and liability to fine for whoever commits murder.",
      keyPoint: "Cognizable, non-bailable, and exclusively triable by Court of Session."
    },
    {
      law: "BNSS", section: "173", title: "Information in Cognizable Cases (FIR)",
      desc: "Mandates prompt recording of First Information Report in cognizable offenses.",
      keyPoint: "Copy of FIR must be provided to the informant free of cost immediately."
    },
    {
      law: "BNSS", section: "176", title: "Investigation Procedure",
      desc: "Outlines statutory duties of police officers during investigation.",
      keyPoint: "Forensic team inspection is mandatory for specified serious offences."
    },
    {
      law: "BSA", section: "3", title: "Evidence & Facts in Issue",
      desc: "Governs admissibility of oral, documentary, and electronic evidence.",
      keyPoint: "Chain of custody and seizure memo integrity are important."
    },
    {
      law: "BSA", section: "63", title: "Electronic Records & Certificates",
      desc: "Procedures for admissibility of digital evidence.",
      keyPoint: "Requires the prescribed certificate for electronic records."
    },
    {
      law: "POCSO", section: "19", title: "Mandatory Reporting of Child Offences",
      desc: "Legal obligation to report knowledge of offences against children.",
      keyPoint: "Statutory reporting requirements apply."
    }
  ],

  BNS: [
    {
      law: "BNS", section: "101", title: "Murder",
      desc: "Defines murder and culpable homicide not amounting to murder under the Bharatiya Nyaya Sanhita.",
      keyPoint: "Requires proof of intention or bodily injury sufficient in ordinary course of nature to cause death."
    },
    {
      law: "BNS", section: "103", title: "Punishment for Murder",
      desc: "Specifies punishment of death or imprisonment for life, and liability to fine for whoever commits murder.",
      keyPoint: "Cognizable, non-bailable, and exclusively triable by Court of Session."
    }
  ],

  BNSS: [
    {
      law: "BNSS", section: "173", title: "Information in Cognizable Cases (FIR)",
      desc: "Mandates prompt recording of First Information Report in cognizable offenses.",
      keyPoint: "Copy of FIR must be provided to the informant free of cost immediately."
    },
    {
      law: "BNSS", section: "176", title: "Investigation Procedure",
      desc: "Outlines statutory duties of police officers during investigation.",
      keyPoint: "Forensic team inspection is mandatory for specified serious offences."
    }
  ],

  BSA: [
    {
      law: "BSA", section: "3", title: "Evidence & Facts in Issue",
      desc: "Governs admissibility of oral, documentary, and electronic evidence.",
      keyPoint: "Chain of custody and seizure memo integrity are important."
    },
    {
      law: "BSA", section: "63", title: "Electronic Records & Certificates",
      desc: "Procedures for admissibility of digital evidence.",
      keyPoint: "Requires the prescribed certificate for electronic records."
    }
  ],

  POCSO: [
    {
      law: "POCSO", section: "19", title: "Mandatory Reporting of Child Offences",
      desc: "Legal obligation to report knowledge of offences against children.",
      keyPoint: "Statutory reporting requirements apply."
    }
  ]
};

const videoData = [
  {
    id: 1,
    title: "Investigation Training - Part 1",
    subtitle: "Introduction to Investigation",
    description: "Learn the fundamentals of police investigation and initial procedures.",
    src: "/videos/investigation.mp4",
    number: "01",
    category: "BASIC TRAINING",
    color: "blue"
  },
  {
    id: 2,
    title: "Investigation Training - Part 2",
    subtitle: "Crime Scene Investigation",
    description: "Understand crime scene protection, documentation and examination.",
    src: "/videos/investigation2.mp4",
    number: "02",
    category: "FIELD INVESTIGATION",
    color: "gold"
  },
  {
    id: 3,
    title: "Investigation Training - Part 3",
    subtitle: "Evidence Collection",
    description: "Learn evidence identification, collection, preservation and handling.",
    src: "/videos/investigation3.mp4",
    number: "03",
    category: "FORENSIC TRAINING",
    color: "green"
  },
  {
    id: 4,
    title: "Investigation Training - Part 4",
    subtitle: "Advanced Investigation",
    description: "Explore practical investigation methods and case documentation.",
    src: "/videos/investigation4.mp4",
    number: "04",
    category: "ADVANCED TRAINING",
    color: "purple"
  }
];

const sampleTranscripts = {
  English: [
    {
      time: "00:00",
      text: "Welcome to the SVPNPA Police Investigation Training Module. In this case study, we examine standard operating procedures required at the scene of crime."
    },
    {
      time: "00:25",
      text: "First responding officers must promptly secure the perimeter, establish a single entry-exit point, and prevent contamination of physical evidence."
    },
    {
      time: "00:55",
      text: "Under Section 176 of BNSS, forensic team examination is required in specified cases. Photographers and videographers must document the scene prior to exhibit collection."
    },
    {
      time: "01:25",
      text: "Seizure memos must be prepared at the scene, ensuring an unbroken chain of custody for all seized material."
    }
  ],

  Hindi: [
    {
      time: "00:00",
      text: "सरदार वल्लभभाई पटेल राष्ट्रीय पुलिस अकादमी के जांच प्रशिक्षण मॉड्यूल में आपका स्वागत है। इस केस स्टडी में हम अपराध स्थल पर आवश्यक मानक संचालन प्रक्रियाओं का अध्ययन करेंगे।"
    },
    {
      time: "00:25",
      text: "प्रथम प्रतिक्रिया अधिकारी को तुरंत अपराध स्थल की घेराबंदी करनी चाहिए और भौतिक साक्ष्यों के संदूषण को रोकना चाहिए।"
    },
    {
      time: "00:55",
      text: "बीएनएसएस की धारा 176 के तहत निर्धारित मामलों में फोरेंसिक टीम द्वारा निरीक्षण आवश्यक है। साक्ष्य संग्रह से पहले वीडियोग्राफी और फोटोग्राफी की जानी चाहिए।"
    },
    {
      time: "01:25",
      text: "जब्त सामग्री की सुरक्षा श्रृंखला को बनाए रखने के लिए मौके पर ही जब्ती मेमो तैयार किया जाना चाहिए।"
    }
  ]
};

function TrainingVideo({
  topic = "Murder Investigation",
  videoUrl = "/videos/investigation.mp4",
  onNext,
  onBack,
  onNavigateToFIR,
  nextTitle = "Next Step: SOC Case 1 Assessment",
  nextLockedText = "Complete at least 80% of this video lecture to unlock the SOC Case 1 assessment.",
  nextUnlockedText = "Great job! You have completed the 80% learning threshold. You can now open the SOC Case 1 assessment.",
  nextUnlockedButtonLabel = "Start SOC Quiz",
  nextLockedButtonLabel = "Quiz Locked",
  statusUnlockedLabel = "Quiz Unlocked",
  unlockTargetLabel = "Quiz",
  authUser,
  authToken,
  onOpenProfile,
  onOpenAuth,
  onOpenAdminLogin,
  onOpenAdminDashboard,
  onLogout,
}) {
  const videoRef = useRef(null);

  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [headerSearch, setHeaderSearch] = useState("");
  const [selectedLaw, setSelectedLaw] = useState(laws.All[0]);
  const [language, setLanguage] = useState("English");
  const [translationLanguage, setTranslationLanguage] = useState("English");
  const [translationMessage, setTranslationMessage] = useState("");
  const [progressData, setProgressData] = useState({});
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState(
    videoData.find(v => v.src === videoUrl) || videoData[0]
  );

  const navItems = [
    { name: "Home", icon: Home, link: "/" },
    { name: "About Academy", icon: ShieldCheck, link: "#about" },
    { name: "Investigation", icon: BookOpen, link: "#investigation" },
    { name: "FIR Module", icon: FileText, link: "#services" },
  ];

  const watched = progressData[activeVideo.id] || 0;
  const isUnlocked = watched >= 80;

  const completedCount = videoData.filter(
    video => (progressData[video.id] || 0) >= 80
  ).length;

  const overallProgress = Math.round(
    videoData.reduce(
      (total, video) => total + (progressData[video.id] || 0),
      0
    ) / videoData.length
  );

  const lawTabs = ["Translator", ...Object.keys(laws)];

  const handleLawTabChange = tab => {
    setActiveTab(tab);
    setSearch("");
    setTranslationMessage("");
    if (tab === "Translator") {
      setSelectedLaw(null);
    } else {
      setSelectedLaw(laws[tab][0] || null);
    }
  };

  const handleStartTranslation = () => {
    setTranslationMessage(
      "Live translation is not connected yet. A speech-to-text and translation API must be connected to translate the actual video audio."
    );
  };

  const filteredLaws = (laws[activeTab] || []).filter(item =>
    `${item.law} ${item.section} ${item.title} ${item.desc}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatSeconds = sec => {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleTimeUpdate = e => {
    const video = e.currentTarget;

    if (video.duration && Number.isFinite(video.duration)) {
      setCurrentTime(video.currentTime);
      setDuration(video.duration);
      const percentage = Math.min(
        100,
        (video.currentTime / video.duration) * 100
      );

      setProgressData(prev => ({
        ...prev,
        [activeVideo.id]: Math.max(
          prev[activeVideo.id] || 0,
          percentage
        )
      }));
    }
  };

  const handleLoadedMetadata = e => {
    setDuration(e.currentTarget.duration || 0);
  };

  const selectVideo = (video) => {
    setActiveVideo(video);
    setCurrentTime(0);
    setDuration(0);

    setTimeout(() => {
      document.querySelector(".main-player-card")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      setTimeout(() => {
        videoRef.current?.play().catch(() => {
          console.log("Video playback could not start");
        });
      }, 500);
    }, 100);
  };

  const handleHeaderSearch = e => {
    e.preventDefault();

    if (headerSearch.trim()) {
      setSearch(headerSearch);
      document.querySelector(".legal-panel")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  };

  const jumpToTime = timeStr => {
    if (!videoRef.current) return;

    const parts = timeStr.split(":");

    if (parts.length === 2) {
      const targetSec =
        parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);

      videoRef.current.currentTime = targetSec;
      videoRef.current.play()?.catch(() => { });
    }
  };

  return (
    <div className={`website murder-website ${dark ? "dark-mode" : ""}`}>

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
          <form className="search-box" onSubmit={handleHeaderSearch}>
            <input
              type="search"
              placeholder="Search..."
              value={headerSearch}
              onChange={e => setHeaderSearch(e.target.value)}
            />
            <button type="submit" aria-label="Search">
              <Search size={19} />
            </button>
          </form>

          <button
            type="button"
            className="tool-btn"
            onClick={() => setDark(!dark)}
            title="Toggle Theme"
          >
            <SunMoon size={18} />
          </button>

          <select
            className="language-select"
            value={language}
            onChange={e => setLanguage(e.target.value)}
          >
            <option value="English">English</option>
            <option value="Hindi">हिन्दी</option>
          </select>
        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </header>

      <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`}>
        <div className="nav-inner">
          <div className="nav-links">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (<a
                href={item.link}
                key={item.name}
                className="nav-link"
                onClick={(e) => {
                  if (item.name === "Home" || item.name === "Investigation") {
                    e.preventDefault();
                    setMenuOpen(false);
                    onBack?.();
                  } else if (item.name === "FIR Module") {
                    e.preventDefault();
                    setMenuOpen(false);
                    if (onNavigateToFIR) {
                      onNavigateToFIR();
                    } else {
                      onBack?.();
                    }
                  } else {
                    setMenuOpen(false);
                  }
                }}
              >
                <Icon size={17} />
                <span>{item.name}</span>
              </a>
              );
            })}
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

      <div className="training-page">
        <main className="training-main">

          <button type="button" onClick={onBack} className="training-back">
            <ArrowLeft size={18} />
            Back to Case Study
          </button>

          <div className="training-heading">
            <div>
              <span className="training-eyebrow">
                <GraduationCap size={16} /> {topic} · INVESTIGATION ACADEMY
              </span>
              <h1>Training Videos</h1>
              <p>Learn investigation procedures through guided training sessions.</p>
            </div>

            <span className={`training-status ${isUnlocked ? "unlocked" : ""}`}>
              {isUnlocked ? <CheckCircle size={16} /> : <Clock size={16} />}
              {isUnlocked
                ? statusUnlockedLabel
                : `In Progress · ${Math.floor(watched)}% / 80%`}
            </span>
          </div>

          {/* FOUR SEPARATE VIDEO CARDS */}

          <section className="video-library">
            <div className="library-heading">
              <div>
                <span className="training-eyebrow">YOUR LEARNING LIBRARY</span>
                <h2>Available Training Sessions</h2>
                <p>Select a video to start your training.</p>
              </div>

              <span className="video-count">
                <Video size={17} />
                {videoData.length} Videos
              </span>
            </div>

            <div className="video-card-grid">
              {videoData.map(video => {
                const videoProgress = progressData[video.id] || 0;
                const isActive = activeVideo.id === video.id;
                const isComplete = videoProgress >= 80;

                return (
                  <button
                    type="button"
                    key={video.id}
                    className={`training-video-card ${isActive ? "active-card" : ""}`}
                    onClick={() => selectVideo(video)}
                  >
                    <div className={`video-card-art ${video.color}`}>
                      <span className="video-number">{video.number}</span>
                      <div className="video-art-icon">
                        <PlayCircle size={48} strokeWidth={1.4} />
                      </div>
                      <span className="video-card-category">{video.category}</span>
                      <span className="video-play-label">
                        <Play size={13} fill="currentColor" /> WATCH VIDEO
                      </span>
                    </div>

                    <div className="video-card-content">
                      <div className="video-card-topline">
                        <span>LESSON {video.number}</span>
                        {isComplete ? (
                          <span className="card-completed">
                            <CheckCircle size={13} /> Completed
                          </span>
                        ) : isActive ? (
                          <span className="card-current">NOW PLAYING</span>
                        ) : (
                          <span className="card-duration">TRAINING</span>
                        )}
                      </div>

                      <h3>{video.subtitle}</h3>
                      <p>{video.description}</p>

                      <div className="card-progress-track">
                        <div
                          className="card-progress-fill"
                          style={{ width: `${videoProgress}%` }}
                        />
                      </div>

                      <div className="card-bottom">
                        <span>{Math.floor(videoProgress)}% watched</span>
                        <span className="card-open">
                          {isActive ? "Selected" : "Open Video"}
                          <ChevronRight size={15} />
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* COURSE OVERALL PROGRESS */}

          <div className="overall-progress-card">
            <div>
              <span className="training-eyebrow">LEARNING PROGRESS</span>
              <h3>Your Training Overview</h3>
              <p>{completedCount} of {videoData.length} lessons completed</p>
            </div>

            <div className="overall-progress-right">
              <strong>{overallProgress}%</strong>
              <div className="overall-track">
                <div style={{ width: `${overallProgress}%` }} />
              </div>
            </div>
          </div>

          {/* VIDEO PLAYER AND LAW LIBRARY */}

          <div className="training-layout">

            <section className="video-section">

              <div className="video-card main-player-card">
                <div className="video-title">
                  <div>
                    <Play size={18} color="#173d68" />
                    <strong>{activeVideo.title}</strong>
                  </div>
                  <span className="player-watched">
                    {Math.floor(watched)}% Watched
                  </span>
                </div>

                <div className="video-player-wrap">
                  <video
                    key={activeVideo.id}
                    ref={videoRef}
                    src={activeVideo.src}
                    controls
                    controlsList="nodownload"
                    playsInline
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={() => {
                      setProgressData(prev => ({
                        ...prev,
                        [activeVideo.id]: 100
                      }));
                    }}
                  >
                    Your browser does not support video playback.
                  </video>
                </div>

                <div className="watch-progress">
                  <div style={{ width: `${watched}%` }} />
                </div>

                <div className="video-footer">
                  <span>
                    <Clock size={15} />
                    {formatSeconds(currentTime)} / {formatSeconds(duration)}
                  </span>
                  <span>
                    {isUnlocked
                      ? "80% Requirement Met"
                      : `Need ${Math.max(0, 80 - Math.floor(watched))}% more to unlock ${unlockTargetLabel}`}
                  </span>
                </div>
              </div>

              {/* TRANSCRIPT */}

              {/* MODULE ACTION SECTION */}

              {typeof onNext === "function" ? (
                <div className={`next-section ${isUnlocked ? "quiz-ready" : ""}`}>
                  <div>
                    <div className="quiz-heading">
                      <Sparkles size={19} />
                      <strong>{nextTitle}</strong>
                    </div>

                    <p>
                      {isUnlocked ? nextUnlockedText : nextLockedText}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={onNext}
                  >
                    {isUnlocked ? (
                      <>
                        {nextUnlockedButtonLabel} <ChevronRight size={18} />
                      </>
                    ) : (
                      <>
                        <Lock size={16} />
                        {nextLockedButtonLabel}
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="next-section quiz-ready">
                  <div>
                    <div className="quiz-heading">
                      <CheckCircle size={19} />
                      <strong>Training Lecture Module: {topic}</strong>
                    </div>
                    <p>
                      Watch the training lecture and review the Statutory Law Library. All Case 1 Scene of Crime (Q1–Q16) questions are located in the SOC module.
                    </p>
                  </div>

                  <button type="button" onClick={onBack}>
                    Back to Case Study <ChevronRight size={18} />
                  </button>
                </div>
              )}

            </section>

            {/* STATUTORY LAW LIBRARY */}

            <aside className="legal-panel">
              <div className="legal-title">
                <div>
                  <BookOpen size={21} color="#173d68" />
                  <h3>Statutory Law Library</h3>
                </div>
                <span>ACTS & CODES</span>
              </div>

              <div className="law-tabs">
                {lawTabs.map(tab => (
                  <button
                    type="button"
                    key={tab}
                    className={activeTab === tab ? "active" : ""}
                    onClick={() => handleLawTabChange(tab)}
                  >
                    {tab === "Translator" && <Languages size={13} />}
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === "Translator" ? (
                <div className="translator-panel">
                  <div className="translator-heading">
                    <div className="translator-heading-icon">
                      <Languages size={22} />
                    </div>
                    <div>
                      <h4>Video Translator</h4>
                      <p>Convert spoken video content into text in your selected language.</p>
                    </div>
                  </div>

                  <label className="translator-label" htmlFor="translation-language">
                    Translate into
                  </label>
                  <select
                    id="translation-language"
                    className="translator-select"
                    value={translationLanguage}
                    onChange={e => {
                      setTranslationLanguage(e.target.value);
                      setTranslationMessage("");
                    }}
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Telugu">Telugu</option>
                  </select>

                  <div className="translator-info">
                    <span className="translator-info-dot" />
                    <div>
                      <strong>Translation service not connected</strong>
                      <p>
                        Your selected output language is {translationLanguage}. Connect a speech-to-text
                        and translation service to process the actual audio from the playing video.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="translator-start-btn"
                    onClick={handleStartTranslation}
                  >
                    <Languages size={17} />
                    Start Translation
                  </button>

                  {translationMessage && (
                    <p className="translator-message" role="status">{translationMessage}</p>
                  )}

                  <div className="translator-steps">
                    <strong>How it will work</strong>
                    <ol>
                      <li>Play the training video.</li>
                      <li>Speech is converted into text.</li>
                      <li>Text is translated into the selected language.</li>
                      <li>Translated text appears in the output area.</li>
                    </ol>
                  </div>

                  <div className="translator-output">
                    <div className="translator-output-title">
                      <FileText size={17} />
                      <strong>Translated Text</strong>
                    </div>
                    <p>
                      The translated text from the video will appear here once the translation service is connected.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="legal-search">
                    <Search size={16} color="#64748b" />
                    <input
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Search section, law or keyword..."
                    />
                  </div>

                  <div className="law-results">
                    {filteredLaws.map(item => {
                      const isSelected =
                        selectedLaw?.law === item.law &&
                        selectedLaw?.section === item.section;

                      return (
                        <button
                          type="button"
                          className={`law-item ${isSelected ? "selected" : ""}`}
                          key={`${item.law}-${item.section}`}
                          onClick={() => setSelectedLaw(item)}
                        >
                          <span>
                            {item.law} · Section {item.section}
                          </span>
                          <strong>{item.title}</strong>
                          <ChevronRight size={16} />
                        </button>
                      );
                    })}

                    {filteredLaws.length === 0 && (
                      <p className="no-results">
                        No matching provisions found for "{search}".
                      </p>
                    )}
                  </div>

                  {selectedLaw && (
                    <div className="law-detail">
                      <div className="law-detail-top">
                        <span>STATUTORY PROVISION</span>
                        <span>{selectedLaw.law}</span>
                      </div>

                      <strong>
                        {selectedLaw.law} Section {selectedLaw.section} — {selectedLaw.title}
                      </strong>

                      <p>{selectedLaw.desc}</p>

                      <div className="law-key-point">
                        <span>INVESTIGATIVE DIRECTIVE</span>
                        <p>{selectedLaw.keyPoint}</p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </aside>

          </div>

        </main>
      </div>
    </div>
  );
}

export default TrainingVideo;
