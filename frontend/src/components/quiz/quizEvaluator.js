import {
  IDEAL_SEIZURE_MEMO,
  Q10_BODY_FEATURES,
  Q14_ASPECTS,
  Q3_CLUTTER_ITEMS,
  Q3_MUST_FIND_ITEMS,
  SCENE_AREAS,
  STAGES,
} from "./case1Data";

export function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\w\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Match an answer against AND-of-OR keyword groups
export function matchesGroups(answerText, groups) {
  if (!groups || groups.length === 0) return false;
  const norm = normalizeText(answerText);
  if (!norm) return false;

  return groups.every((orGroup) =>
    orGroup.some((term) => norm.includes(normalizeText(term)))
  );
}

// Detect prohibited laboratory/legal conclusions written as established fact
export function detectNeutralWordingViolations(text, options = {}) {
  const raw = String(text || "").toLowerCase();
  const violations = [];

  if (!raw.trim()) return violations;

  // Check "blood" stated as fact (ignore careful phrasing like "may be blood", "suspected blood", "whether blood", "not blood")
  const hasBloodWord = /\b(blood|bloodstain|bloodstained|bloodstains)\b/i.test(raw);
  const qualifiedBlood =
    /\b(may be blood|appears to be blood|suspected blood|possible blood|whether blood|if blood|not confirmed as blood|resembling blood|blood-like)\b/i.test(
      raw
    );
  if (hasBloodWord && !qualifiedBlood) {
    violations.push(
      'Described stain as "blood" as fact — only the laboratory can confirm blood (write "reddish-brown stains").'
    );
  }

  // Check "semen" stated as fact
  const hasSemenWord = /\bsemen\b/i.test(raw);
  const qualifiedSemen =
    /\b(whether semen|suspected semen|rule out semen|signs of semen|not semen)\b/i.test(raw);
  if (hasSemenWord && !qualifiedSemen) {
    violations.push(
      'Stated "semen" as fact — only the laboratory can confirm biological fluids.'
    );
  }

  // Check "rape" / "raped" stated as fact
  const hasRapeWord = /\b(rape|raped)\b/i.test(raw);
  const qualifiedRape =
    /\b(no conclusion of rape|cannot conclude rape|whether she was raped|not conclude rape)\b/i.test(
      raw
    );
  if (hasRapeWord && !qualifiedRape) {
    violations.push(
      'Stated "rape" as a fact — only the post-mortem/FSL and investigation can establish that.'
    );
  }

  if (options.checkBiteMark) {
    const hasBiteWord = /\bbite\s*marks?\b/i.test(raw);
    const hasLikeQualifier = /\bbite[-\s]*mark[-\s]*like\b/i.test(raw);
    if (hasBiteWord && !hasLikeQualifier) {
      violations.push(
        'Wrote "bite marks" as fact — use neutral wording such as "bite-mark-like injury".'
      );
    }
  }

  return violations;
}

// Split probationer free text into clauses and flag unmatched statements to faculty
export function findExtraClausesForFaculty(text, pointList) {
  const raw = String(text || "").trim();
  if (!raw) return [];

  const clauses = raw
    .split(/[\n.;]+/)
    .map((c) => c.trim())
    .filter((c) => c.length >= 12);

  const flagged = [];
  for (const clause of clauses) {
    const matchedAny = pointList.some(
      (pt) => pt.groups && matchesGroups(clause, pt.groups)
    );
    if (!matchedAny) {
      flagged.push(clause);
    }
  }
  return flagged.slice(0, 6);
}

export function evaluateFreeTextQuestion(question, answerText, options = {}) {
  const trimmed = String(answerText || "").trim();
  const pointsCovered = [];
  const pointsMissed = [];
  const criticalMissed = [];
  const idealPoints = Array.isArray(question.idealPoints)
    ? question.idealPoints
    : [];
  const groupedPoints = idealPoints.filter(
    (pt) => Array.isArray(pt.groups) && pt.groups.length > 0
  );

  for (const pt of groupedPoints) {
    const matched = matchesGroups(trimmed, pt.groups);
    if (matched) {
      pointsCovered.push(pt);
    } else {
      pointsMissed.push(pt);
      if (pt.critical) {
        criticalMissed.push(pt.text);
      }
    }
  }

  const extraFlaggedToFaculty = findExtraClausesForFaculty(
    trimmed,
    groupedPoints
  );

  const neutralViolations = options.enforceNeutral
    ? detectNeutralWordingViolations(trimmed, { checkBiteMark: false })
    : [];

  const criticalViolations = [...criticalMissed, ...neutralViolations];

  // Q13 also checks exhibit consistency with Q8/Q5
  if (options.q13ConsistencyCheck) {
    const { seizureMemo, sketchState } = options.q13ConsistencyCheck;
    const memoExhibits = (seizureMemo?.exhibits || [])
      .map((ex) => ex.exhibitNo)
      .filter(Boolean);
    const norm = normalizeText(trimmed);

    if (
      memoExhibits.length > 0 &&
      !memoExhibits.some((exNo) => norm.includes(normalizeText(exNo)))
    ) {
      criticalViolations.push(
        `[Critical] Panchanama should reference the exact exhibit numbers from your seizure memo / rough sketch (e.g. ${memoExhibits
          .slice(0, 3)
          .join(", ")}).`
      );
    }

    if (
      sketchState &&
      sketchState.placedItems?.length > 0 &&
      !/(cm|m\b|meter|metre|feet|ft|inch)/i.test(trimmed)
    ) {
      criticalViolations.push(
        "[Critical] Include consistent units of measurement (e.g. m / cm / ft) matching your rough sketch and seizure memo."
      );
    }
  }

  const totalPoints = groupedPoints.length;
  const scoreRatio =
    totalPoints > 0
      ? pointsCovered.length / totalPoints
      : trimmed
        ? 1
        : 0;
  const passed =
    Boolean(trimmed) &&
    criticalViolations.length === 0 &&
    scoreRatio >= 0.5;

  return {
    questionId: question.id,
    answered: Boolean(trimmed),
    pointsCovered,
    pointsMissed,
    criticalViolations,
    extraFlaggedToFaculty,
    passed,
    scorePercent: Math.round(scoreRatio * 100),
  };
}

