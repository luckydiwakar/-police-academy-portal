import { useState, useRef } from "react";
import {
  Compass,
  ZoomIn,
  ZoomOut,
  Search,
  MapPin,
  Box,
  CheckCircle,
  Trash2,
  Eye,
  Pencil,
  RotateCcw,
  X,
} from "lucide-react";
import {
  MATTERPORT_EMBED_URL,
  SCENE_AREAS,
} from "./case1Data";

const ACTION_OPTIONS = [
  { id: "photograph", label: "Photograph" },
  { id: "seize", label: "Seize" },
  {
    id: "lift_cast",
    label: "Lift fingerprints or cast an impression",
  },
  { id: "leave_forensic", label: "Leave for the forensic expert" },
  { id: "leave_postmortem", label: "Leave for the post-mortem" },
];

// Clean architectural scene illustration per area (no hints or labels revealing evidence)
function AreaSceneSvg({ areaId }) {
  if (areaId === "outside") {
    return (
      <svg viewBox="0 0 800 500" className="scene-svg-canvas" aria-label="Outside, Backyard and Rear Gate">
        <rect width="800" height="500" fill="#d9e4d7" />
        {/* Colony road & front approach */}
        <rect x="0" y="0" width="800" height="75" fill="#94a3b8" />
        <text x="20" y="42" fill="#f8fafc" fontSize="15" fontWeight="700">Colony Road (Front)</text>
        {/* Main house footprint */}
        <rect x="80" y="95" width="380" height="190" fill="#f1f5f9" stroke="#334155" strokeWidth="4" />
        <text x="220" y="195" fill="#475569" fontSize="16" fontWeight="700">House H.No. 4-12/3</text>
        {/* Front door & porch */}
        <rect x="230" y="88" width="54" height="14" fill="#7c2d12" />
        <ellipse cx="160" cy="210" rx="22" ry="18" fill="#84a98c" stroke="#3f6212" strokeWidth="2" />
        <circle cx="160" cy="210" r="9" fill="#d97706" />
        {/* Back door exit into backyard */}
        <rect x="405" y="278" width="46" height="14" fill="#92400e" />
        {/* Backyard compound */}
        <rect x="80" y="285" width="560" height="150" fill="#cbd5b1" stroke="#475569" strokeWidth="3" strokeDasharray="8 4" />
        {/* Wet soil patch near rear gate */}
        <ellipse cx="592" cy="350" rx="68" ry="44" fill="#785a40" opacity="0.72" />
        <path d="M565 342 l16 -5 l5 12 l-16 5 z M600 356 l16 -4 l4 12 l-16 4 z M584 368 l15 -3 l4 11 l-15 3 z" fill="#45301f" opacity="0.85" />
        {/* Small stubs in backyard */}
        <g transform="translate(350, 280)">
          <rect x="-8" y="-3" width="14" height="5" rx="2" fill="#f8fafc" stroke="#cbd5e1" transform="rotate(18)" />
          <rect x="6" y="4" width="13" height="5" rx="2" fill="#e2e8f0" stroke="#94a3b8" transform="rotate(-24)" />
          <rect x="-14" y="10" width="12" height="4" rx="2" fill="#f8fafc" stroke="#cbd5e1" transform="rotate(6)" />
        </g>
        {/* Tenant room behind house */}
        <rect x="495" y="110" width="145" height="110" fill="#e2e8f0" stroke="#475569" strokeWidth="3" />
        <text x="518" y="170" fill="#475569" fontSize="13" fontWeight="600">Tenant Room</text>
        {/* Rear gate and lane */}
        <rect x="572" y="428" width="64" height="14" fill="#475569" />
        <rect x="0" y="440" width="800" height="60" fill="#a8a29e" />
        <text x="20" y="476" fill="#f8fafc" fontSize="15" fontWeight="700">Rear Lane</text>
      </svg>
    );
  }

  if (areaId === "hall") {
    return (
      <svg viewBox="0 0 800 500" className="scene-svg-canvas" aria-label="Hall and Front Entrance">
        <rect width="800" height="500" fill="#f3efe6" />
        {/* Walls */}
        <rect x="40" y="40" width="720" height="420" fill="#f8f6f0" stroke="#334155" strokeWidth="8" />
        {/* Front door bolted from inside (top-left) */}
        <rect x="135" y="34" width="76" height="14" fill="#78350f" />
        <rect x="160" y="48" width="28" height="7" rx="2" fill="#1e293b" />
        {/* Wall clock */}
        <circle cx="624" cy="100" r="24" fill="#ffffff" stroke="#334155" strokeWidth="3" />
        <line x1="624" y1="100" x2="624" y2="85" stroke="#0f172a" strokeWidth="2.5" />
        <line x1="624" y1="100" x2="635" y2="106" stroke="#0f172a" strokeWidth="2" />
        {/* Sofa & cushion */}
        <rect x="110" y="295" width="210" height="82" rx="10" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
        <rect x="178" y="315" width="48" height="38" rx="6" fill="#cbd5e1" stroke="#64748b" />
        {/* Center coffee table with 3 glasses and bottle */}
        <rect x="335" y="205" width="165" height="105" rx="10" fill="#b48a5a" stroke="#78350f" strokeWidth="3" />
        {/* Bottle */}
        <rect x="435" y="238" width="22" height="44" rx="4" fill="#713f12" stroke="#422006" strokeWidth="1.5" />
        <rect x="441" y="226" width="10" height="12" fill="#854d0e" />
        {/* Three glasses */}
        <circle cx="378" cy="245" r="11" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" opacity="0.85" />
        <circle cx="408" cy="272" r="11" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" opacity="0.85" />
        <circle cx="374" cy="282" r="11" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" opacity="0.85" />
        {/* Interior door to passage */}
        <rect x="690" y="230" width="70" height="12" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
      </svg>
    );
  }

  if (areaId === "kitchen") {
    return (
      <svg viewBox="0 0 800 500" className="scene-svg-canvas" aria-label="Kitchen">
        <rect width="800" height="500" fill="#eef2f6" />
        <rect x="40" y="40" width="720" height="420" fill="#f8fafc" stroke="#334155" strokeWidth="8" />
        {/* Kitchen granite counter */}
        <rect x="80" y="65" width="640" height="110" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
        {/* Gas stove and vessels */}
        <rect x="240" y="185" width="130" height="80" rx="6" fill="#475569" />
        <circle cx="275" cy="225" r="24" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
        <circle cx="335" cy="225" r="20" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2" />
        {/* Knife block / rack */}
        <rect x="515" y="195" width="84" height="58" rx="6" fill="#92400e" stroke="#451a03" strokeWidth="2" />
        <line x1="530" y1="215" x2="530" y2="240" stroke="#e2e8f0" strokeWidth="4" />
        <line x1="548" y1="215" x2="548" y2="240" stroke="#e2e8f0" strokeWidth="4" />
        <line x1="566" y1="215" x2="566" y2="240" stroke="#1e293b" strokeWidth="4" strokeDasharray="3 3" />
        <line x1="584" y1="215" x2="584" y2="240" stroke="#e2e8f0" strokeWidth="4" />
        {/* Dining shelf */}
        <rect x="120" y="340" width="220" height="70" fill="#d6c2a8" stroke="#78350f" strokeWidth="2" />
      </svg>
    );
  }

  // bedroom + back door passage
  return (
    <svg viewBox="0 0 800 500" className="scene-svg-canvas" aria-label="Bedroom-cum-Study and Back Door Passage">
      <rect width="800" height="500" fill="#eceef2" />
      <rect x="35" y="35" width="730" height="430" fill="#f8fafc" stroke="#334155" strokeWidth="8" />
      {/* Light & fan switchboard + ceiling fan projection */}
      <rect x="120" y="95" width="44" height="32" rx="4" fill="#ffffff" stroke="#475569" strokeWidth="2" />
      <circle cx="134" cy="111" r="4" fill="#16a34a" />
      <circle cx="150" cy="111" r="4" fill="#94a3b8" />
      {/* Calendar on north wall */}
      <rect x="395" y="60" width="42" height="56" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
      <rect x="395" y="60" width="42" height="14" fill="#1d4ed8" />
      {/* Cot against west wall */}
      <rect x="90" y="165" width="160" height="125" rx="6" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
      <rect x="102" y="180" width="42" height="90" rx="6" fill="#ffffff" stroke="#94a3b8" />
      {/* Covered silhouette beside cot */}
      <path d="M275 215 Q340 198 392 225 Q410 270 385 312 Q325 325 270 296 Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="2.5" />
      {/* Reddish-brown stains near body & bedsheet */}
      <ellipse cx="380" cy="318" rx="22" ry="14" fill="#7f1d1d" opacity="0.8" />
      <ellipse cx="412" cy="336" rx="14" ry="9" fill="#991b1b" opacity="0.75" />
      {/* Study table displaced north-east */}
      <rect x="530" y="95" width="115" height="68" rx="4" fill="#c29b70" stroke="#78350f" strokeWidth="2.5" transform="rotate(-14 585 129)" />
      {/* Scattered books south-east */}
      <rect x="505" y="362" width="34" height="24" fill="#3b82f6" stroke="#1e3a8a" transform="rotate(15 522 374)" />
      <rect x="540" y="378" width="36" height="22" fill="#f59e0b" stroke="#92400e" transform="rotate(-22 558 389)" />
      {/* Overturned plastic chair */}
      <g transform="translate(185, 355) rotate(-65)">
        <rect x="-22" y="-18" width="44" height="36" rx="4" fill="#ef4444" opacity="0.75" stroke="#991b1b" strokeWidth="2" />
        <line x1="-18" y1="18" x2="-24" y2="38" stroke="#991b1b" strokeWidth="3" />
        <line x1="18" y1="18" x2="24" y2="38" stroke="#991b1b" strokeWidth="3" />
      </g>
      {/* Fine traces: hair strands, buttons, broken bangle pieces */}
      <path d="M262 308 q10 -6 18 3 t14 -4" fill="none" stroke="#1e293b" strokeWidth="1.6" />
      <circle cx="372" cy="218" r="3.5" fill="#475569" />
      <circle cx="384" cy="226" r="3.5" fill="#475569" />
      <path d="M235 238 a8 8 0 0 1 12 4 M248 248 a7 7 0 0 1 -9 8" fill="none" stroke="#dc2626" strokeWidth="2.5" />
      {/* Back door unbolted + trail of drops towards back door */}
      <rect x="698" y="210" width="14" height="66" fill="#78350f" />
      <rect x="688" y="220" width="12" height="5" fill="#16a34a" />
      {/* Pointed drops leading toward back door */}
      <path d="M585 348 l6 -3 l-2 6 z M615 358 l6 -2 l-2 6 z M648 368 l6 -2 l-2 6 z M675 376 l6 -2 l-2 6 z" fill="#7f1d1d" />
    </svg>
  );
}

