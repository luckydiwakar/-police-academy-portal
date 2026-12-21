import { useState } from "react";
import {
  FileText,
  Search,
  PlusCircle,
  Building2,
  Calendar,
  User,
  MapPin,
  Printer,
  X,
  ArrowLeft,
  Eye,
  FileCheck
} from "lucide-react";
import "./ViewFIR.css";

// Baseline official training FIR records
const DEFAULT_RECORDS = [
  {
    id: "FIR/2026/NPA/0078",
    firNumber: "FIR/2026/NPA/0078",
    policeStation: "SVP NPA Police Station",
    district: "Rangareddy",
    state: "Telangana",
    dateOfIncident: "2026-04-20",
    timeOfIncident: "04:00",
    registeredAt: "2026-04-20T10:20:00.000Z",
    offenceType: "Murder & Robbery (BNS Sections 101, 103, 303(2), 123)",
    actsSections: "Bharatiya Nyaya Sanhita, 2023 - Sec 101, 103, 303(2), 123",
    informationType: "Written",
    generalDiaryNo: "GD Entry No. 04 / 10:20 hrs",
    complainantName: "Karishma Sundaram",
    fatherOrHusbandName: "Shubham Sundaram",
    mobileNumber: "9876543210",
    email: "karishma.sundaram@example.com",
    address: "House No. 101, NPA Colony, Shivarampally, Hyderabad - 500052",
    gender: "Female",
    age: "28",
    nationality: "Indian",
    occupation: "Call Centre Executive",
    incidentLocation: "House No. 101, NPA Colony, Shivarampally, Hyderabad - 500052",
    distanceDirection: "North East, 2 km from Police Station",
    incidentDescription:
      "Complainant found her parents unconscious at home on returning from her scheduled night shift and called an ambulance. Cash amounting to Rs 1,00,000 and her father's phone were missing.",
    suspectInfo: "Unknown. Two unidentified persons seen fleeing vicinity in dark clothing.",
    witnessInfo: "Ramesh Verma (Neighbor, House 102, Mob: 9848012345).",
    propertyStolen: "Cash currency Rs. 1,00,000/- and Samsung Galaxy smartphone",
    propertyValue: "₹1,00,000",
    officerName: "Sample Probationer",
    officerRank: "Inspector (SHO)",
    badgeNumber: "TS-7821",
    status: "Active Investigation",
    statusColor: "status-active"
  },
  {
    id: "FIR/2026/NPA/0042",
    firNumber: "FIR/2026/NPA/0042",
    policeStation: "SVP NPA Police Station",
    district: "Rangareddy",
    state: "Telangana",
    dateOfIncident: "2026-04-14",
    timeOfIncident: "21:15",
    registeredAt: "2026-04-14T23:00:00.000Z",
    offenceType: "Firing of Weapons & Attempted Homicide (BNS 109, Arms Act 25/27)",
    actsSections: "Bharatiya Nyaya Sanhita, 2023 - Sec 109; Indian Arms Act Sec 25/27",
    informationType: "Written",
    generalDiaryNo: "GD Entry No. 18 / 23:00 hrs",
    complainantName: "Vikram Rathore",
    fatherOrHusbandName: "Devendra Rathore",
    mobileNumber: "9440123456",
    email: "vikram.rathore@example.com",
    address: "Plot 45, Golden Heights, Rajendranagar, Hyderabad",
    gender: "Male",
    age: "36",
    nationality: "Indian",
    occupation: "Civil Contractor",
    incidentLocation: "Outside Blue Orchid Banquet Hall, Rajendranagar Ring Road",
    distanceDirection: "South West, 4.5 km from PS",
    incidentDescription:
      "Unidentified assailants on a black motorbike discharged three rounds of firearm ammunition towards complainant vehicle following a business altercation. No fatal casualties; vehicle windshield damaged.",
    suspectInfo: "Two males, helmeted, riding unmarked black Pulsar motorcycle.",
    witnessInfo: "Security Guard K. Srinivas (Duty post entry gate, Banquet hall).",
    propertyStolen: "Empty cartridges recovered from spot (7.65mm calibre).",
    propertyValue: "N/A",
    officerName: "R. K. Sharma",
    officerRank: "Sub-Inspector",
    badgeNumber: "TS-5510",
    status: "Chargesheeted",
    statusColor: "status-chargesheet"
  }
];