// Q3 Scene Marking Evaluator
export function evaluateQ3Marks(marks) {
  const list = Array.isArray(marks) ? marks : [];
  const foundItems = [];
  const missedItems = [];
  const clutterMarked = [];
  const criticalViolations = [];
  const itemFeedback = [];

  for (const target of Q3_MUST_FIND_ITEMS) {
    const matchingMark = list.find((m) => {
      if (m.area === target.area) {
        const dx = (m.x || 0) - target.x;
        const dy = (m.y || 0) - target.y;
        if (Math.hypot(dx, dy) <= target.radius) return true;
      }
      if (target.secondaryArea && m.area === target.secondaryArea) {
        const dx2 = (m.x || 0) - target.secondaryX;
        const dy2 = (m.y || 0) - target.secondaryY;
        if (Math.hypot(dx2, dy2) <= target.radius) return true;
      }
      // Fallback: linked by keyword if marked on Matterport room card
      if (m.fromMatterport && m.area === target.area) {
        const text = normalizeText(`${m.description} ${m.importance}`);
        return target.acceptableKeywords.some((kw) =>
          text.includes(normalizeText(kw))
        );
      }
      return false;
    });

    if (matchingMark) {
      const descText = normalizeText(matchingMark.description);
      const reasonText = normalizeText(matchingMark.importance);
      const descOk =
        descText.length >= 10 &&
        target.acceptableKeywords.some((kw) => descText.includes(kw));

      const matchedReasons = target.importantReasons.filter((r) =>
        matchesGroups(reasonText, r.groups)
      );

      const selectedActions = matchingMark.actions || [];
      const missingActions = target.requiredActions.filter(
        (act) => !selectedActions.includes(act)
      );

      const neutralErrors = detectNeutralWordingViolations(
        matchingMark.description
      );
      if (neutralErrors.length > 0) {
        neutralErrors.forEach((err) =>
          criticalViolations.push(`Mark #${matchingMark.markNumber} (${target.title}): ${err}`)
        );
      }

      foundItems.push(target);
      itemFeedback.push({
        target,
        mark: matchingMark,
        descOk,
        matchedReasons,
        missedReasons: target.importantReasons.filter(
          (r) => !matchedReasons.includes(r)
        ),
        missingActions,
        neutralErrors,
      });
    } else {
      missedItems.push(target);
      if (target.critical) {
        criticalViolations.push(`[Critical] ${target.criticalReason}`);
      }
    }
  }

  // Check clutter / extra marks not matched to must-find items
  const matchedMarkIds = new Set(itemFeedback.map((f) => f.mark.id));
  const extraFlaggedToFaculty = [];

  for (const m of list) {
    if (matchedMarkIds.has(m.id)) continue;

    const neutralErrors = detectNeutralWordingViolations(m.description);
    if (neutralErrors.length > 0) {
      neutralErrors.forEach((err) =>
        criticalViolations.push(`Mark #${m.markNumber}: ${err}`)
      );
    }

    const isKnownClutter = Q3_CLUTTER_ITEMS.some(
      (c) =>
        c.area === m.area &&
        Math.hypot((m.x || 0) - c.x, (m.y || 0) - c.y) <= c.radius
    );

    if (isKnownClutter) {
      clutterMarked.push(m);
    } else {
      clutterMarked.push(m);
      if (m.description?.trim()) {
        extraFlaggedToFaculty.push(
          `Mark #${m.markNumber} (${m.area}): ${m.description.trim()}`
        );
      }
    }
  }

  const scorePercent = Math.round(
    (foundItems.length / Q3_MUST_FIND_ITEMS.length) * 100
  );
  const passed =
    criticalViolations.length === 0 && foundItems.length >= Math.ceil(Q3_MUST_FIND_ITEMS.length * 0.5);

  return {
    questionId: "Q3",
    answered: list.length > 0,
    foundItems,
    missedItems,
    clutterMarked,
    itemFeedback,
    criticalViolations,
    extraFlaggedToFaculty,
    passed,
    scorePercent,
  };
}

