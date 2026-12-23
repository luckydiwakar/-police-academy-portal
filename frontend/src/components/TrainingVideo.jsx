import { useEffect, useRef, useState } from "react";
import {
  Play, Search, FileText, ChevronRight,
  ShieldCheck, Lock, Menu, X, SunMoon, Home, BookOpen,
  ArrowLeft, CheckCircle, Clock, Sparkles,
  GraduationCap
} from "lucide-react";

import NavbarAccountAction from "./NavbarAccountAction";
import { resolveMediaUrl } from "../config/api";
import "./TrainingVideo.css";

const CASE_TRANSCRIPT_SEGMENTS = [
  {
    id: "header",
    startRatio: 0,
    label: "Complaint Header",
    lines: [
      "To,",
      "The Station House Officer,",
      "NPA Police Station, Shivarampally",
      "Hyderabad",
      "",
      "Subject: Complaint regarding theft and suspected poisoning of my parents",
    ],
  },
  {
    id: "background",
    startRatio: 0.12,
    label: "Complainant Details",
    lines: [
      "I, Karishma Sundaram, Age 24, D/o Shubham Sundaram R/o 101, NPA Colony, Shivarampally. I have done B. Tech from Naraina. I have been working at the Wipro Call Center Gachibowli for the last 3 years, which is 25 kms away from my residence. My shift timings are from 11pm to 7am. The office cab picks me up at 10pm and drops back home at 8am. My father Shubham Sundaram aged 63 is a retired GHMC upper division clerk. My mother Sumitra Sundaram aged 57 is a housewife. My wedding is scheduled on 30 June 2026 with Govinda. I have no siblings.",
    ],
  },
  {
    id: "discovery",
    startRatio: 0.34,
    label: "Incident Discovery (8:00 AM)",
    lines: [
      "On 20th April 2026, as I reached back home at 8am, I rang the bell, but nobody came. I found the door to be closed but not latched. As I pushed, the door opened. In the hall, I found my parents lying on the floor in unconscious condition. My mother was in a supine position, and father was in a prone position. I tried to wake them up, but they were unresponsive. There were articles related to pooja scattered in the hall. I was not aware if they had done any pooja.",
    ],
  },
  {
    id: "bedroom",
    startRatio: 0.56,
    label: "Missing Cash & Phone (8:12 AM)",
    lines: [
      "I went outside to call my neighbour Mr. Imran S/o Irfan R/o 102, NPA Colony, Shivarampally. I called the ambulance at 8:12 AM. I then went inside the bedroom to get some cash which might be required for medical treatment. My father had kept 1 lakh cash in the almirah for my wedding expenses. But as I went inside the room, the area near the almirah was messed up, the almirah was open and the cash was missing. I also found my father's phone to be missing.",
    ],
  },
  {
    id: "hospital",
    startRatio: 0.74,
    label: "Hospital & Poisoning Suspected",
    lines: [
      "The ambulance reached at 8:30 AM. With the help of Imran and the ambulance driver, we shifted my parents to the ambulance. We reached NPA Hospital at 9:10 AM. The doctor started the treatment and he suspected that their condition might be due to poisoning. He advised me to visit the Police station to lodge an FIR.",
    ],
  },
  {
    id: "signoff",
    startRatio: 0.88,
    label: "FIR Request & Sign-off",
    lines: [
      "I took an auto from the hospital at 10:00 AM and reached NPA Police station at 10:20 AM.",
      "",
      "Therefore, I request you to kindly register an FIR and take immediate legal action against the perpetrators.",
      "",
      "Date: 20.04.2026",
      "Place: NPA Police Station",
      "",
      "Yours Sincerely,",
      "Karishma Sundaram",
    ],
  },
];