function ViewFIR({ onBack, onRegisterNew, initialSelectedFIRNo }) {
  const [firs] = useState(() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem("svpnpa_submitted_firs") || "[]"
      );
      // Combine submitted FIRs with default records
      const combined = [...stored, ...DEFAULT_RECORDS];
      // Deduplicate by firNumber
      const unique = [];
      const seen = new Set();
      for (const item of combined) {
        if (!seen.has(item.firNumber)) {
          seen.add(item.firNumber);
          unique.push(item);
        }
      }
      return unique;
    } catch {
      return DEFAULT_RECORDS;
    }
  });

  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState("All");
  const [selectedFIR, setSelectedFIR] = useState(() => {
    if (!initialSelectedFIRNo) return null;
    try {
      const stored = JSON.parse(
        localStorage.getItem("svpnpa_submitted_firs") || "[]"
      );
      const combined = [...stored, ...DEFAULT_RECORDS];
      return combined.find(f => f.firNumber === initialSelectedFIRNo) || null;
    } catch {
      return null;
    }
  });

  const filteredFirs = firs.filter(item => {
    const term = search.toLowerCase().trim();
    const matchesSearch =
      !term ||
      item.firNumber?.toLowerCase().includes(term) ||
      item.complainantName?.toLowerCase().includes(term) ||
      item.offenceType?.toLowerCase().includes(term) ||
      item.policeStation?.toLowerCase().includes(term) ||
      item.actsSections?.toLowerCase().includes(term);

    if (!matchesSearch) return false;

    if (filterTab === "All") return true;
    if (filterTab === "Active") return item.status === "Active Investigation" || item.status === "Registered";
    if (filterTab === "Chargesheeted") return item.status === "Chargesheeted";
    return true;
  });

  return (
    <div className="view-fir-page">
      {/* Top Bar */}
      <header className="vfir-header">
        <div className="vfir-header-inner">
          <div className="vfir-brand">
            <div className="vfir-emblem">
              <img src="/emblem.svg" alt="Emblem" />
            </div>
            <div>
              <span>CENTRAL LAW ENFORCEMENT & ACADEMY RECORDS</span>
              <h1>First Information Report (FIR) Repository</h1>
              <p>Under Section 173 of Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023</p>
            </div>
          </div>

          <div className="vfir-header-actions">
            <button
              type="button"
              className="btn-new-fir"
              onClick={onRegisterNew}
            >
              <PlusCircle size={17} /> Register New FIR
            </button>
            <button
              type="button"
              className="btn-back"
              onClick={onBack}
            >
              <ArrowLeft size={16} /> Back
            </button>
          </div>
        </div>
      </header>

      <main className="vfir-container">
        {/* Search and Filters Bar */}
        <section className="vfir-controls-card">
          <div className="vfir-search-row">
            <div className="vfir-search-wrap">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search by FIR number, complainant name, offence, or BNS section..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => setSearch("")}
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="vfir-stats-pill">
              <FileCheck size={16} />
              <strong>{firs.length}</strong> Total FIR Records
            </div>
          </div>

          <div className="vfir-tabs">
            <button
              type="button"
              className={filterTab === "All" ? "active" : ""}
              onClick={() => setFilterTab("All")}
            >
              All Records ({firs.length})
            </button>
            <button
              type="button"
              className={filterTab === "Active" ? "active" : ""}
              onClick={() => setFilterTab("Active")}
            >
              Active Investigations
            </button>
            <button
              type="button"
              className={filterTab === "Chargesheeted" ? "active" : ""}
              onClick={() => setFilterTab("Chargesheeted")}
            >
              Chargesheeted
            </button>
          </div>
        </section>

        {/* FIR Cards Grid */}
        <section className="vfir-grid">
          {filteredFirs.map(fir => {
            const isSelected = selectedFIR?.firNumber === fir.firNumber;

            return (
              <div
                key={fir.firNumber}
                className={`vfir-card ${isSelected ? "selected-card" : ""}`}
              >
                <div className="vfir-card-top">
                  <div>
                    <span className="vfir-eyebrow">FORM IIF-1 · SEC 173 BNSS</span>
                    <h3>{fir.firNumber}</h3>
                  </div>
                  <span
                    className={`vfir-status-badge ${
                      fir.status === "Chargesheeted" ? "chargesheet" : "active"
                    }`}
                  >
                    {fir.status || "Registered"}
                  </span>
                </div>

                <div className="vfir-offence-strip">
                  <strong>{fir.offenceType}</strong>
                  <p>{fir.actsSections}</p>
                </div>

                <div className="vfir-details-grid">
                  <div>
                    <span className="d-label"><User size={13} /> Complainant</span>
                    <strong>{fir.complainantName}</strong>
                  </div>
                  <div>
                    <span className="d-label"><Building2 size={13} /> Police Station</span>
                    <strong>{fir.policeStation}</strong>
                  </div>
                  <div>
                    <span className="d-label"><Calendar size={13} /> Incident Date</span>
                    <strong>{fir.dateOfIncident} ({fir.timeOfIncident})</strong>
                  </div>
                  <div>
                    <span className="d-label"><MapPin size={13} /> District</span>
                    <strong>{fir.district}, {fir.state}</strong>
                  </div>
                </div>

                <div className="vfir-card-footer">
                  <span className="vfir-officer">
                    Officer: <strong>{fir.officerName || "Probationer Officer"}</strong>
                  </span>
                  <button
                    type="button"
                    className="vfir-view-btn"
                    onClick={() => setSelectedFIR(fir)}
                  >
                    <Eye size={15} /> View Full FIR (IIF-1)
                  </button>
                </div>
              </div>
            );
          })}

          {filteredFirs.length === 0 && (
            <div className="vfir-no-results">
              <FileText size={42} />
              <h3>No FIR Records Found</h3>
              <p>No recorded FIR matches your search filter "{search}".</p>
              <button
                type="button"
                className="btn-new-fir"
                onClick={onRegisterNew}
              >
                <PlusCircle size={16} /> Register a New FIR
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Official Police FIR Document Viewer Modal */}
      {selectedFIR && (
        <div className="fir-modal-overlay" onClick={() => setSelectedFIR(null)}>
          <div
            className="fir-modal-dialog"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Actions Header */}
            <div className="fir-modal-actions-bar">
              <div className="modal-title-wrap">
                <span className="badge">OFFICIAL LEGAL DOCUMENT</span>
                <h2>Integrated Investigation Form (IIF-1)</h2>
              </div>
              <div className="modal-btns">
                <button
                  type="button"
                  className="modal-print-btn"
                  onClick={() => window.print()}
                >
                  <Printer size={16} /> Print FIR
                </button>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setSelectedFIR(null)}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Printable Official Document Body */}
            <div className="official-fir-document">
              {/* Document Header */}
              <div className="doc-header">
                <div className="doc-emblem">
                  <img src="/emblem.svg" alt="Emblem" />
                </div>
                <div className="doc-header-text">
                  <span>FORM - IIF 1</span>
                  <h2>FIRST INFORMATION REPORT</h2>
                  <p>(Under Section 173 Bharatiya Nagarik Suraksha Sanhita, 2023)</p>
                  <strong>SARDAR VALLABHBHAI PATEL NATIONAL POLICE ACADEMY</strong>
                </div>
                <div className="doc-qr-box">
                  <div className="qr-sim">
                    <span>QR VERIFY</span>
                  </div>
                  <span className="qr-id">{selectedFIR.firNumber}</span>
                </div>
              </div>

              {/* Box 1: Administrative Grid */}
              <table className="doc-table">
                <tbody>
                  <tr>
                    <td style={{ width: "25%" }}>
                      <span className="t-label">1. District</span>
                      <strong>{selectedFIR.district}</strong>
                    </td>
                    <td style={{ width: "25%" }}>
                      <span className="t-label">Police Station</span>
                      <strong>{selectedFIR.policeStation}</strong>
                    </td>
                    <td style={{ width: "25%" }}>
                      <span className="t-label">Year</span>
                      <strong>2026</strong>
                    </td>
                    <td style={{ width: "25%" }}>
                      <span className="t-label">FIR No.</span>
                      <strong className="fir-num-strong">{selectedFIR.firNumber}</strong>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2}>
                      <span className="t-label">Date & Time of Registration</span>
                      <strong>
                        {selectedFIR.registeredAt
                          ? new Date(selectedFIR.registeredAt).toLocaleString("en-IN")
                          : "20-04-2026, 10:20:00 AM"}
                      </strong>
                    </td>
                    <td colSpan={2}>
                      <span className="t-label">General Diary Reference Entry</span>
                      <strong>{selectedFIR.generalDiaryNo || "GD Entry No. 04 / 10:20 hrs"}</strong>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Box 2: Acts and Sections */}
              <div className="doc-section-box">
                <div className="box-heading">2. Acts and Sections</div>
                <div className="box-body">
                  <table className="doc-subtable">
                    <thead>
                      <tr>
                        <th>Sr.</th>
                        <th>Act Name</th>
                        <th>Penal Sections</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>1</td>
                        <td>Bharatiya Nyaya Sanhita (BNS), 2023</td>
                        <td>
                          <strong>{selectedFIR.actsSections || "Sections 101, 103, 303(2), 123"}</strong>
                        </td>
                      </tr>
                      <tr>
                        <td>2</td>
                        <td>Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023</td>
                        <td>Section 173 (Cognizable Offence Registration)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Box 3: Occurrence of Offence */}
              <div className="doc-section-box">
                <div className="box-heading">3. Occurrence of Offence</div>
                <div className="box-body grid-3">
                  <div>
                    <span className="t-label">Day of Occurrence:</span>
                    <strong>Monday</strong>
                  </div>
                  <div>
                    <span className="t-label">Date of Incident:</span>
                    <strong>{selectedFIR.dateOfIncident}</strong>
                  </div>
                  <div>
                    <span className="t-label">Time of Occurrence:</span>
                    <strong>{selectedFIR.timeOfIncident || "04:00 - 08:00 hrs"}</strong>
                  </div>
                </div>
              </div>

              {/* Box 4 & 5: Information Type & Place of Occurrence */}
              <div className="doc-section-box">
                <div className="box-heading">4. Type of Information & 5. Place of Occurrence</div>
                <div className="box-body">
                  <p>
                    <strong>(a) Type of Information:</strong> {selectedFIR.informationType || "Written"}
                  </p>
                  <p>
                    <strong>(b) Direction and distance from Police Station:</strong>{" "}
                    {selectedFIR.distanceDirection || "North East, 2 km"}
                  </p>
                  <p>
                    <strong>(c) Exact Crime Scene Address:</strong>{" "}
                    {selectedFIR.incidentLocation}
                  </p>
                </div>
              </div>

              {/* Box 6: Complainant / Informant */}
              <div className="doc-section-box">
                <div className="box-heading">6. Complainant / Informant Particulars</div>
                <div className="box-body grid-2">
                  <div>
                    <span className="t-label">(a) Name:</span>
                    <strong>{selectedFIR.complainantName}</strong>
                  </div>
                  <div>
                    <span className="t-label">(b) Father's / Husband's Name:</span>
                    <strong>{selectedFIR.fatherOrHusbandName}</strong>
                  </div>
                  <div>
                    <span className="t-label">(c) Gender / Age:</span>
                    <strong>{selectedFIR.gender}, {selectedFIR.age} Years</strong>
                  </div>
                  <div>
                    <span className="t-label">(d) Nationality:</span>
                    <strong>{selectedFIR.nationality || "Indian"}</strong>
                  </div>
                  <div>
                    <span className="t-label">(e) Mobile Contact:</span>
                    <strong>+91 {selectedFIR.mobileNumber}</strong>
                  </div>
                  <div>
                    <span className="t-label">(f) Email ID:</span>
                    <strong>{selectedFIR.email}</strong>
                  </div>
                  <div className="span-full">
                    <span className="t-label">(g) Complete Residential Address:</span>
                    <p>{selectedFIR.address}</p>
                  </div>
                </div>
              </div>

              {/* Box 7: Details of Suspects */}
              <div className="doc-section-box">
                <div className="box-heading">7. Details of Known / Suspected / Unknown Accused</div>
                <div className="box-body">
                  <p>{selectedFIR.suspectInfo || "Unknown accused persons."}</p>
                </div>
              </div>

              {/* Box 8 & 9 & 10: Property Particulars */}
              <div className="doc-section-box">
                <div className="box-heading">8. Stolen / Involved Property Particulars</div>
                <div className="box-body grid-2">
                  <div>
                    <span className="t-label">Particulars of Property:</span>
                    <strong>{selectedFIR.propertyStolen || "Cash currency and smartphone"}</strong>
                  </div>
                  <div>
                    <span className="t-label">Total Estimated Value:</span>
                    <strong style={{ color: "#b91c1c" }}>
                      {selectedFIR.propertyValue || "₹1,00,000"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Box 12: Contents of Complaint */}
              <div className="doc-section-box">
                <div className="box-heading">12. Contents of Complaint / Statement of Informant</div>
                <div className="box-body complaint-narrative">
                  <p>{selectedFIR.incidentDescription}</p>
                </div>
              </div>

              {/* Box 13: Action Taken */}
              <div className="doc-section-box">
                <div className="box-heading">13. Action Taken & Investigation Direction</div>
                <div className="box-body">
                  <p>
                    Since the above report reveals commission of cognizable offence(s) as mentioned at item
                    No. 2, registered the case and directed{" "}
                    <strong>{selectedFIR.officerName || "Sample Probationer"} ({selectedFIR.officerRank || "Inspector"})</strong>{" "}
                    to take up investigation under Section 176 BNSS.
                  </p>
                </div>
              </div>

              {/* Signatures and Procedure */}
              <div className="doc-signatures-box">
                <div className="sig-left">
                  <div className="sig-line">
                    <span className="sig-seal-mark">✓ ADMITTED & SIGNED</span>
                  </div>
                  <p>Signature / Thumb Impression of Informant</p>
                  <small>FIR read over & explained to informant</small>
                </div>

                <div className="sig-center">
                  <div className="official-stamp-circle">
                    <span>POLICE STATION SEAL</span>
                    <strong>SVPNPA</strong>
                    <small>HYDERABAD</small>
                  </div>
                </div>

                <div className="sig-right">
                  <div className="sig-line">
                    <strong>{selectedFIR.officerName || "Sample Probationer"}</strong>
                  </div>
                  <p>Signature of Officer In Charge, Police Station</p>
                  <span>Rank: {selectedFIR.officerRank || "Inspector (SHO)"}</span>
                  <span>Number: {selectedFIR.badgeNumber || "TS-7821"}</span>
                </div>
              </div>

              {/* Footer Notice */}
              <div className="doc-footer-legal">
                <span>
                  Notice: Copy of this First Information Report has been furnished forthwith to the
                  complainant / informant free of cost in compliance with Section 173(2) of BNSS.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ViewFIR;