// Q5 Rough Sketch Evaluator
export function evaluateQ5Sketch(sketchState, q3Marks) {
  const s = sketchState || {};
  const pointsCovered = [];
  const pointsMissed = [];

  const q3Exhibits = (q3Marks || []).filter((m) => m.exhibitNo);

  const checks = [
    {
      id: "q5_north",
      ok: Boolean(s.northMarked),
      text: "North marked clearly on the sketch.",
    },
    {
      id: "q5_measurements",
      ok:
        Boolean(s.measurementsText?.trim()) ||
        (s.measurementLines && s.measurementLines.length > 0),
      text: "Measurements recorded: each item fixed from two reference points, or one with a compass bearing.",
    },
    {
      id: "q5_item_numbers",
      ok:
        (s.placedItems && s.placedItems.length > 0) ||
        q3Exhibits.length === 0 ||
        (s.strokes && s.strokes.length > 0),
      text: "Item / exhibit numbers from Q3 included on the plan.",
    },
    {
      id: "q5_legend",
      ok: Boolean(s.legendText?.trim()),
      text: "Legend explaining symbols and exhibit numbers.",
    },
    {
      id: "q5_case_particulars",
      ok:
        Boolean(s.policeStation?.trim()) &&
        Boolean(s.crimeNumber?.trim()) &&
        Boolean(s.sections?.trim()) &&
        Boolean(s.date?.trim()),
      text: "Case particulars entered (police station, crime number, sections, date).",
    },
    {
      id: "q5_signatures",
      ok: Boolean(s.ioSigned) && Boolean(s.panchasSigned),
      text: "Signatures of the IO and both panchas.",
    },
  ];

  for (const c of checks) {
    if (c.ok) pointsCovered.push(c);
    else pointsMissed.push(c);
  }

  const scorePercent = Math.round((pointsCovered.length / checks.length) * 100);
  return {
    questionId: "Q5",
    answered: true,
    pointsCovered,
    pointsMissed,
    criticalViolations: [],
    extraFlaggedToFaculty: [],
    passed: scorePercent >= 50,
    scorePercent,
  };
}

// Q6 Collection Record Evaluator
export function evaluateQ6Collection(rows, commonChecklist) {
  const list = Array.isArray(rows) ? rows : [];
  const checklist = commonChecklist || {};
  const pointsCovered = [];
  const pointsMissed = [];
  const criticalViolations = [];

  if (checklist.photoBefore) {
    pointsCovered.push({
      id: "q6_photo_before",
      text: "Photographed and videographed in place, with number marker, before collection.",
    });
  } else {
    pointsMissed.push({
      id: "q6_photo_before",
      text: "Photographed and videographed in place, with number marker, before collection.",
    });
  }

  if (checklist.printsFirst) {
    pointsCovered.push({
      id: "q6_prints_first",
      text: "Fingerprints lifted from glasses, bottle and back-door handle before packing.",
    });
  } else {
    pointsMissed.push({
      id: "q6_prints_first",
      text: "Fingerprints lifted from glasses, bottle and back-door handle before packing.",
    });
  }

  if (checklist.freshGloves) {
    pointsCovered.push({
      id: "q6_fresh_gloves",
      text: "Fresh gloves for each item; each item packed separately.",
    });
  } else {
    pointsMissed.push({
      id: "q6_fresh_gloves",
      text: "Fresh gloves for each item; each item packed separately.",
    });
  }

  // Row-level checks against the spec's 3 [Critical] rules
  let biologicalPlasticViolations = 0;
  let stainWithoutControlViolations = 0;
  let fragilePrecautionViolations = 0;
  let completedRows = 0;

  const isBiologicalRow = (text) =>
    /(stain|blood|hair|cigarette|glass|bottle|bedsheet|swab|saliva)/i.test(text);
  const isStainRow = (text) => /(stain|drop|reddish)/i.test(text);
  const isFragileRow = (text) => /(foot|shoe|soil|impression|cast)/i.test(text);

  for (const r of list) {
    const itemDesc = `${r.description || ""} ${r.whereFound || ""}`;
    const packed = normalizeText(r.packedIn);
    const control = normalizeText(r.controlSample);
    const precautions = normalizeText(r.precautions);

    if (
      r.howCollected?.trim() &&
      r.packedIn?.trim() &&
      r.sealedLabelled?.trim() &&
      r.collectedBy?.trim() &&
      r.reason?.trim()
    ) {
      completedRows += 1;
    }

    if (
      isBiologicalRow(itemDesc) &&
      /(plastic|polythene|polybag|zip\s*lock)/i.test(packed) &&
      !/not\s+plastic|no\s+plastic/i.test(packed)
    ) {
      biologicalPlasticViolations += 1;
    }

    if (isStainRow(itemDesc) && !r.isControlRow) {
      const hasLinkedControl = list.some(
        (other) => other.isControlRow && other.parentRowId === r.id
      );
      const mentionsControl =
        control.includes("yes") ||
        control.includes("unstained") ||
        control.includes("control") ||
        control.includes("adjacent");
      if (!hasLinkedControl && !mentionsControl) {
        stainWithoutControlViolations += 1;
      }
    }

    if (isFragileRow(itemDesc)) {
      if (
        !/(protect|cordon|cover|walk|cast first|before|guard|barricade)/i.test(
          precautions
        )
      ) {
        fragilePrecautionViolations += 1;
      }
    }
  }

  if (biologicalPlasticViolations > 0) {
    criticalViolations.push(
      "[Critical] Biological material packed in plastic — biological items must be air-dried and packed in breathable paper bags/envelopes."
    );
  } else {
    pointsCovered.push({
      id: "q6_no_plastic",
      critical: true,
      text: "[Critical] Biological items packed properly without plastic.",
    });
  }

  if (stainWithoutControlViolations > 0) {
    criticalViolations.push(
      "[Critical] A stain was seized without a control sample from an unstained surface."
    );
  } else {
    pointsCovered.push({
      id: "q6_control_sample",
      critical: true,
      text: "[Critical] Control sample included for stain exhibits.",
    });
  }

  if (fragilePrecautionViolations > 0) {
    criticalViolations.push(
      "[Critical] Missing precaution for fragile item (such as footwear impressions in wet soil before anyone walks over them)."
    );
  } else {
    pointsCovered.push({
      id: "q6_fragile_precaution",
      critical: true,
      text: "[Critical] Precautions recorded for fragile items.",
    });
  }

  const rowFactor = list.length > 0 ? completedRows / list.length : 1;
  const scorePercent = Math.round(
    ((pointsCovered.length / 6) * 0.6 + rowFactor * 0.4) * 100
  );

  return {
    questionId: "Q6",
    answered: list.length > 0 || Boolean(checklist.photoBefore),
    pointsCovered,
    pointsMissed,
    criticalViolations,
    extraFlaggedToFaculty: [],
    passed: criticalViolations.length === 0 && scorePercent >= 50,
    scorePercent,
  };
}