const videoData = [
  {
    id: 1,
    title: "Investigation Training - Part 1",
    subtitle: "Introduction to Investigation",
    description: "Learn the fundamentals of police investigation and initial procedures.",
    src: "/videos/investigation2.mp4",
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
  const transcriptListRef = useRef(null);
  const segmentRefs = useRef([]);

  const [headerSearch, setHeaderSearch] = useState("");
  const [language, setLanguage] = useState("English");
  const [progressData, setProgressData] = useState({});
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const resolvedVideoUrl = resolveMediaUrl(
    videoUrl || "/videos/investigation.mp4"
  );
  const matchedPreset = videoData.find((v) => v.src === videoUrl);
  const activeVideo = {
    id: resolvedVideoUrl || topic,
    title: matchedPreset?.title || `${topic} Training Video`,
    src: resolvedVideoUrl,
  };

  const navItems = [
    { name: "Home", icon: Home, link: "/" },
    { name: "About Academy", icon: ShieldCheck, link: "#about" },
    { name: "Investigation", icon: BookOpen, link: "#investigation" },
    { name: "FIR Module", icon: FileText, link: "#services" },
  ];

  const watched = progressData[activeVideo.id] || 0;
  const isUnlocked = watched >= 80;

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

  const handleHeaderSearch = e => {
    e.preventDefault();
  };

  const effectiveDuration = duration > 0 ? duration : 0;
  const progressRatio = effectiveDuration > 0 ? currentTime / effectiveDuration : 0;

  let activeSegmentIdx = 0;
  for (let i = 0; i < CASE_TRANSCRIPT_SEGMENTS.length; i += 1) {
    if (progressRatio >= CASE_TRANSCRIPT_SEGMENTS[i].startRatio) {
      activeSegmentIdx = i;
    }
  }

  useEffect(() => {
    const listEl = transcriptListRef.current;
    const itemEl = segmentRefs.current[activeSegmentIdx];
    if (!listEl || !itemEl || currentTime <= 0) return;

    const itemTop = itemEl.offsetTop - listEl.offsetTop;
    const itemBottom = itemTop + itemEl.offsetHeight;
    if (
      itemTop < listEl.scrollTop ||
      itemBottom > listEl.scrollTop + listEl.clientHeight
    ) {
      listEl.scrollTo({
        top: Math.max(0, itemTop - 12),
        behavior: "smooth",
      });
    }
  }, [activeSegmentIdx, currentTime]);

  const jumpToRatio = startRatio => {
    const video = videoRef.current;
    if (!video) return;
    const targetTime =
      effectiveDuration > 0 ? startRatio * effectiveDuration : 0;
    video.currentTime = targetTime;
    setCurrentTime(targetTime);
    video.play()?.catch(() => { });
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

          {/* VIDEO PLAYER */}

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

            {/* SYNCED CASE COMPLAINT TRANSCRIPT */}

            <aside className="transcript-card transcript-side-panel">
              <div className="transcript-heading">
                <div>
                  <FileText size={20} color="#173d68" />
                  <h3>Case Transcript</h3>
                </div>
                <span>WRITTEN COMPLAINT</span>
              </div>

              <div className="transcript-list" ref={transcriptListRef}>
                {CASE_TRANSCRIPT_SEGMENTS.map((segment, idx) => {
                  const isActive = idx === activeSegmentIdx;
                  const cueSeconds =
                    effectiveDuration > 0
                      ? segment.startRatio * effectiveDuration
                      : 0;

                  return (
                    <button
                      type="button"
                      key={segment.id}
                      ref={el => {
                        segmentRefs.current[idx] = el;
                      }}
                      className={`transcript-content ${isActive ? "active" : ""}`}
                      onClick={() => jumpToRatio(segment.startRatio)}
                    >
                      <div className="transcript-meta-row">
                        <span className="transcript-time">
                          <Clock size={12} />
                          {formatSeconds(cueSeconds)}
                        </span>
                        <span className="transcript-seg-label">
                          {segment.label}
                        </span>
                      </div>

                      <div className="transcript-lines">
                        {segment.lines.map((line, lineIdx) =>
                          line === "" ? (
                            <div
                              key={`${segment.id}-sp-${lineIdx}`}
                              className="transcript-spacer"
                            />
                          ) : (
                            <p key={`${segment.id}-ln-${lineIdx}`}>{line}</p>
                          )
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <small>
                Transcript syncs as the video plays. Click any section to jump
                the video to that point.
              </small>
            </aside>

          </div>

        </main>
      </div>
    </div>
  );
}

export default TrainingVideo;