// Corner interactive house plan showing walls, doors, windows, furniture & North arrow (NO pre-marked evidence)
function HouseFloorPlan({
  activeArea,
  onSelectArea,
  marks = [],
  activeMarkId,
  onSelectMark,
  showMode = "mini",
}) {
  const areaCoordinates = {
    outside: { x: 110, y: 155, label: "Outside / Rear" },
    hall: { x: 75, y: 58, label: "Hall" },
    kitchen: { x: 165, y: 58, label: "Kitchen" },
    bedroom: { x: 120, y: 105, label: "Bedroom" },
  };

  // Map each mark onto floor-plan coordinates based on its area
  const mapMarkToPlan = (m) => {
    const base = {
      outside: { ox: 15, oy: 125, w: 210, h: 65 },
      hall: { ox: 20, oy: 20, w: 95, h: 58 },
      kitchen: { ox: 120, oy: 20, w: 95, h: 58 },
      bedroom: { ox: 20, oy: 80, w: 195, h: 52 },
    }[m.area] || { ox: 20, oy: 20, w: 180, h: 100 };

    return {
      px: base.ox + ((m.x || 50) / 100) * base.w,
      py: base.oy + ((m.y || 50) / 100) * base.h,
    };
  };

  const activeCoord = areaCoordinates[activeArea];

  return (
    <svg
      viewBox="0 0 240 205"
      className={showMode === "sketch" ? "plan-svg-full" : "plan-svg-mini"}
      aria-label="House Floor Plan"
    >
      <rect width="240" height="205" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" rx="6" />

      {/* North arrow */}
      <g transform="translate(216, 20)">
        <circle cx="0" cy="0" r="11" fill="#ffffff" stroke="#0c1e38" strokeWidth="1.2" />
        <path d="M0 -8 L3.5 3 L0 1 L-3.5 3 Z" fill="#0c1e38" />
        <text x="0" y="-12" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0c1e38">N</text>
      </g>

      {/* Colony Road (Front) */}
      <rect x="15" y="4" width="185" height="12" fill="#cbd5e1" rx="2" />
      <text x="105" y="13" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#334155">COLONY ROAD</text>

      {/* Hall */}
      <rect
        x="20"
        y="20"
        width="95"
        height="58"
        fill={activeArea === "hall" ? "#dbeafe" : "#ffffff"}
        stroke="#0c1e38"
        strokeWidth="2"
        className={onSelectArea ? "plan-room-clickable" : ""}
        onClick={() => onSelectArea?.("hall")}
      />
      <text x="67" y="49" textAnchor="middle" fontSize="8" fontWeight="700" fill="#334155">HALL</text>
      {/* Front door & sofa outline */}
      <line x1="42" y1="20" x2="62" y2="20" stroke="#92400e" strokeWidth="3.5" />
      <rect x="30" y="55" width="32" height="12" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.8" />
      <rect x="74" y="40" width="20" height="14" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.8" />

      {/* Kitchen */}
      <rect
        x="115"
        y="20"
        width="100"
        height="58"
        fill={activeArea === "kitchen" ? "#dbeafe" : "#ffffff"}
        stroke="#0c1e38"
        strokeWidth="2"
        className={onSelectArea ? "plan-room-clickable" : ""}
        onClick={() => onSelectArea?.("kitchen")}
      />
      <text x="165" y="49" textAnchor="middle" fontSize="8" fontWeight="700" fill="#334155">KITCHEN</text>
      <rect x="122" y="24" width="70" height="10" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.8" />

      {/* Bedroom-cum-study */}
      <rect
        x="20"
        y="78"
        width="195"
        height="56"
        fill={activeArea === "bedroom" ? "#dbeafe" : "#ffffff"}
        stroke="#0c1e38"
        strokeWidth="2"
        className={onSelectArea ? "plan-room-clickable" : ""}
        onClick={() => onSelectArea?.("bedroom")}
      />
      <text x="115" y="108" textAnchor="middle" fontSize="8" fontWeight="700" fill="#334155">BEDROOM-CUM-STUDY</text>
      {/* Cot & Study table outline */}
      <rect x="28" y="88" width="28" height="34" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.8" />
      <rect x="145" y="84" width="24" height="14" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.8" />
      {/* Back door */}
      <line x1="175" y1="134" x2="195" y2="134" stroke="#92400e" strokeWidth="3.5" />

      {/* Backyard & Rear Gate */}
      <rect
        x="20"
        y="134"
        width="195"
        height="48"
        fill={activeArea === "outside" ? "#dcfce7" : "#f1f5f9"}
        stroke="#475569"
        strokeWidth="1.5"
        strokeDasharray="4 2"
        className={onSelectArea ? "plan-room-clickable" : ""}
        onClick={() => onSelectArea?.("outside")}
      />
      <text x="95" y="160" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#475569">BACKYARD</text>
      {/* Tenant room */}
      <rect x="155" y="140" width="52" height="24" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
      <text x="181" y="155" textAnchor="middle" fontSize="5.5" fill="#334155">Tenant Room</text>
      {/* Rear gate + lane */}
      <line x1="168" y1="182" x2="192" y2="182" stroke="#1e293b" strokeWidth="3.5" />
      <rect x="15" y="185" width="205" height="14" fill="#cbd5e1" rx="2" />
      <text x="115" y="195" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#334155">REAR LANE (REAR GATE)</text>

      {/* Probationer position dot & view cone */}
      {activeCoord && (
        <g transform={`translate(${activeCoord.x}, ${activeCoord.y})`}>
          <path d="M0,0 L-12,-18 A20,20 0 0,1 12,-18 Z" fill="#2563eb" opacity="0.24" />
          <circle cx="0" cy="0" r="4" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />
        </g>
      )}

      {/* User's numbered marks on the plan */}
      {marks.map((m) => {
        const { px, py } = mapMarkToPlan(m);
        const isActive = m.id === activeMarkId;
        return (
          <g
            key={m.id}
            transform={`translate(${px}, ${py})`}
            className="plan-mark-dot"
            onClick={(e) => {
              e.stopPropagation();
              onSelectMark?.(m);
            }}
          >
            <circle
              r={isActive ? 6.5 : 5}
              fill={isActive ? "#b88d32" : "#dc2626"}
              stroke="#ffffff"
              strokeWidth="1.2"
            />
            <text y="2.2" textAnchor="middle" fontSize="6" fontWeight="800" fill="#ffffff">
              {m.markNumber}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Q2FrontHousePreview() {
  return (
    <div className="q2-scene-preview">
      <div className="q2-scene-badge">STAGE 2 SCENE VIEW · FRONT GATE OF H.NO. 4-12/3</div>
      <div className="q2-scene-grid">
        <div className="q2-scene-diagram">
          <svg viewBox="0 0 420 200" aria-label="Front of house with team and panchas">
            <rect width="420" height="200" fill="#e2e8f0" rx="8" />
            <rect x="0" y="148" width="420" height="52" fill="#94a3b8" />
            <text x="14" y="178" fill="#ffffff" fontSize="11" fontWeight="700">Sai Krishna Colony Road</text>
            {/* House front */}
            <rect x="75" y="34" width="270" height="106" fill="#f8fafc" stroke="#334155" strokeWidth="3" />
            <rect x="180" y="68" width="52" height="72" fill="#78350f" />
            <rect x="108" y="68" width="44" height="32" fill="#bae6fd" stroke="#475569" strokeWidth="2" />
            <rect x="262" y="68" width="44" height="32" fill="#bae6fd" stroke="#475569" strokeWidth="2" />
            {/* Team + Panchas + Guard at outer gate */}
            <circle cx="52" cy="138" r="8" fill="#1d4ed8" />
            <circle cx="72" cy="140" r="8" fill="#1d4ed8" />
            <circle cx="96" cy="140" r="8" fill="#0f766e" />
            <circle cx="116" cy="140" r="8" fill="#b45309" />
            <circle cx="136" cy="140" r="8" fill="#b45309" />
            <text x="105" y="24" textAnchor="middle" fill="#0c1e38" fontSize="11" fontWeight="700">
              H.No. 4-12/3 · Guard Party, Team &amp; Two Independent Panchas at Gate
            </text>
          </svg>
        </div>
        <div className="q2-scene-notes">
          <strong>On Arrival</strong>
          <ul>
            <li>Police guard party stationed outside H.No. 4-12/3.</li>
            <li>Forensic team, photographer/videographer &amp; woman officer present.</li>
            <li>Two independent panchas summoned with written notices.</li>
            <li>Front yard, neighbours&apos; houses &amp; rear lane approach visible.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function Q3SceneWorkspace({
  marks,
  onChangeMarks,
  nextExhibitSeq,
  onBumpExhibitSeq,
  visitedAreas,
  onVisitArea,
  isSubmitted,
  evaluation,
  readOnly = false,
}) {
  const [viewMode, setViewMode] = useState("matterport"); // "matterport" | "interactive"
  const [activeArea, setActiveArea] = useState("bedroom");
  const [zoom, setZoom] = useState(1);
  const [handLensOn, setHandLensOn] = useState(false);
  const [lensPos, setLensPos] = useState(null);
  const [activeMarkId, setActiveMarkId] = useState(marks[0]?.id || null);
  const [inlinePopoverMarkId, setInlinePopoverMarkId] = useState(null);
  const [matterportPinMode, setMatterportPinMode] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const stageRef = useRef(null);
  const matterportOverlayRef = useRef(null);

  const selectArea = (areaId) => {
    setActiveArea(areaId);
    setZoom(1);
    setPanOffset({ x: 0, y: 0 });
    setInlinePopoverMarkId(null);
    onVisitArea?.(areaId);
  };

  const activeMark = marks.find((m) => m.id === activeMarkId) || null;
  const inlinePopoverMark =
    marks.find((m) => m.id === inlinePopoverMarkId && m.area === activeArea) ||
    null;

  const createMarkAt = (area, x, y, fromMatterport = false) => {
    if (isSubmitted || readOnly) return;
    const nextNumber =
      marks.length > 0 ? Math.max(...marks.map((m) => m.markNumber)) + 1 : 1;
    const newMark = {
      id: `mark_${nextNumber}_${area}_${x}_${y}`,
      markNumber: nextNumber,
      area,
      x,
      y,
      fromMatterport,
      description: "",
      importance: "",
      actions: [],
      sameAsMarkNumber: "",
      exhibitNo: "",
      liftExhibitNo: "",
      createdAt: String(nextNumber),
    };
    onChangeMarks([...marks, newMark]);
    setActiveMarkId(newMark.id);
    setInlinePopoverMarkId(newMark.id);
  };

  const handleMatterportOverlayClick = (e) => {
    if (
      isSubmitted ||
      readOnly ||
      !matterportPinMode ||
      !matterportOverlayRef.current
    ) {
      return;
    }
    const rect = matterportOverlayRef.current.getBoundingClientRect();
    const xPct = Math.max(
      4,
      Math.min(96, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const yPct = Math.max(
      6,
      Math.min(94, ((e.clientY - rect.top) / rect.height) * 100)
    );
    createMarkAt(
      activeArea,
      Number(xPct.toFixed(1)),
      Number(yPct.toFixed(1)),
      true
    );
  };

  const handleSceneClick = (e) => {
    if (isSubmitted || readOnly || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const xPct = Math.max(2, Math.min(98, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(2, Math.min(98, ((e.clientY - rect.top) / rect.height) * 100));
    createMarkAt(activeArea, Number(xPct.toFixed(1)), Number(yPct.toFixed(1)), false);
  };

  const handleMouseMove = (e) => {
    if (!handLensOn || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    setLensPos({
      xPct: ((e.clientX - rect.left) / rect.width) * 100,
      yPct: ((e.clientY - rect.top) / rect.height) * 100,
      px: e.clientX - rect.left,
      py: e.clientY - rect.top,
    });
  };

  const updateMarkField = (markId, updates) => {
    onChangeMarks(
      marks.map((m) => {
        if (m.id !== markId) return m;
        return { ...m, ...updates };
      })
    );
  };

  // Continuous exhibit number assignment rule (Page 7):
  // - Ticking "Seize" or "Lift fingerprints or cast an impression" gives Ex. 1, Ex. 2...
  // - If BOTH are ticked for one item, each gets its own number (Ex. 7 and Ex. 7A)
  // - Numbers stay continuous if an item is changed back
  const handleToggleAction = (mark, actionId) => {
    if (isSubmitted || readOnly) return;
    const has = mark.actions.includes(actionId);
    const nextActions = has
      ? mark.actions.filter((a) => a !== actionId)
      : [...mark.actions, actionId];

    let exhibitNo = mark.exhibitNo;
    let liftExhibitNo = mark.liftExhibitNo;
    let seqBump = 0;

    if (actionId === "seize") {
      if (!has && !exhibitNo) {
        if (liftExhibitNo) {
          exhibitNo = liftExhibitNo.replace(/A$/, "");
        } else {
          exhibitNo = `Ex. ${nextExhibitSeq + seqBump}`;
          seqBump += 1;
        }
      } else if (has) {
        exhibitNo = "";
      }
    }

    if (actionId === "lift_cast") {
      if (!has && !liftExhibitNo) {
        if (exhibitNo || nextActions.includes("seize")) {
          const base = exhibitNo || `Ex. ${nextExhibitSeq}`;
          if (!exhibitNo) seqBump += 1;
          liftExhibitNo = `${base}A`;
        } else {
          liftExhibitNo = `Ex. ${nextExhibitSeq + seqBump}`;
          seqBump += 1;
        }
      } else if (has) {
        liftExhibitNo = "";
      }
    }

    if (seqBump > 0) {
      onBumpExhibitSeq(seqBump);
    }

    updateMarkField(mark.id, {
      actions: nextActions,
      exhibitNo,
      liftExhibitNo,
    });
  };

  const deleteMark = (markId) => {
    if (isSubmitted || readOnly) return;
    const remaining = marks.filter((m) => m.id !== markId);
    onChangeMarks(remaining);
    if (activeMarkId === markId) {
      setActiveMarkId(remaining[0]?.id || null);
    }
    if (inlinePopoverMarkId === markId) {
      setInlinePopoverMarkId(null);
    }
  };

  const areaMarks = marks.filter((m) => m.area === activeArea);

  const renderInlinePopover = (mark) => {
    if (!mark) return null;
    const rawX = mark.x ?? 50;
    const rawY = mark.y ?? 50;
    const clampedX = Math.max(26, Math.min(74, rawX));
    const showBelow = rawY < 52;
    const clampedY = showBelow
      ? Math.min(46, Math.max(8, rawY))
      : Math.max(54, Math.min(92, rawY));
    const activeAreaShort =
      SCENE_AREAS.find((a) => a.id === mark.area)?.shortName || mark.area;

    return (
      <div
        className={`mark-inline-popover ${showBelow ? "below" : "above"}`}
        style={{ left: `${clampedX}%`, top: `${clampedY}%` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mark-inline-header">
          <span>
            Mark #{mark.markNumber} · {activeAreaShort}
          </span>
          <button
            type="button"
            className="mark-inline-close"
            onClick={() => setInlinePopoverMarkId(null)}
            aria-label="Close note"
          >
            <X size={14} />
          </button>
        </div>

        <label className="mark-inline-label" htmlFor={`inline-desc-${mark.id}`}>
          What do you see?
        </label>
        <textarea
          id={`inline-desc-${mark.id}`}
          rows={2}
          autoFocus
          disabled={isSubmitted || readOnly}
          value={mark.description}
          onChange={(e) =>
            updateMarkField(mark.id, { description: e.target.value })
          }
          placeholder="Type what you observe here..."
        />

        <label className="mark-inline-label" htmlFor={`inline-imp-${mark.id}`}>
          Why is it important?
        </label>
        <input
          id={`inline-imp-${mark.id}`}
          type="text"
          disabled={isSubmitted || readOnly}
          value={mark.importance}
          onChange={(e) =>
            updateMarkField(mark.id, { importance: e.target.value })
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              setInlinePopoverMarkId(null);
            }
          }}
          placeholder="Relevance to the case..."
        />

        <div className="mark-inline-footer">
          <span>Click Fix Text Here or click elsewhere to add next pin</span>
          <button
            type="button"
            className="mark-inline-done"
            onClick={() => setInlinePopoverMarkId(null)}
          >
            Fix Text Here
          </button>
        </div>
      </div>
    );
  };

  const renderScenePins = () => (
    <>
      {areaMarks.map((m) => {
        const isActive = activeMarkId === m.id;
        const isEditingInline = inlinePopoverMarkId === m.id;
        const pinnedText =
          String(m.description || "").trim() ||
          String(m.importance || "").trim();
        const exhibitLabel = [m.exhibitNo, m.liftExhibitNo]
          .filter(Boolean)
          .join(" / ");

        return (
          <div
            key={m.id}
            className={`scene-pin-anchor ${isActive ? "is-active" : ""}`}
            style={{ left: `${m.x}%`, top: `${m.y}%` }}
          >
            <button
              type="button"
              className={`scene-pin matterport-blue-pin ${isActive ? "active-pin" : ""
                }`}
              onClick={(e) => {
                e.stopPropagation();
                setActiveMarkId(m.id);
                setInlinePopoverMarkId((prev) =>
                  prev === m.id ? null : m.id
                );
              }}
              title={`Mark #${m.markNumber} — Click to type/edit text`}
            >
              {m.markNumber}
            </button>

            {!isEditingInline && pinnedText && (
              <button
                type="button"
                className={`pin-fixed-callout ${(m.x ?? 50) > 68 ? "align-right" : ""
                  } ${(m.y ?? 50) > 78 ? "above-pin" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMarkId(m.id);
                  setInlinePopoverMarkId(m.id);
                }}
                title="Click to edit pinned text"
              >
                <span className="pin-callout-text">{pinnedText}</span>
                {exhibitLabel && (
                  <span className="pin-callout-exhibit">{exhibitLabel}</span>
                )}
              </button>
            )}
          </div>
        );
      })}

      {renderInlinePopover(inlinePopoverMark)}
    </>
  );

  return (
    <div className="q3-workspace">
      {/* Mode Switcher: Matterport 3D Walk-Through vs Interactive Scene Views */}
      <div className="q3-mode-bar">
        <div className="q3-mode-tabs">
          <button
            type="button"
            className={viewMode === "matterport" ? "active" : ""}
            onClick={() => setViewMode("matterport")}
          >
            <Box size={16} />
            3D Walk-Through (Matterport)
          </button>
          <button
            type="button"
            className={viewMode === "interactive" ? "active" : ""}
            onClick={() => setViewMode("interactive")}
          >
            <MapPin size={16} />
            Scene Views &amp; House Plan (Tap to Mark)
          </button>
        </div>

        <div className="q3-area-pills">
          {SCENE_AREAS.map((area) => {
            const isVisited = visitedAreas?.includes(area.id);
            return (
              <button
                key={area.id}
                type="button"
                className={`area-pill ${activeArea === area.id ? "active" : ""} ${isVisited ? "visited" : ""
                  }`}
                onClick={() => selectArea(area.id)}
              >
                {area.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Layout: Scene + Card Side Panel */}
      <div className="q3-split-layout">
        <div className="q3-scene-column">
          {viewMode === "matterport" ? (
            <div className="q3-matterport-box">
              <div className="matterport-tour-wrapper">
                <iframe
                  className="matterport-tour-iframe"
                  src={MATTERPORT_EMBED_URL}
                  title="Crime Scene Matterport 3D Virtual Tour"
                  allow="autoplay; fullscreen; web-share; xr-spatial-tracking"
                  allowFullScreen
                />

                <div
                  ref={matterportOverlayRef}
                  className={`matterport-annotation-layer ${matterportPinMode ? "pin-mode-active" : ""
                    }`}
                  onClick={handleMatterportOverlayClick}
                >
                  {!isSubmitted && !readOnly && (
                    <div
                      className="matterport-hud-controls"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className={`matterport-hud-btn ${!matterportPinMode ? "active" : ""
                          }`}
                        onClick={() => setMatterportPinMode(false)}
                      >
                        <Box size={14} /> Explore 3D
                      </button>
                      <button
                        type="button"
                        className={`matterport-hud-btn ${matterportPinMode ? "active" : ""
                          }`}
                        onClick={() => setMatterportPinMode(true)}
                      >
                        <MapPin size={14} /> Drop Blue Pin &amp; Type
                      </button>
                    </div>
                  )}

                  {renderScenePins()}
                </div>
              </div>
              {!isSubmitted && !readOnly && (
                <div className="q3-matterport-bar">
                  <span>
                    {matterportPinMode ? (
                      <>
                        <strong>Pin &amp; Type Mode:</strong> Click anywhere on
                        the 3D scene to drop a blue pin and type your note right
                        there.
                      </>
                    ) : (
                      <>
                        Move freely in 3D, or switch to{" "}
                        <strong>Drop Blue Pin &amp; Type</strong> to click any
                        spot and type directly on the view.
                      </>
                    )}
                  </span>
                  <div className="q3-matterport-bar-actions">
                    <button
                      type="button"
                      className="btn-secondary-sm"
                      onClick={() => setMatterportPinMode((v) => !v)}
                    >
                      <Pencil size={14} />{" "}
                      {matterportPinMode
                        ? "Back to Explore 3D"
                        : "Click View to Add Pin"}
                    </button>
                    <button
                      type="button"
                      className="btn-secondary-sm"
                      onClick={() => createMarkAt(activeArea, 50, 50, true)}
                    >
                      <MapPin size={14} /> Add Mark in{" "}
                      {SCENE_AREAS.find((a) => a.id === activeArea)?.shortName}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="q3-interactive-scene">
              <div className="scene-toolbar">
                <div className="scene-toolbar-left">
                  <strong>
                    {SCENE_AREAS.find((a) => a.id === activeArea)?.name}
                  </strong>
                  <span>Tap anywhere in the view to drop a numbered pin</span>
                </div>
                <div className="scene-toolbar-controls">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                    title="Zoom Out"
                  >
                    <ZoomOut size={15} />
                  </button>
                  <span className="zoom-readout">{zoom}x</span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))}
                    title="Zoom In"
                  >
                    <ZoomIn size={15} />
                  </button>
                  <button
                    type="button"
                    className={handLensOn ? "active" : ""}
                    onClick={() => {
                      setHandLensOn((v) => !v);
                      setLensPos(null);
                    }}
                    title="Hand-Lens Magnifier Tool"
                  >
                    <Search size={15} /> Hand-Lens
                  </button>
                </div>
              </div>

              <div
                className="scene-viewport"
                onWheel={(e) => {
                  if (e.ctrlKey || e.shiftKey) {
                    e.preventDefault();
                    setZoom((z) =>
                      e.deltaY < 0
                        ? Math.min(2.5, Number((z + 0.25).toFixed(2)))
                        : Math.max(1, Number((z - 0.25).toFixed(2)))
                    );
                  }
                }}
              >
                <div
                  ref={stageRef}
                  className={`scene-canvas-stage ${handLensOn ? "lens-cursor" : ""}`}
                  style={{
                    transform: `scale(${zoom}) translate(${panOffset.x}%, ${panOffset.y}%)`,
                    transformOrigin: "center center",
                  }}
                  onClick={handleSceneClick}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={() => setLensPos(null)}
                >
                  <AreaSceneSvg areaId={activeArea} />

                  {/* User-dropped pins stay in place at every zoom level */}
                  {renderScenePins()}

                  {/* Feedback overlay after Q3 submission: green=found, grey=clutter */}
                  {isSubmitted && evaluation && (
                    <>
                      {evaluation.itemFeedback
                        .filter((f) => f.target.area === activeArea)
                        .map((f) => (
                          <div
                            key={f.target.id}
                            className="feedback-zone found-zone"
                            style={{
                              left: `${f.target.x}%`,
                              top: `${f.target.y}%`,
                              width: `${f.target.radius * 2}%`,
                              height: `${f.target.radius * 2}%`,
                            }}
                            title={`Found: ${f.target.title}`}
                          />
                        ))}
                      {evaluation.clutterMarked
                        .filter((c) => c.area === activeArea)
                        .map((c) => (
                          <div
                            key={`cl_${c.id}`}
                            className="feedback-zone clutter-zone"
                            style={{ left: `${c.x}%`, top: `${c.y}%` }}
                            title="Household clutter (not penalised)"
                          />
                        ))}
                    </>
                  )}
                </div>

                {/* Hand-Lens floating magnifier */}
                {handLensOn && lensPos && (
                  <div
                    className="hand-lens-circle"
                    style={{
                      left: `${lensPos.px}px`,
                      top: `${lensPos.py}px`,
                    }}
                  >
                    <div
                      className="hand-lens-inner"
                      style={{
                        transform: `translate(${50 - lensPos.xPct}%, ${50 - lensPos.yPct
                          }%) scale(2.2)`,
                      }}
                    >
                      <AreaSceneSvg areaId={activeArea} />
                    </div>
                  </div>
                )}

                {/* Corner House Plan ("Where am I") */}
                <div className="corner-house-plan">
                  <div className="corner-plan-label">House Plan (Tap room)</div>
                  <HouseFloorPlan
                    activeArea={activeArea}
                    onSelectArea={selectArea}
                    marks={marks}
                    activeMarkId={activeMarkId}
                    onSelectMark={(m) => {
                      selectArea(m.area);
                      setActiveMarkId(m.id);
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Side Panel: Evidence Card for active mark */}
        <aside className="q3-card-panel">
          {activeMark ? (
            <div className="evidence-card-editor">
              <div className="evidence-card-header">
                <div>
                  <span className="pin-badge">Mark #{activeMark.markNumber}</span>
                  {(activeMark.exhibitNo || activeMark.liftExhibitNo) && (
                    <span className="exhibit-badge">
                      {[activeMark.exhibitNo, activeMark.liftExhibitNo]
                        .filter(Boolean)
                        .join(" / ")}
                    </span>
                  )}
                </div>
                {!isSubmitted && !readOnly && (
                  <button
                    type="button"
                    className="delete-mark-btn"
                    onClick={() => deleteMark(activeMark.id)}
                    title="Delete mark"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="evidence-card-area">
                Area: {SCENE_AREAS.find((a) => a.id === activeMark.area)?.name}
              </div>

              <label className="card-field-label">
                1. What do you see? <span>(Neutral description)</span>
              </label>
              <textarea
                rows={3}
                disabled={isSubmitted || readOnly}
                value={activeMark.description}
                onChange={(e) =>
                  updateMarkField(activeMark.id, { description: e.target.value })
                }
                placeholder="Neutral words: what it is, size, colour, number, condition, exact position from a fixed point, on or near..."
              />

              <label className="card-field-label">
                2. Why does it seem important?
              </label>
              <textarea
                rows={3}
                disabled={isSubmitted || readOnly}
                value={activeMark.importance}
                onChange={(e) =>
                  updateMarkField(activeMark.id, { importance: e.target.value })
                }
                placeholder="What could it tell about the case (who was there, entry/exit, struggle, weapon, something missing)?"
              />

              <label className="card-field-label">
                3. What will you do about it? <span>(Tick all that apply)</span>
              </label>
              <div className="action-checkboxes">
                {ACTION_OPTIONS.map((opt) => (
                  <label key={opt.id} className="action-check-row">
                    <input
                      type="checkbox"
                      disabled={isSubmitted || readOnly}
                      checked={activeMark.actions.includes(opt.id)}
                      onChange={() => handleToggleAction(activeMark, opt.id)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              <label className="card-field-label">
                Same item in another view? <span>(Optional)</span>
              </label>
              <select
                disabled={isSubmitted || readOnly}
                value={activeMark.sameAsMarkNumber || ""}
                onChange={(e) =>
                  updateMarkField(activeMark.id, {
                    sameAsMarkNumber: e.target.value,
                  })
                }
              >
                <option value="">No — distinct item</option>
                {marks
                  .filter((other) => other.id !== activeMark.id)
                  .map((other) => (
                    <option key={other.id} value={String(other.markNumber)}>
                      Same as Mark #{other.markNumber}
                    </option>
                  ))}
              </select>
            </div>
          ) : (
            <div className="evidence-card-empty">
              <MapPin size={26} />
              <strong>No Mark Selected</strong>
              <p>
                Explore the <strong>3D Walk-Through</strong> and{" "}
                <strong>Scene Views &amp; House Plan</strong>. Tap any item in
                the scene to drop a numbered pin and record its details.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Running table below the scene (Page 7) */}
      <div className="running-marks-table-wrap">
        <div className="running-table-header">
          <strong>Saved Scene Marks ({marks.length})</strong>
          <span>Tap any row to jump to its pin and edit</span>
        </div>

        {marks.length === 0 ? (
          <p className="table-empty-note">
            No items marked yet. Tap items in the scene views or add marks from
            the 3D walk-through.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="soc-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Area</th>
                  <th>Description</th>
                  <th>Why Important</th>
                  <th>Actions</th>
                  <th>Exhibit No.</th>
                </tr>
              </thead>
              <tbody>
                {marks.map((m) => (
                  <tr
                    key={m.id}
                    className={activeMarkId === m.id ? "selected-row" : ""}
                    onClick={() => {
                      setActiveArea(m.area);
                      setActiveMarkId(m.id);
                      setInlinePopoverMarkId(m.id);
                      setViewMode(m.fromMatterport ? "matterport" : "interactive");
                    }}
                  >
                    <td>
                      <strong>#{m.markNumber}</strong>
                    </td>
                    <td>
                      {SCENE_AREAS.find((a) => a.id === m.area)?.shortName ||
                        m.area}
                    </td>
                    <td>{m.description || <em>—</em>}</td>
                    <td>{m.importance || <em>—</em>}</td>
                    <td>
                      {m.actions.length > 0
                        ? m.actions
                          .map(
                            (a) =>
                              ACTION_OPTIONS.find((o) => o.id === a)?.label ||
                              a
                          )
                          .join(", ")
                        : "—"}
                    </td>
                    <td>
                      <strong>
                        {[m.exhibitNo, m.liftExhibitNo]
                          .filter(Boolean)
                          .join(" / ") || "—"}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Color-coded Feedback Screen after submission */}
      {isSubmitted && evaluation && (
        <div className="q3-feedback-screen">
          <h4>Scene Marking Feedback</h4>
          <div className="q3-feedback-legend">
            <span className="legend-pill legend-green">
              <CheckCircle size={14} /> Found ({evaluation.foundItems.length})
            </span>
            <span className="legend-pill legend-grey">
              Clutter Marked ({evaluation.clutterMarked.length} — not penalised)
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// Q5 Rough Sketch Interactive Component (Pages 10-11)
export function Q5RoughSketch({
  sketchState,
  onChangeSketch,
  q3Marks,
  isSubmitted,
}) {
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [toolMode, setToolMode] = useState("place"); // "place" | "draw"
  const [selectedExhibit, setSelectedExhibit] = useState("");

  const state = sketchState || {
    northMarked: false,
    placedItems: [],
    measurementsText: "",
    legendText: "",
    policeStation: "Ramapuram Town Police Station",
    crimeNumber: "Cr. No. 142/2026",
    sections: "BNS 103(1), 332(a), 74; POCSO 7 r/w 8",
    date: "Sunday, 14 Dec 2026",
    ioSigned: false,
    panchasSigned: false,
    hasStrokes: false,
  };

  const q3ItemsWithLabels = (q3Marks || []).map((m) => ({
    key: String(m.markNumber),
    label:
      [m.exhibitNo, m.liftExhibitNo].filter(Boolean).join("/") ||
      `#${m.markNumber}`,
    desc: m.description || `Mark #${m.markNumber}`,
  }));

  const handlePlanClick = (e) => {
    if (isSubmitted || toolMode !== "place") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const y = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));

    const label =
      selectedExhibit ||
      q3ItemsWithLabels[state.placedItems.length]?.label ||
      `Item ${state.placedItems.length + 1}`;

    const nextPlaced = [
      ...state.placedItems.filter((p) => p.label !== label),
      { id: `placed_${label}_${x}_${y}`, label, x, y },
    ];
    onChangeSketch({ ...state, placedItems: nextPlaced });
  };

  const startDraw = (e) => {
    if (isSubmitted || toolMode !== "draw" || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvasRef.current.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvasRef.current.height;
    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    setDrawing(true);
  };

  const moveDraw = (e) => {
    if (!drawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvasRef.current.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvasRef.current.height;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!drawing) return;
    setDrawing(false);
    onChangeSketch({ ...state, hasStrokes: true });
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    onChangeSketch({ ...state, hasStrokes: false, placedItems: [] });
  };

  return (
    <div className="q5-sketch-workspace">
      <div className="q5-sketch-tools">
        <div className="q5-tool-buttons">
          <button
            type="button"
            className={toolMode === "place" ? "active" : ""}
            onClick={() => setToolMode("place")}
          >
            <MapPin size={15} /> Place Q3 Exhibit Marker
          </button>
          <button
            type="button"
            className={toolMode === "draw" ? "active" : ""}
            onClick={() => setToolMode("draw")}
          >
            <Pencil size={15} /> Draw Reference / Bearing Lines
          </button>
          {!isSubmitted && (
            <button type="button" onClick={clearCanvas}>
              <RotateCcw size={15} /> Clear Sketch Marks
            </button>
          )}
        </div>

        {toolMode === "place" && q3ItemsWithLabels.length > 0 && (
          <select
            value={selectedExhibit}
            onChange={(e) => setSelectedExhibit(e.target.value)}
            disabled={isSubmitted}
          >
            <option value="">Auto-select next Q3 item / exhibit</option>
            {q3ItemsWithLabels.map((item) => (
              <option key={item.key} value={item.label}>
                {item.label} — {item.desc.slice(0, 45)}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="q5-sketch-grid">
        <div className="q5-plan-canvas-wrap" onClick={handlePlanClick}>
          <HouseFloorPlan
            activeArea={null}
            marks={[]}
            showMode="sketch"
          />
          <canvas
            ref={canvasRef}
            width={640}
            height={546}
            className={`q5-draw-canvas ${toolMode === "draw" ? "drawing-active" : ""}`}
            onMouseDown={startDraw}
            onMouseMove={moveDraw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
          />
          {state.placedItems.map((p) => (
            <div
              key={p.id}
              className="sketch-placed-marker"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              {p.label}
            </div>
          ))}
        </div>

        <div className="q5-sketch-fields">
          <label className="action-check-row">
            <input
              type="checkbox"
              disabled={isSubmitted}
              checked={state.northMarked}
              onChange={(e) =>
                onChangeSketch({ ...state, northMarked: e.target.checked })
              }
            />
            <span>
              <Compass size={15} style={{ verticalAlign: "middle" }} /> Confirm{" "}
              <strong>North</strong> is marked on the rough sketch
            </span>
          </label>

          <label className="card-field-label">
            Measurements (Two reference points or compass bearing per item)
          </label>
          <textarea
            rows={4}
            disabled={isSubmitted}
            value={state.measurementsText}
            onChange={(e) =>
              onChangeSketch({ ...state, measurementsText: e.target.value })
            }
            placeholder="e.g. Ex. 1: 1.2 m from West wall, 0.8 m from Cot edge. Ex. 3: 1.0 m from Back door (bearing 170°)..."
          />

          <label className="card-field-label">Legend</label>
          <textarea
            rows={2}
            disabled={isSubmitted}
            value={state.legendText}
            onChange={(e) =>
              onChangeSketch({ ...state, legendText: e.target.value })
            }
            placeholder="List symbols and Q3 exhibit numbers (Ex. 1, Ex. 2...)"
          />

          <div className="q5-particulars-grid">
            <div>
              <label className="card-field-label">Police Station</label>
              <input
                type="text"
                disabled={isSubmitted}
                value={state.policeStation}
                onChange={(e) =>
                  onChangeSketch({ ...state, policeStation: e.target.value })
                }
              />
            </div>
            <div>
              <label className="card-field-label">Crime Number</label>
              <input
                type="text"
                disabled={isSubmitted}
                value={state.crimeNumber}
                onChange={(e) =>
                  onChangeSketch({ ...state, crimeNumber: e.target.value })
                }
              />
            </div>
            <div>
              <label className="card-field-label">Sections</label>
              <input
                type="text"
                disabled={isSubmitted}
                value={state.sections}
                onChange={(e) =>
                  onChangeSketch({ ...state, sections: e.target.value })
                }
              />
            </div>
            <div>
              <label className="card-field-label">Date</label>
              <input
                type="text"
                disabled={isSubmitted}
                value={state.date}
                onChange={(e) =>
                  onChangeSketch({ ...state, date: e.target.value })
                }
              />
            </div>
          </div>

          <div className="q5-signatures-row">
            <label className="action-check-row">
              <input
                type="checkbox"
                disabled={isSubmitted}
                checked={state.ioSigned}
                onChange={(e) =>
                  onChangeSketch({ ...state, ioSigned: e.target.checked })
                }
              />
              <span>Signed by IO</span>
            </label>
            <label className="action-check-row">
              <input
                type="checkbox"
                disabled={isSubmitted}
                checked={state.panchasSigned}
                onChange={(e) =>
                  onChangeSketch({ ...state, panchasSigned: e.target.checked })
                }
              />
              <span>Signed by both Panchas</span>
            </label>
          </div>
        </div>
      </div>

      {/* Reference list of Q3 cards carried forward */}
      <div className="q5-carried-ref">
        <strong>
          <Eye size={15} /> Q3 Marks &amp; Exhibits Carried Forward (
          {q3ItemsWithLabels.length})
        </strong>
        <div className="q5-ref-chips">
          {q3ItemsWithLabels.length > 0 ? (
            q3ItemsWithLabels.map((item) => (
              <span key={item.key} className="ref-chip">
                {item.label}: {item.desc.slice(0, 40)}
              </span>
            ))
          ) : (
            <span className="table-empty-note">
              No Q3 marks recorded yet — place exhibit labels directly on the
              plan.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