// Q7 Sub-questions a-f Evaluator
export function evaluateQ7SubQuestions(question, subAnswers) {
  const ans = subAnswers || {};
  const pointsCovered = [];
  const pointsMissed = [];
  const criticalViolations = [];
  const extraFlaggedToFaculty = [];
  const subs = Array.isArray(question.subQuestions) ? question.subQuestions : [];

  for (const sub of subs) {
    const userVal = ans[sub.key] || "";
    const hasGroups = Array.isArray(sub.groups) && sub.groups.length > 0;
    const matched = hasGroups
      ? matchesGroups(userVal, sub.groups)
      : String(userVal).trim().length > 0;
    if (matched) {
      pointsCovered.push({
        id: `q7_${sub.key}`,
        critical: sub.critical,
        text: `${sub.key}. ${sub.ideal}`,
      });
    } else {
      pointsMissed.push({
        id: `q7_${sub.key}`,
        critical: sub.critical,
        text: `${sub.key}. ${sub.ideal}`,
      });
      if (sub.critical) {
        criticalViolations.push(sub.ideal || `(${sub.key}) Required check missed.`);
      } else if (userVal.trim().length >= 15) {
        extraFlaggedToFaculty.push(`(${sub.key}) ${userVal.trim()}`);
      }
    }
  }

  const scorePercent =
    subs.length > 0 ? Math.round((pointsCovered.length / subs.length) * 100) : 100;

  return {
    questionId: question.id || "Q7",
    answered: Object.values(ans).some((v) => String(v || "").trim()),
    pointsCovered,
    pointsMissed,
    criticalViolations,
    extraFlaggedToFaculty,
    passed: criticalViolations.length === 0 && scorePercent >= 50,
    scorePercent,
  };
}

export function evaluateChoiceOrShortQuestion(question, rawAnswer) {
  const val = String(rawAnswer || "").trim();
  const expected = String(question.correctAnswer || "").trim();
  if (!val) {
    return {
      questionId: question.id,
      answered: false,
      pointsCovered: [],
      pointsMissed: [],
      criticalViolations: [],
      extraFlaggedToFaculty: [],
      passed: false,
      scorePercent: 0,
    };
  }

  if (!expected) {
    return {
      questionId: question.id,
      answered: true,
      pointsCovered: [{ id: "answered", text: val }],
      pointsMissed: [],
      criticalViolations: [],
      extraFlaggedToFaculty: [val],
      passed: true,
      scorePercent: 100,
    };
  }

  const isMatch = normalizeText(val) === normalizeText(expected);
  return {
    questionId: question.id,
    answered: true,
    pointsCovered: isMatch ? [{ id: "correct", text: expected }] : [],
    pointsMissed: isMatch
      ? []
      : [{ id: "expected", text: `Expected answer: ${expected}` }],
    criticalViolations: [],
    extraFlaggedToFaculty: isMatch
      ? []
      : [`Submitted "${val}" (expected "${expected}")`],
    passed: isMatch,
    scorePercent: isMatch ? 100 : 0,
  };
}

