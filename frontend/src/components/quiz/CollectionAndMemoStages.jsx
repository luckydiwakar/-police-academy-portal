import { PlusCircle, Trash2, Info } from "lucide-react";

export function Q6CollectionRecord({
  rows,
  onChangeRows,
  checklist,
  onChangeChecklist,
  isSubmitted,
}) {
  const updateRow = (rowId, field, value) => {
    onChangeRows(
      rows.map((r) => (r.id === rowId ? { ...r, [field]: value } : r))
    );
  };

  const addControlRow = (parentRow) => {
    if (isSubmitted) return;
    const baseEx = parentRow.exhibitNo.replace(/A$/, "");
    const existingCount = rows.filter((r) => r.parentRowId === parentRow.id).length;
    const suffix = existingCount === 0 ? "A" : `A${existingCount + 1}`;
    const newRow = {
      id: `ctrl_${parentRow.id}_${suffix}`,
      parentRowId: parentRow.id,
      isControlRow: true,
      exhibitNo: `${baseEx}${suffix}`,
      description: `Control sample for ${parentRow.exhibitNo} (unstained adjacent area)`,
      whereFound: parentRow.whereFound,
      howCollected: "Sterile swab / unstained sample",
      packedIn: "Separate paper envelope",
      controlSample: "Control sample itself",
      sealedLabelled: "Yes — sealed & signed by panchas & IO",
      collectedBy: "Forensic expert",
      reason: `Control reference for ${parentRow.exhibitNo}`,
      precautions: "Collect from clean unstained adjacent surface with fresh gloves",
    };

    const idx = rows.findIndex((r) => r.id === parentRow.id);
    const next = [...rows];
    next.splice(idx + 1, 0, newRow);
    onChangeRows(next);
  };

  const removeControlRow = (rowId) => {
    if (isSubmitted) return;
    onChangeRows(rows.filter((r) => r.id !== rowId));
  };

  return (
    <div className="q6-collection-wrap">
      <div className="spec-info-banner">
        <Info size={17} />
        <p>
          <strong>Note:</strong> This is your collection record. In the field,
          these details go into the SoC panchanama. The seizure memo carries only
          the particulars of each item and the reason for seizure.
        </p>
      </div>

      <div className="q6-common-checklist">
        <strong>Common Pre-Collection Protocol</strong>
        <label className="action-check-row">
          <input
            type="checkbox"
            disabled={isSubmitted}
            checked={Boolean(checklist?.photoBefore)}
            onChange={(e) =>
              onChangeChecklist({ ...checklist, photoBefore: e.target.checked })
            }
          />
          <span>
            Photographed and videographed in place, with number marker, before
            collection.
          </span>
        </label>
        <label className="action-check-row">
          <input
            type="checkbox"
            disabled={isSubmitted}
            checked={Boolean(checklist?.printsFirst)}
            onChange={(e) =>
              onChangeChecklist({ ...checklist, printsFirst: e.target.checked })
            }
          />
          <span>
            Fingerprints lifted from glasses, bottle and back-door handle before
            packing.
          </span>
        </label>
        <label className="action-check-row">
          <input
            type="checkbox"
            disabled={isSubmitted}
            checked={Boolean(checklist?.freshGloves)}
            onChange={(e) =>
              onChangeChecklist({ ...checklist, freshGloves: e.target.checked })
            }
          />
          <span>Fresh gloves used for each item; each item packed separately.</span>
        </label>
      </div>

      {rows.length === 0 ? (
        <div className="empty-carried-box">
          No exhibits were marked &quot;Seize&quot; or &quot;Lift fingerprints /
          cast an impression&quot; in Q3. Missed items do not appear here — review
          the common collection protocol above and submit to continue.
        </div>
      ) : (
        <div className="table-scroll">
          <table className="soc-table q6-table">
            <thead>
              <tr>
                <th>Exhibit &amp; Item</th>
                <th>How collected</th>
                <th>Packed in</th>
                <th>Control sample</th>
                <th>Sealed &amp; labelled</th>
                <th>Collected by</th>
                <th>Reason for seizure</th>
                <th>Precautions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={r.isControlRow ? "control-row" : ""}>
                  <td>
                    <div className="q6-exhibit-cell">
                      <strong>{r.exhibitNo}</strong>
                      <span>{r.description}</span>
                      <small>Found: {r.whereFound}</small>
                      {!r.isControlRow && !isSubmitted && (
                        <button
                          type="button"
                          className="btn-link-sm"
                          onClick={() => addControlRow(r)}
                        >
                          <PlusCircle size={13} /> Add Control Sample Row
                        </button>
                      )}
                      {r.isControlRow && !isSubmitted && (
                        <button
                          type="button"
                          className="btn-link-danger"
                          onClick={() => removeControlRow(r.id)}
                        >
                          <Trash2 size={13} /> Remove Control
                        </button>
                      )}
                    </div>
                  </td>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={r.howCollected}
                      onChange={(e) =>
                        updateRow(r.id, "howCollected", e.target.value)
                      }
                      placeholder="e.g. gloved hands by base, moist sterile swab, clean forceps, tape lift, cast"
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={r.packedIn}
                      onChange={(e) => updateRow(r.id, "packedIn", e.target.value)}
                      placeholder="e.g. paper envelope, paper bag, rigid box; air-dried if wet"
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={r.controlSample}
                      onChange={(e) =>
                        updateRow(r.id, "controlSample", e.target.value)
                      }
                      placeholder="Needed? From where?"
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={r.sealedLabelled}
                      onChange={(e) =>
                        updateRow(r.id, "sealedLabelled", e.target.value)
                      }
                      placeholder="Sealed & signed label"
                    />
                  </td>
                  <td>
                    <select
                      disabled={isSubmitted}
                      value={r.collectedBy}
                      onChange={(e) =>
                        updateRow(r.id, "collectedBy", e.target.value)
                      }
                    >
                      <option value="IO">IO</option>
                      <option value="Forensic expert">Forensic expert</option>
                      <option value="Fingerprint expert">
                        Fingerprint expert
                      </option>
                    </select>
                  </td>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={r.reason}
                      onChange={(e) => updateRow(r.id, "reason", e.target.value)}
                      placeholder="One-line reason for seizure"
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={r.precautions}
                      onChange={(e) =>
                        updateRow(r.id, "precautions", e.target.value)
                      }
                      placeholder="e.g. cast footprints before walking nearby"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function Q7SeizureProcedure({
  question,
  subAnswers,
  onChangeSubAnswers,
  isSubmitted,
}) {
  return (
    <div className="q7-subquestions-list">
      {question.subQuestions.map((sub) => (
        <div key={sub.key} className="q7-subquestion-item">
          <label className="answer-label">
            <span>
              <strong>{sub.key}.</strong> {sub.prompt}
            </span>
          </label>
          <textarea
            className="written-answer q7-textarea"
            rows={2}
            disabled={isSubmitted}
            value={subAnswers?.[sub.key] || ""}
            onChange={(e) =>
              onChangeSubAnswers({
                ...(subAnswers || {}),
                [sub.key]: e.target.value,
              })
            }
            placeholder="Type your concise answer..."
          />
        </div>
      ))}
    </div>
  );
}

export function Q8SeizureMemoReview({
  memo,
  onChangeMemo,
  isSubmitted,
}) {
  const updateHeader = (field, value) => {
    if (isSubmitted) return;
    onChangeMemo({
      ...memo,
      [field]: value,
      correctionsCount: (memo.correctionsCount || 0) + 1,
    });
  };

  const updateExhibit = (idx, field, value) => {
    if (isSubmitted) return;
    const nextExhibits = memo.exhibits.map((ex, i) =>
      i === idx ? { ...ex, [field]: value } : ex
    );
    onChangeMemo({
      ...memo,
      exhibits: nextExhibits,
      correctionsCount: (memo.correctionsCount || 0) + 1,
    });
  };

  return (
    <div className="q8-memo-wrap">
      <div className="spec-info-banner">
        <Info size={17} />
        <p>
          Generated in NPA&apos;s Seizure Memo format from your Q6 Collection
          Record. Review every field, edit if needed, and confirm. Corrections
          are recorded (this review step is not scored).
        </p>
      </div>

      <div className="memo-header-grid">
        <div>
          <label className="card-field-label">Police Station</label>
          <input
            type="text"
            disabled={isSubmitted}
            value={memo.policeStation}
            onChange={(e) => updateHeader("policeStation", e.target.value)}
          />
        </div>
        <div>
          <label className="card-field-label">Crime Number</label>
          <input
            type="text"
            disabled={isSubmitted}
            value={memo.crimeNumber}
            onChange={(e) => updateHeader("crimeNumber", e.target.value)}
          />
        </div>
        <div>
          <label className="card-field-label">Sections</label>
          <input
            type="text"
            disabled={isSubmitted}
            value={memo.sections}
            onChange={(e) => updateHeader("sections", e.target.value)}
          />
        </div>
        <div>
          <label className="card-field-label">Place of Seizure</label>
          <input
            type="text"
            disabled={isSubmitted}
            value={memo.placeOfSeizure}
            onChange={(e) => updateHeader("placeOfSeizure", e.target.value)}
          />
        </div>
        <div className="memo-full-span">
          <label className="card-field-label">Independent Panchas</label>
          <input
            type="text"
            disabled={isSubmitted}
            value={memo.panchas}
            onChange={(e) => updateHeader("panchas", e.target.value)}
          />
        </div>
      </div>

      {memo.exhibits.length === 0 ? (
        <div className="empty-carried-box">
          No exhibits carried forward from Q6. Confirm the seizure memo header to
          proceed (the standard ideal seizure memo will be provided in Q16).
        </div>
      ) : (
        <div className="table-scroll">
          <table className="soc-table">
            <thead>
              <tr>
                <th>Exhibit No.</th>
                <th>Date</th>
                <th>Officer Who Seized It</th>
                <th>Seized From</th>
                <th>Particulars</th>
                <th>Reason for Seizure</th>
              </tr>
            </thead>
            <tbody>
              {memo.exhibits.map((ex, idx) => (
                <tr key={idx}>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={ex.exhibitNo}
                      onChange={(e) =>
                        updateExhibit(idx, "exhibitNo", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={ex.date}
                      onChange={(e) => updateExhibit(idx, "date", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={ex.officer}
                      onChange={(e) =>
                        updateExhibit(idx, "officer", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={ex.seizedFrom}
                      onChange={(e) =>
                        updateExhibit(idx, "seizedFrom", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={ex.particulars}
                      onChange={(e) =>
                        updateExhibit(idx, "particulars", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={ex.reason}
                      onChange={(e) =>
                        updateExhibit(idx, "reason", e.target.value)
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {memo.correctionsCount > 0 && (
        <p className="corrections-note">
          Recorded edits/corrections: {memo.correctionsCount}
        </p>
      )}
    </div>
  );
}