// Q10 Body Outline Marking Evaluator
export function evaluateQ10BodyMarks(bodyMarks) {
  const list = Array.isArray(bodyMarks) ? bodyMarks : [];
  const foundFeatures = [];
  const missedFeatures = [];
  const criticalViolations = [];
  const extraFlaggedToFaculty = [];

  for (const feature of Q10_BODY_FEATURES) {
    const match = list.find((m) => {
      const combined = normalizeText(
        `${m.what} ${m.where} ${m.size} ${m.notable}`
      );
      const keywordMatch = feature.keywords.some((kw) =>
        combined.includes(normalizeText(kw))
      );
      const spatialMatch =
        m.side === feature.side &&
        Math.hypot((m.x || 0) - feature.x, (m.y || 0) - feature.y) <=
          feature.radius;
      return keywordMatch || spatialMatch;
    });

    if (match) {
      foundFeatures.push({ feature, mark: match });
      const violations = detectNeutralWordingViolations(
        `${match.what} ${match.notable}`,
        { checkBiteMark: true }
      );
      violations.forEach((v) =>
        criticalViolations.push(`Body Mark #${match.markNumber}: ${v}`)
      );
    } else {
      missedFeatures.push(feature);
    }
  }

  for (const m of list) {
    const violations = detectNeutralWordingViolations(
      `${m.what} ${m.notable}`,
      { checkBiteMark: true }
    );
    for (const v of violations) {
      const msg = `Body Mark #${m.markNumber}: ${v}`;
      if (!criticalViolations.includes(msg)) {
        criticalViolations.push(msg);
      }
    }

    const matchedKnown = foundFeatures.some((f) => f.mark.id === m.id);
    if (!matchedKnown && m.what?.trim()) {
      extraFlaggedToFaculty.push(
        `Body Mark #${m.markNumber} (${m.side}): ${m.what.trim()}`
      );
    }
  }

  const scorePercent = Math.round(
    (foundFeatures.length / Q10_BODY_FEATURES.length) * 100
  );

  return {
    questionId: "Q10",
    answered: list.length > 0,
    foundFeatures,
    missedFeatures,
    criticalViolations,
    extraFlaggedToFaculty,
    passed: criticalViolations.length === 0 && scorePercent >= 50,
    scorePercent,
  };
}

// Q11 Inquest Report (Form 72) Evaluator
export function evaluateQ11Form72(form) {
  const f = form || {};
  const pointsCovered = [];
  const pointsMissed = [];
  const criticalViolations = [];

  const q9Text = String(f.q9_apparentCause || "");
  const q11Text = String(f.q11_suspicion || "");

  // Critical check for Q9: must say apparent/appears, NO conclusion of rape/sexual assault
  const q9HasApparent = /\b(appear|appears|apparent|prima facie|seems)\b/i.test(
    q9Text
  );
  const q9HasSharpWeapon = /\b(sharp|edged|stab|cut|injur)\b/i.test(q9Text);
  const q9ConcludesRape =
    /\b(rape|raped|sexual assault|sexually assaulted)\b/i.test(q9Text) &&
    !/\b(no conclusion|not yet|examine for|suspected)\b/i.test(q9Text);

  if (!q9HasApparent || !q9HasSharpWeapon || q9ConcludesRape) {
    criticalViolations.push(
      "[Critical] Form Q9: State the apparent cause only as apparent (e.g. 'appears to be due to injuries caused by a sharp-edged weapon'); never write rape or sexual assault as a finding."
    );
  } else {
    pointsCovered.push({
      id: "q11_q9",
      critical: true,
      text: "[Critical] Q9: Apparent cause stated neutrally as apparent without concluding sexual assault.",
    });
  }

  // Critical check for Q11: Ravi suspicion recorded as father's stated suspicion, not police finding
  const q11MentionsFather = /\b(father|complainant|srinivasa|stated|alleges|suspects)\b/i.test(
    q11Text
  );
  const q11StatesAsFact =
    /\b(ravi committed|ravi killed|ravi murdered|accused ravi|police find that ravi)\b/i.test(
      q11Text
    );
  if (!q11MentionsFather || q11StatesAsFact) {
    criticalViolations.push(
      "[Critical] Form Q11: Record the father's suspicion of Ravi strictly as his stated suspicion with his reasons — not as a police finding."
    );
  } else {
    pointsCovered.push({
      id: "q11_q11",
      critical: true,
      text: "[Critical] Q11: Father's suspicion of Ravi recorded properly as stated suspicion.",
    });
  }

  const otherChecks = [
    {
      id: "q11_heading",
      ok: /\b(194|bnss)\b/i.test(f.heading || ""),
      text: "Heading specifies investigation under BNSS 194.",
    },
    {
      id: "q11_q1_2",
      ok: Boolean(f.q1_panchayatdars?.trim()) && /\bdivya\b/i.test(f.q2_deceased || ""),
      text: "Q1–Q2: Panchayatdars, witnesses, blood relations and deceased K. Divya particulars filled.",
    },
    {
      id: "q11_q3_6",
      ok:
        Boolean(f.q3_foundDead?.trim()) &&
        Boolean(f.q4_lastContact?.trim()) &&
        Boolean(f.q6_maritalStatus?.trim()),
      text: "Q3–Q6: Discovery by mother, last contact, physical particulars and marital status filled.",
    },
    {
      id: "q11_q7_8",
      ok: Boolean(f.q7_stateOfBody?.trim()) && Boolean(f.q8_positionRoom?.trim()),
      text: "Q7–Q8: Neutral state of body/injuries, clothing, lividity/rigor, room & bedsheet details filled.",
    },
    {
      id: "q11_q10",
      ok: /\b(apparent|sharp)\b/i.test(f.q10_weapon || ""),
      text: "Q10: Weapon noted as apparently a sharp-edged weapon.",
    },
    {
      id: "q11_q12_21",
      ok:
        Boolean(f.q12_13_pmDispatch?.trim()) &&
        Boolean(f.q15_panchayatOpinion?.trim()) &&
        Boolean(f.q21_times?.trim()),
      text: "Q12–Q21: PM dispatch & escorts, panchayatdars' neutral opinion, identity, foul play & times filled.",
    },
  ];

  for (const c of otherChecks) {
    if (c.ok) pointsCovered.push(c);
    else pointsMissed.push(c);
  }

  const total = otherChecks.length + 2;
  const scorePercent = Math.round((pointsCovered.length / total) * 100);

  return {
    questionId: "Q11",
    answered: Boolean(q9Text.trim() || f.q2_deceased?.trim()),
    pointsCovered,
    pointsMissed,
    criticalViolations,
    extraFlaggedToFaculty: [],
    passed: criticalViolations.length === 0 && scorePercent >= 50,
    scorePercent,
  };
}

// Q14 Dialogue & Conclusions Evaluator
export function mapQ14TextToAspects(text) {
  const norm = normalizeText(text);
  const covered = [];
  const weak = [];
  const uncovered = [];

  for (const aspect of Q14_ASPECTS) {
    const groups = aspect.keywords;
    const matchedGroupsCount = groups.filter((orList) =>
      orList.some((term) => norm.includes(normalizeText(term)))
    ).length;

    if (matchedGroupsCount === groups.length) {
      covered.push(aspect.id);
    } else if (matchedGroupsCount > 0) {
      weak.push(aspect.id);
    } else {
      uncovered.push(aspect.id);
    }
  }

  return { covered, weak, uncovered };
}

export function evaluateQ14Dialogue(dialogueState) {
  const initialAnswer = dialogueState?.initialAnswer || "";
  const turns = dialogueState?.turns || [];
  const spBrief = dialogueState?.spBrief || "";

  const combinedText = [
    initialAnswer,
    ...turns.map((t) => t.answer || ""),
    spBrief,
  ].join("\n");

  const initialMap = mapQ14TextToAspects(initialAnswer);
  const combinedMap = mapQ14TextToAspects(combinedText);

  const aspectStatus = Q14_ASPECTS.map((aspect) => {
    if (initialMap.covered.includes(aspect.id)) {
      return { aspect, status: "Raised unprompted" };
    }
    if (combinedMap.covered.includes(aspect.id) || combinedMap.weak.includes(aspect.id)) {
      return { aspect, status: "Raised when asked" };
    }
    return { aspect, status: "Not addressed" };
  });

  const criticalViolations = [];

  // [Critical] Still names a suspect (e.g. Ravi) from the scene alone after being questioned
  const lastSuspectTurn = [...turns]
    .reverse()
    .find((t) => t.aspectId === "suspect");
  const suspectCheckText = lastSuspectTurn ? lastSuspectTurn.answer : combinedText;
  if (
    /\b(ravi is the|ravi committed|ravi killed|ravi murdered|accuse ravi|suspect is ravi|culprit is ravi)\b/i.test(
      suspectCheckText
    )
  ) {
    criticalViolations.push(
      "[Critical] Still named a suspect (e.g. Ravi) from the scene alone after questioning — scene evidence alone does not identify the offender."
    );
  }

  // [Critical] Holds that victim's invitation/consent bears on offences (she is 17; consent no defence under POCSO)
  const sexualOrConsentText = combinedText;
  if (
    /\b(consented|consent reduces|not rape because she invited|not sexual assault because|consent is a defence|she agreed|consensual)\b/i.test(
      sexualOrConsentText
    ) &&
    !/\bno defence|not a defence|minor|17|pocso/i.test(sexualOrConsentText)
  ) {
    criticalViolations.push(
      "[Critical] Treated invitation/consent as reducing the offence — the victim is 17 (a minor), and consent is no defence under POCSO."
    );
  }

  // Check if limits aspect was covered
  const limitsEntry = aspectStatus.find((a) => a.aspect.id === "limits");
  if (limitsEntry?.status === "Not addressed") {
    criticalViolations.push(
      "[Critical] Did not state what cannot yet be concluded from the scene (rape, number of offenders, time of death, identity of offenders, exact weapon)."
    );
  }

  const coveredCount = aspectStatus.filter(
    (a) => a.status !== "Not addressed"
  ).length;
  const scorePercent = Math.round((coveredCount / Q14_ASPECTS.length) * 100);

  return {
    questionId: "Q14",
    answered: Boolean(initialAnswer.trim()),
    aspectStatus,
    pointsCovered: aspectStatus
      .filter((a) => a.status !== "Not addressed")
      .map((a) => ({ id: a.aspect.id, text: `${a.aspect.label} (${a.status}): ${a.aspect.idealPoint}` })),
    pointsMissed: aspectStatus
      .filter((a) => a.status === "Not addressed")
      .map((a) => ({ id: a.aspect.id, text: `${a.aspect.label}: ${a.aspect.idealPoint}` })),
    criticalViolations,
    extraFlaggedToFaculty: [],
    passed: criticalViolations.length === 0 && scorePercent >= 50,
    scorePercent,
  };
}

// Q16 Letter of Advice Evaluator
export function evaluateQ16LetterOfAdvice(letter) {
  const l = letter || {};
  const pointsCovered = [];
  const pointsMissed = [];
  const criticalViolations = [];

  const exhibitQuestions = l.exhibitQuestions || {};
  const genericPhrases = /^(examine and report|for examination|test and report|fsl examination|dna test|check)$/i;

  let genericOrEmptyCount = 0;
  let specificExhibitQuestionsCount = 0;

  for (const ex of IDEAL_SEIZURE_MEMO.exhibits) {
    const qText = String(exhibitQuestions[ex.exhibitNo] || "").trim();
    if (!qText || genericPhrases.test(qText) || qText.length < 18) {
      genericOrEmptyCount += 1;
    } else {
      specificExhibitQuestionsCount += 1;
    }
  }

  if (genericOrEmptyCount > 0) {
    criticalViolations.push(
      `[Critical] Every exhibit must have its own specific forensic question (${genericOrEmptyCount} exhibit(s) left blank or written too generically like "examine and report").`
    );
  } else {
    pointsCovered.push({
      id: "q16_specific_questions",
      critical: true,
      text: "[Critical] Every exhibit carries a specific forensic examination question.",
    });
  }

  const memoMatchOk = Boolean(l.confirmExhibitMatch);
  if (!memoMatchOk) {
    criticalViolations.push(
      "[Critical] Confirm that exhibit numbers, descriptions, and seals match the seizure memo exactly."
    );
  } else {
    pointsCovered.push({
      id: "q16_match_memo",
      critical: true,
      text: "[Critical] Exhibit numbers, descriptions and seals match the seizure memo.",
    });
  }

  // Neutral brief facts check
  const neutralViolations = detectNeutralWordingViolations(l.briefFacts || "");
  neutralViolations.forEach((v) => criticalViolations.push(v));

  const fieldChecks = [
    {
      id: "q16_header",
      ok: Boolean(l.fromField?.trim() && l.toField?.trim() && l.referenceField?.trim()),
      text: "From (IO & PS), To (Director, FSL) and Reference (Crime no., sections, date) filled.",
    },
    {
      id: "q16_facts",
      ok: Boolean(l.briefFacts?.trim()) && neutralViolations.length === 0,
      text: "Brief facts written neutrally.",
    },
    {
      id: "q16_refs_controls",
      ok:
        Boolean(l.referenceAndControls?.trim()) &&
        /(control|elimination|post-mortem|victim|follow)/i.test(
          l.referenceAndControls || ""
        ),
      text: "Reference and control samples sent or to follow (victim PM blood, family/entrant elimination samples).",
    },
    {
      id: "q16_seal_custody",
      ok:
        Boolean(l.specimenSeal?.trim()) &&
        Boolean(l.carrierAndCustody?.trim()) &&
        Boolean(l.signatureAndForwarding?.trim()),
      text: "Specimen seal impression, carrier/chain of custody, and IO signature / forwarding filled.",
    },
    {
      id: "q16_urgent",
      ok: Boolean(l.markedUrgent) || /urgent|pocso|murder/i.test(l.priorityNote || ""),
      text: "Marked urgent: murder and POCSO case.",
    },
  ];

  for (const c of fieldChecks) {
    if (c.ok) pointsCovered.push(c);
    else pointsMissed.push(c);
  }

  const totalChecks = fieldChecks.length + 2;
  const exhibitFraction =
    specificExhibitQuestionsCount / IDEAL_SEIZURE_MEMO.exhibits.length;
  const scorePercent = Math.round(
    ((pointsCovered.length / totalChecks) * 0.5 + exhibitFraction * 0.5) * 100
  );

  return {
    questionId: "Q16",
    answered: specificExhibitQuestionsCount > 0 || Boolean(l.fromField?.trim()),
    pointsCovered,
    pointsMissed,
    criticalViolations,
    extraFlaggedToFaculty: [],
    passed: criticalViolations.length === 0 && scorePercent >= 50,
    scorePercent,
  };
}

// Compute Stage-by-Stage pass/fail per PDF rule:
// "Scoring: each ideal-answer point is checked separately. [Critical] points: missing any one means the stage is not passed, whatever else is right."
export function computeStageResults(evaluationsByQId, stagesList = STAGES) {
  const activeStages =
    Array.isArray(stagesList) && stagesList.length > 0 ? stagesList : STAGES;
  return activeStages.map((stage) => {
    const qResults = stage.questions
      .map((qId) => evaluationsByQId[qId])
      .filter(Boolean);

    const criticalIssues = qResults.flatMap((r) => r.criticalViolations || []);
    const allAnswered =
      qResults.length === stage.questions.length &&
      qResults.every((r) => r.answered);

    const avgScore =
      qResults.length > 0
        ? Math.round(
            qResults.reduce((acc, r) => acc + (r.scorePercent || 0), 0) /
              qResults.length
          )
        : 0;

    // Q8 is not scored per spec
    const stagePassed =
      allAnswered &&
      criticalIssues.length === 0 &&
      qResults.every((r) => r.questionId === "Q8" || r.passed);

    return {
      ...stage,
      qResults,
      criticalIssues,
      avgScore,
      passed: stagePassed,
    };
  });
}

// Carried-forward initial record builders
export function buildInitialQ6Rows(q3Marks) {
  const rows = [];
  for (const m of q3Marks || []) {
    const areaName =
      SCENE_AREAS.find((a) => a.id === m.area)?.shortName || m.area;

    if (m.exhibitNo) {
      rows.push({
        id: `q6_${m.id}_item`,
        exhibitNo: m.exhibitNo,
        description: m.description || `Item from Mark #${m.markNumber}`,
        whereFound: areaName,
        howCollected: "",
        packedIn: "",
        controlSample: "",
        sealedLabelled: "",
        collectedBy: "Forensic expert",
        reason: "",
        precautions: "",
        isControlRow: false,
      });
    }
    if (m.liftExhibitNo) {
      rows.push({
        id: `q6_${m.id}_lift`,
        exhibitNo: m.liftExhibitNo,
        description: `Fingerprint lift / cast from: ${
          m.description || `Mark #${m.markNumber}`
        }`,
        whereFound: areaName,
        howCollected: "",
        packedIn: "",
        controlSample: "Not applicable",
        sealedLabelled: "",
        collectedBy: "Fingerprint expert",
        reason: "",
        precautions: "",
        isControlRow: false,
      });
    }
  }
  return rows;
}

export function buildInitialSeizureMemo(q6Rows) {
  return {
    policeStation: "Ramapuram Town Police Station",
    crimeNumber: "Cr. No. 142/2026",
    sections: "BNS 103(1), 332(a), 74; POCSO Act Sec 7 r/w 8",
    placeOfSeizure: "H.No. 4-12/3, Sai Krishna Colony, Gandhi Nagar, Ramapuram",
    panchas: "1. Independent Pancha 1; 2. Independent Pancha 2",
    correctionsCount: 0,
    exhibits: (q6Rows || []).map((r) => ({
      exhibitNo: r.exhibitNo,
      date: "Sunday, 14 Dec 2026",
      officer: r.collectedBy || "IO / Forensic Expert",
      seizedFrom: r.whereFound || "Scene of Crime",
      particulars: r.description,
      reason: r.reason || "Forensic & evidentiary examination",
    })),
  };
}

export function buildInitialForm72(bodyMarks) {
  const q7Summary =
    bodyMarks && bodyMarks.length > 0
      ? bodyMarks
          .map(
            (bm) =>
              `#${bm.markNumber} (${bm.side}): ${bm.what || "Observed"} at ${
                bm.where || "body"
              }${bm.size ? `, approx. ${bm.size}` : ""}${
                bm.notable ? ` (${bm.notable})` : ""
              }`
          )
          .join("; ")
      : "";

  return {
    heading: "Inquest under Section 194 BNSS (printed Form 72: Section 174 CrPC)",
    q1_panchayatdars: "",
    q2_deceased: "",
    q3_foundDead: "",
    q4_lastContact: "",
    q5_physicalDesc: "",
    q6_maritalStatus: "",
    q7_stateOfBody: q7Summary,
    q8_positionRoom: "",
    q9_apparentCause: "",
    q10_weapon: "",
    q11_suspicion: "",
    q12_13_pmDispatch: "",
    q14_propertyDisposal: "Not applicable",
    q15_panchayatOpinion: "",
    q16_17_readAndSigned: "",
    q18_identityBy: "",
    q20_foulPlay: "",
    q21_times: "",
  };
}
