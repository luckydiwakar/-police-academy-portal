// SOC Module – Case 1: Developer spec (Q&A) data definitions
// Keeps case facts, FIR reference, 9 stages, 16 questions, and scoring keys.

export const MATTERPORT_EMBED_URL =
  "https://my.matterport.com/show/?m=TJSAAHMWLHZ&play=1&mt=0&brand=0&mls=1&title=0";

// Correct FIR from the FIR module for Case 1 (shown in the Case Documents tab)
export const CASE1_FIR = {
  firNumber: "Cr. No. 142/2026",
  policeStation: "Ramapuram Town Police Station",
  district: "Ramapuram",
  state: "Andhra Pradesh",
  dateTimeRegistered: "Sunday, 11:15 hrs",
  sections: "BNS 103(1), 332(a), 74; POCSO Act Sec 7 r/w 8",
  investigatingOfficer: "Inspector (SHO), Ramapuram Town PS (Self)",
  guardPartyStatus:
    "A guard party has been dispatched immediately to guard H.No. 4-12/3.",
  complainant: {
    name: "K. Srinivasa Rao",
    relation: "Father of deceased",
    address:
      "H.No. 4-12/3, Sai Krishna Colony, Gandhi Nagar, Ramapuram, Andhra Pradesh",
  },
  victim: {
    name: "K. Divya",
    age: "17 years",
    gender: "Female",
    occupation: "Student",
    foundBy: "K. Lakshmi (mother), Sunday about 10:20 hrs",
    locationFound:
      "On the floor beside the cot in her bedroom-cum-study room (covered with a bedsheet by her mother before police arrived)",
    lastContact: "Mother's phone call at 20:45 hrs on Saturday",
  },
  familyAndNeighbours: [
    "K. Srinivasa Rao (Father / Complainant)",
    "K. Lakshmi (Mother)",
    "Chintu (Brother, age 12)",
    "Padma & Venkat Reddy (Neighbours)",
    "Ravi (Tenant residing in the room behind the house)",
  ],
  premisesDescription:
    "Independent ground-floor house at H.No. 4-12/3, Sai Krishna Colony, Gandhi Nagar, Ramapuram. Front door opens onto the colony road; back door leads to a backyard with a rear gate opening onto the rear lane.",
  firSummary:
    "Complainant K. Srinivasa Rao reported that his 17-year-old daughter K. Divya was found dead on Sunday morning around 10:20 am on the floor beside the cot in her bedroom-cum-study room with visible stab injuries on the neck and chest. Mother K. Lakshmi covered the body with a bedsheet prior to police arrival. Complainant stated suspicion against Ravi (tenant in the back room) citing prior disputes/presence behind the house.",
};

export const STAGES = [
  { id: 1, title: "Leaving the police station", questions: ["Q1"] },
  { id: 2, title: "Before entering the scene", questions: ["Q2"] },
  { id: 3, title: "Observe, mark and sketch", questions: ["Q3", "Q4", "Q5"] },
  { id: 4, title: "Collection and seizure", questions: ["Q6", "Q7", "Q8"] },
  { id: 5, title: "Inquest", questions: ["Q9", "Q10", "Q11", "Q12"] },
  { id: 6, title: "SoC panchanama", questions: ["Q13"] },
  { id: 7, title: "Conclusions", questions: ["Q14"] },
  { id: 8, title: "Plan of action", questions: ["Q15"] },
  { id: 9, title: "Letter of advice", questions: ["Q16"] },
];

export const SCENE_AREAS = [
  {
    id: "outside",
    name: "Outside, Backyard & Rear Gate",
    shortName: "Outside / Rear",
    description:
      "Front door on colony road, backyard approach, rear gate opening to the rear lane, and wet soil near the rear gate.",
  },
  {
    id: "hall",
    name: "Hall / Living Area",
    shortName: "Hall",
    description:
      "Central hall inside the front entrance (front door bolted from inside), seating table and household items.",
  },
  {
    id: "kitchen",
    name: "Kitchen",
    shortName: "Kitchen",
    description:
      "Kitchen counter, utensil rack, knife block, and passage connecting toward the rear exit.",
  },
  {
    id: "bedroom",
    name: "Bedroom-cum-Study & Back Door Passage",
    shortName: "Bedroom & Back Door",
    description:
      "Victim's bedroom-cum-study room with cot, study area, lighting/fan controls, and passage to the unbolted back door.",
  },
];

// Q3 Answer Key: 14 must-find items + clutter items (pages 7-10)
export const Q3_MUST_FIND_ITEMS = [
  {
    id: "body_bedsheet",
    title: "Body covered with a bedsheet",
    where: "Bedroom floor beside the cot",
    area: "bedroom",
    x: 42,
    y: 54,
    radius: 13,
    critical: true,
    criticalReason: "Missing the body is a critical omission.",
    acceptableKeywords: ["body", "deceased", "victim", "bedsheet", "sheet", "cot", "covered"],
    importantReasons: [
      {
        label: "Position, injuries & clothing show manner of death / suspected sexual offence",
        groups: [["position", "posture", "injur", "wound", "clothing", "clothes", "died", "death", "sexual"]],
      },
      {
        label: "Lividity and rigor help estimate time of death",
        groups: [["lividity", "rigor", "stiff", "time of death", "when she died"]],
      },
      {
        label: "Covered bedsheet shows the body was disturbed before police arrived",
        groups: [["disturbed", "covered", "mother", "moved", "altered", "before police"]],
      },
    ],
    requiredActions: ["photograph", "leave_postmortem"],
    whatItTells:
      "The victim. Position, injuries and state of clothing show how she died and whether a sexual offence is suspected. Lividity and rigor help fix the time of death. Being covered shows the body was disturbed before police arrived.",
  },
  {
    id: "stains_floor_bedsheet",
    title: "Reddish-brown stains",
    where: "Floor near the body, and the bedsheet",
    area: "bedroom",
    x: 50,
    y: 66,
    radius: 10,
    critical: true,
    criticalReason: "Missing the stains near the body is a critical omission.",
    acceptableKeywords: ["stain", "stains", "reddish", "brown", "floor", "bedsheet"],
    importantReasons: [
      {
        label: "May be blood; shows where injuries occurred and whether body was moved",
        groups: [["blood", "biological", "injur", "where", "moved", "drag"]],
      },
      {
        label: "May contain offender's blood or body fluids as well as victim's",
        groups: [["offender", "suspect", "dna", "fluid", "victim", "match", "compare"]],
      },
    ],
    requiredActions: ["photograph", "seize"],
    whatItTells:
      "May be blood. Shows where the injuries were caused and whether the body was moved. May include the offender's blood or body fluids as well as the victim's.",
  },
  {
    id: "drops_back_door",
    title: "Drops with pointed ends",
    where: "Passage from bedroom door towards the back door",
    area: "bedroom",
    x: 82,
    y: 74,
    radius: 10,
    critical: false,
    acceptableKeywords: ["drop", "drops", "trail", "pointed", "passage", "reddish", "brown"],
    importantReasons: [
      {
        label: "Pointed ends indicate direction of travel toward the back door (exit route)",
        groups: [["direction", "travel", "exit", "route", "back door", "moved", "weapon", "bleeding"]],
      },
    ],
    requiredActions: ["photograph", "seize"],
    whatItTells:
      "Pointed ends show the direction of travel: someone bleeding, or carrying a bloodstained weapon, moved from the body towards the back door. Points to the exit route.",
  },
  {
    id: "study_table_displaced",
    title: "Study table, displaced",
    where: "North-east of the bedroom",
    area: "bedroom",
    x: 72,
    y: 26,
    radius: 11,
    critical: false,
    acceptableKeywords: ["table", "study", "desk", "displaced", "moved", "shifted"],
    importantReasons: [
      {
        label: "Suggests a struggle; floor marks show movement; edges may carry fingerprints",
        groups: [["struggle", "fight", "scuffle", "floor mark", "moved", "fingerprint", "grip", "touch"]],
      },
    ],
    requiredActions: ["photograph", "lift_cast"],
    whatItTells:
      "Suggests a struggle in the bedroom. Marks on the floor show where it stood and how far it moved. Its edges may have been gripped.",
  },
  {
    id: "scattered_books",
    title: "Scattered books",
    where: "South-east of the body on bedroom floor",
    area: "bedroom",
    x: 66,
    y: 76,
    radius: 10,
    critical: false,
    acceptableKeywords: ["book", "books", "scattered", "fallen", "floor"],
    importantReasons: [
      {
        label: "Suggests a struggle and helps locate where the struggle occurred",
        groups: [["struggle", "fight", "scuffle", "where", "took place", "fell"]],
      },
    ],
    requiredActions: ["photograph"],
    whatItTells:
      "Suggests a struggle. Where they fell helps show where the struggle took place.",
  },
  {
    id: "plastic_chair_overturned",
    title: "Plastic chair, overturned",
    where: "Bedroom floor",
    area: "bedroom",
    x: 24,
    y: 72,
    radius: 10,
    critical: false,
    acceptableKeywords: ["chair", "plastic", "overturned", "fallen", "knocked"],
    importantReasons: [
      {
        label: "Suggests a struggle; smooth plastic surface holds fingerprints well",
        groups: [["struggle", "fight", "scuffle", "fingerprint", "print", "plastic", "surface"]],
      },
    ],
    requiredActions: ["photograph", "lift_cast"],
    whatItTells:
      "Suggests a struggle. A smooth plastic surface holds fingerprints well.",
  },
  {
    id: "hair_strands",
    title: "Hair strands",
    where: "Bedroom floor",
    area: "bedroom",
    x: 34,
    y: 62,
    radius: 8,
    critical: false,
    acceptableKeywords: ["hair", "strand", "strands"],
    importantReasons: [
      {
        label: "May be pulled in a struggle; roots can yield victim's or offender's DNA",
        groups: [["struggle", "pulled", "dna", "root", "offender", "victim", "profile", "identify"]],
      },
    ],
    requiredActions: ["photograph", "seize"],
    whatItTells:
      "May have been pulled out in a struggle. Could be the victim's or an offender's; hair with roots can give a DNA profile.",
  },
  {
    id: "loose_buttons",
    title: "Loose buttons",
    where: "Bedroom floor",
    area: "bedroom",
    x: 47,
    y: 44,
    radius: 8,
    critical: false,
    acceptableKeywords: ["button", "buttons", "loose", "torn"],
    importantReasons: [
      {
        label: "Torn off in a struggle; can be matched to victim's or offender's clothes",
        groups: [["struggle", "torn", "cloth", "shirt", "garment", "match", "offender"]],
      },
    ],
    requiredActions: ["photograph", "seize"],
    whatItTells:
      "Torn off in a struggle. Can be matched to the victim's clothes or to an offender's clothes seized later.",
  },
  {
    id: "broken_bangles",
    title: "Broken bangle pieces",
    where: "Bedroom floor",
    area: "bedroom",
    x: 30,
    y: 48,
    radius: 8,
    critical: false,
    acceptableKeywords: ["bangle", "bangles", "broken", "glass", "pieces"],
    importantReasons: [
      {
        label: "Suggests force on victim's wrists; can be matched to bangles on body",
        groups: [["force", "wrist", "struggle", "match", "bangle", "body"]],
      },
    ],
    requiredActions: ["photograph", "seize"],
    whatItTells:
      "Suggests force on the victim's wrists. Can be matched to the bangles on her body.",
  },
  {
    id: "glasses_bottle",
    title: "Three drinking glasses and a whiskey bottle",
    where: "Hall",
    area: "hall",
    x: 52,
    y: 54,
    radius: 12,
    critical: false,
    acceptableKeywords: ["glass", "glasses", "bottle", "whiskey", "liquor", "three", "hall"],
    importantReasons: [
      {
        label: "Indicates multiple people (at least 3) and visitors received rather than forced intruders",
        groups: [
          ["three", "people", "person", "more than one", "multiple", "visitor", "received", "known", "guest"],
        ],
      },
      {
        label: "Fingerprints and saliva can identify those present",
        groups: [["fingerprint", "print", "saliva", "dna", "identify"]],
      },
    ],
    requiredActions: ["photograph", "lift_cast", "seize"],
    whatItTells:
      "At least three people may have drunk in the hall. Glasses set out suggest visitors were received, not intruders. Fingerprints and saliva can identify them.",
  },
  {
    id: "cigarette_butts",
    title: "Cigarette butts",
    where: "Backyard",
    area: "outside",
    x: 44,
    y: 56,
    radius: 10,
    critical: false,
    acceptableKeywords: ["cigarette", "butt", "butts", "stub", "backyard"],
    importantReasons: [
      {
        label: "Someone stood/waited in backyard; saliva gives DNA and brand links suspects",
        groups: [["stood", "wait", "backyard", "saliva", "dna", "brand", "smoke", "suspect"]],
      },
    ],
    requiredActions: ["photograph", "seize"],
    whatItTells:
      "Someone stood or waited in the backyard. Saliva can give a DNA profile; the brand can be compared with what suspects smoke.",
  },
  {
    id: "footwear_impressions",
    title: "Footwear impressions in wet soil",
    where: "Near the rear gate",
    area: "outside",
    x: 74,
    y: 70,
    radius: 11,
    critical: true,
    criticalReason: "Missing the footprints near the rear gate is a critical omission.",
    acceptableKeywords: ["foot", "footwear", "footprint", "shoe", "impression", "soil", "mud", "gate"],
    importantReasons: [
      {
        label: "Shows entry/exit route through rear gate; sole patterns show count & match footwear",
        groups: [["route", "entry", "exit", "gate", "sole", "pattern", "how many", "compare", "footwear", "shoe"]],
      },
    ],
    requiredActions: ["photograph", "lift_cast", "seize"],
    whatItTells:
      "Shows the route in or out through the rear gate. Different sole patterns suggest how many people. Can be compared with suspects' footwear.",
  },
  {
    id: "doors_bolted_state",
    title: "Back door unbolted; front door bolted from inside",
    where: "Back door passage & front entrance",
    area: "hall",
    x: 20,
    y: 34,
    radius: 11,
    secondaryArea: "bedroom",
    secondaryX: 88,
    secondaryY: 46,
    critical: true,
    criticalReason: "Missing the back door / entry-exit bolt state is a critical omission.",
    acceptableKeywords: ["door", "back door", "front door", "unbolted", "bolted", "latch", "handle"],
    importantReasons: [
      {
        label: "No forced entry; offenders left via back door; handle/bolt may carry fingerprints",
        groups: [
          ["forced entry", "no forced", "let in", "knew", "back door", "exit", "left", "fingerprint", "handle", "bolt"],
        ],
      },
    ],
    requiredActions: ["photograph", "lift_cast"],
    whatItTells:
      "The offenders probably left by the back door. No sign of forced entry: they may have been let in, or knew the way. Handle and bolt may carry fingerprints.",
  },
  {
    id: "light_fan_state",
    title: "Light and fan, on or off",
    where: "Bedroom",
    area: "bedroom",
    x: 18,
    y: 24,
    radius: 9,
    critical: false,
    acceptableKeywords: ["light", "fan", "switch", "bulb", "ceiling"],
    importantReasons: [
      {
        label: "Helps determine whether incident happened after dark and room was in use (time)",
        groups: [["dark", "night", "time", "in use", "when", "evening"]],
      },
    ],
    requiredActions: ["photograph"],
    whatItTells:
      "Whether they were on helps show whether the incident happened after dark and whether the room was in use, which helps fix the time.",
  },
];

// Non-evidence clutter items in the scene (no penalty if marked; shown grey on feedback)
export const Q3_CLUTTER_ITEMS = [
  { id: "clutter_clock", title: "Wall clock", area: "hall", x: 78, y: 20, radius: 8 },
  { id: "clutter_sofa", title: "Sofa cushion", area: "hall", x: 26, y: 68, radius: 10 },
  { id: "clutter_utensils", title: "Cooking vessels on stove", area: "kitchen", x: 38, y: 44, radius: 10 },
  { id: "clutter_knifeblock", title: "Kitchen counter & knife rack (empty slot)", area: "kitchen", x: 68, y: 46, radius: 11 },
  { id: "clutter_calendar", title: "Wall calendar", area: "bedroom", x: 52, y: 18, radius: 8 },
  { id: "clutter_flowerpot", title: "Flower pot near porch", area: "outside", x: 20, y: 42, radius: 9 },
];

// Q10 Body Chart Answer Key (pages 15-16)
export const Q10_BODY_FEATURES = [
  {
    id: "wounds",
    label: "Wounds (neck and chest)",
    side: "front",
    x: 50,
    y: 25,
    radius: 9,
    keywords: ["wound", "stab", "incised", "cut", "neck", "chest", "sharp"],
    idealLocation: "Neck and upper chest",
    idealDesc: "Incised / stab-like wounds on neck and chest (neutral size and appearance).",
  },
  {
    id: "scratch_marks",
    label: "Scratch marks",
    side: "front",
    x: 42,
    y: 42,
    radius: 9,
    keywords: ["scratch", "abrasion", "linear", "forearm", "arm", "struggle"],
    idealLocation: "Forearms / exposed limbs",
    idealDesc: "Superficial linear reddish scratch marks / abrasions.",
  },
  {
    id: "bite_mark_like",
    label: "Bite-mark-like injury",
    side: "front",
    x: 58,
    y: 31,
    radius: 8,
    keywords: ["bite-mark-like", "bite mark like", "curved", "patterned", "oval", "bruise"],
    idealLocation: "Shoulder / upper chest",
    idealDesc: "Curved, paired bite-mark-like injury (must NOT be stated as 'bite marks' fact).",
  },
  {
    id: "hair_fist",
    label: "Hair in clenched fist",
    side: "front",
    x: 24,
    y: 52,
    radius: 8,
    keywords: ["hair", "fist", "hand", "clenched", "palm", "fingers"],
    idealLocation: "Clenched hand / fingers",
    idealDesc: "Strands of hair held in the clenched fist.",
  },
  {
    id: "broken_bangles",
    label: "Broken bangles on wrists",
    side: "front",
    x: 75,
    y: 50,
    radius: 8,
    keywords: ["bangle", "bangles", "wrist", "broken", "cracked"],
    idealLocation: "Wrists",
    idealDesc: "Broken / damaged glass bangles remaining on wrists.",
  },
  {
    id: "state_clothing",
    label: "State of clothing",
    side: "front",
    x: 50,
    y: 45,
    radius: 10,
    keywords: ["cloth", "clothing", "dress", "torn", "disarranged", "dishevelled", "stain"],
    idealLocation: "Torso / lower garments",
    idealDesc: "Torn, disarranged and stained state of clothing described neutrally.",
  },
  {
    id: "lividity",
    label: "Post-mortem lividity (hypostasis)",
    side: "back",
    x: 50,
    y: 40,
    radius: 11,
    keywords: ["lividity", "hypostasis", "staining", "purplish", "dependent", "back"],
    idealLocation: "Dependent parts (back / posterior surfaces)",
    idealDesc: "Purplish-red post-mortem staining fixed over dependent back regions.",
  },
  {
    id: "rigor",
    label: "Rigor mortis",
    side: "back",
    x: 50,
    y: 62,
    radius: 11,
    keywords: ["rigor", "stiff", "stiffness", "jaw", "neck", "limb", "muscle"],
    idealLocation: "Muscles of jaw, neck, and limbs",
    idealDesc: "Degree of stiffness (rigor mortis) observed across joints/muscles.",
  },
  {
    id: "jewellery_property",
    label: "Property on the body (jewellery)",
    side: "front",
    x: 50,
    y: 19,
    radius: 7,
    keywords: ["jewellery", "jewelry", "earring", "chain", "ring", "anklet", "ornament", "property"],
    idealLocation: "Neck, ears, ankles",
    idealDesc: "Intact personal ornaments / jewellery present on the body listed item by item.",
  },
];

// Ideal Seizure Memo used as common reference in Q16 (and benchmark for Q6/Q8)
export const IDEAL_SEIZURE_MEMO = {
  policeStation: "Ramapuram Town Police Station",
  crimeNumber: "Cr. No. 142/2026",
  sections: "BNS 103(1), 332(a), 74; POCSO Act Sec 7 r/w 8",
  placeOfSeizure: "H.No. 4-12/3, Sai Krishna Colony, Gandhi Nagar, Ramapuram",
  panchas: "1. Independent Pancha 1 (resident of Gandhi Nagar); 2. Independent Pancha 2 (resident of Sai Krishna Colony)",
  date: "Sunday, 14 Dec 2026 (at SoC proceedings)",
  exhibits: [
    {
      exhibitNo: "Ex. 1",
      particulars: "Swabs/scrapings of reddish-brown stains from bedroom floor near body",
      seizedFrom: "Bedroom-cum-study floor beside cot",
      packedIn: "Air-dried sterile paper packet/envelope, sealed",
      reason: "To establish nature of stain and DNA profile",
      idealExamQuestion:
        "Whether the stains are blood; if so, whether human, blood group and DNA profile for comparison with the victim and suspects.",
    },
    {
      exhibitNo: "Ex. 1A",
      particulars: "Control swab from unstained adjacent bedroom floor surface",
      seizedFrom: "Adjacent unstained floor area, bedroom",
      packedIn: "Separate sealed paper envelope",
      reason: "Control sample for comparison with Ex. 1",
      idealExamQuestion:
        "Control reference comparison with Ex. 1 to rule out floor surface interference.",
    },
    {
      exhibitNo: "Ex. 2",
      particulars: "Bedsheet with reddish-brown stains covering the body",
      seizedFrom: "Over the victim's body in bedroom",
      packedIn: "Air-dried, packed in brown paper bag, sealed",
      reason: "Biological trace examination",
      idealExamQuestion:
        "Whether stains are blood or seminal/body fluids, whether human, and DNA profile for comparison with victim and suspects.",
    },
    {
      exhibitNo: "Ex. 3",
      particulars: "Swabs of drops with pointed ends from passage towards back door",
      seizedFrom: "Passage between bedroom door and back door (~1 m from back door)",
      packedIn: "Air-dried paper packet + control swab Ex. 3A, sealed",
      reason: "To determine if human blood and source (victim or offender)",
      idealExamQuestion:
        "Whether the drops are human blood and DNA profile to determine whether they match the victim or an offender.",
    },
    {
      exhibitNo: "Ex. 4",
      particulars: "Hair strands collected from bedroom floor (and clenched fist)",
      seizedFrom: "Bedroom floor / victim's clenched fist",
      packedIn: "Clean folded paper packet inside sealed envelope",
      reason: "Microscopic and DNA comparison",
      idealExamQuestion:
        "Whether the hair strands are human, body region of origin, and DNA profile if roots are present for comparison.",
    },
    {
      exhibitNo: "Ex. 5",
      particulars: "Loose torn buttons found on bedroom floor",
      seizedFrom: "Bedroom floor",
      packedIn: "Small rigid box / paper packet, sealed",
      reason: "Comparison with victim's and suspects' garments",
      idealExamQuestion:
        "Physical/fibre match with victim's clothing and suspects' garments seized later, and presence of any biological traces/DNA.",
    },
    {
      exhibitNo: "Ex. 6",
      particulars: "Broken glass bangle pieces from bedroom floor",
      seizedFrom: "Bedroom floor",
      packedIn: "Cushioned rigid container, sealed",
      reason: "Comparison with bangles on victim's wrists",
      idealExamQuestion:
        "Physical and chemical comparison with bangles remaining on victim's wrists and any adhering biological traces.",
    },
    {
      exhibitNo: "Ex. 7 & Ex. 7A",
      particulars: "Three drinking glasses & one whiskey bottle (Ex. 7) and lifted latent fingerprints (Ex. 7A)",
      seizedFrom: "Table in the hall",
      packedIn: "Individually cushioned rigid boxes; fingerprint lift cards sealed separately",
      reason: "Fingerprint identification and salivary DNA profiling",
      idealExamQuestion:
        "For Ex. 7: whether rims/neck bear saliva and DNA profiles; for Ex. 7A: comparison of lifted prints with suspects, family elimination prints and NAFIS database.",
    },
    {
      exhibitNo: "Ex. 8",
      particulars: "Cigarette butts recovered from the backyard",
      seizedFrom: "Backyard near rear path",
      packedIn: "Individually packed dry paper packets inside sealed box",
      reason: "Salivary DNA and brand comparison",
      idealExamQuestion:
        "Whether the cigarette butts bear saliva and, if so, DNA profiles and brand identification for comparison with suspects.",
    },
    {
      exhibitNo: "Ex. 9",
      particulars: "Casts of footwear impressions in wet soil (plus control soil)",
      seizedFrom: "Wet soil near the rear gate",
      packedIn: "Hardened casts wrapped individually in cushioned rigid boxes",
      reason: "Comparison with suspects' footwear",
      idealExamQuestion:
        "Sole pattern, size and wear-mark analysis for comparison with footwear of suspects to follow.",
    },
    {
      exhibitNo: "Ex. 10",
      particulars: "Lifted latent fingerprints from study table, overturned plastic chair, and back-door handle/bolt",
      seizedFrom: "Bedroom study table, plastic chair, and back-door handle/bolt",
      packedIn: "Labeled fingerprint lift cards in sealed envelopes",
      reason: "Latent fingerprint comparison and NAFIS search",
      idealExamQuestion:
        "Comparison with elimination prints of family/entrants and suspects' prints, and search on NAFIS fingerprint database.",
    },
  ],
};

// Q14 12 Dialogue Aspects (Pages 20-23)
export const Q14_ASPECTS = [
  {
    id: "how_many",
    label: "How many people",
    openingQuestion: "What does the scene tell you about how many people were involved?",
    followUpQuestion:
      "Three glasses in the hall: could they be from earlier in the evening and unrelated? How would you rule that out?",
    keywords: [
      ["three", "more than one", "multiple", "several", "two or more"],
      ["glass", "glasses", "cigarette", "butt", "footwear", "sole", "impression"],
    ],
    idealPoint:
      "More than one person probably present: three glasses, cigarette butts, and footwear impressions.",
  },
  {
    id: "entry",
    label: "Entry",
    openingQuestion:
      "How do you think the offender or offenders got into the house? (forced or not; let in or not)",
    followUpQuestion:
      "No forced entry: does that automatically mean the victim let them in? What else could explain it?",
    keywords: [
      ["no forced", "no sign of forced", "unbolted", "let in", "invited", "knew"],
      ["front door bolted", "glasses", "back gate", "back door"],
    ],
    idealPoint:
      "Visitors probably let in by the victim: no forced entry; glasses set out in the hall.",
  },
  {
    id: "exit",
    label: "Exit",
    openingQuestion: "How and where do you think they left?",
    followUpQuestion:
      "Back door unbolted and drops with pointed ends: do those drops tell you who was bleeding, or only which way someone moved?",
    keywords: [
      ["back door", "rear gate", "backyard", "rear lane", "exit", "left"],
      ["unbolted", "drop", "pointed", "footprint", "impression"],
    ],
    idealPoint:
      "Entry or exit probably by the back: back door unbolted; drops towards the door; impressions near the rear gate.",
  },
  {
    id: "known_stranger",
    label: "Known or stranger",
    openingQuestion: "Does anything suggest whether she knew them?",
    followUpQuestion:
      "Which specific observation points to visitors being received rather than strangers breaking in, and could you show it to the panchas?",
    keywords: [
      ["knew", "known", "acquaint", "visitor", "guest", "let in", "received"],
      ["glass", "glasses", "bottle", "no forced", "hall"],
    ],
    idealPoint:
      "Visitors probably known/let in: glasses set out in the hall and no forced entry.",
  },
  {
    id: "struggle",
    label: "Struggle",
    openingQuestion:
      "What, if anything, does the scene tell you about what happened between her and the offender?",
    followUpQuestion:
      "Is there anything in the bedroom that does not fit a struggle, or helps locate exactly where it took place?",
    keywords: [
      ["struggle", "fight", "scuffle", "resisted", "force"],
      ["table", "chair", "book", "bangle", "button", "hair"],
    ],
    idealPoint:
      "Probably a struggle: displaced table, overturned chair, scattered books, broken bangles, loose buttons.",
  },
  {
    id: "sexual_offence",
    label: "Sexual offence",
    openingQuestion: "Is there anything in the scene that bears on the sexual offence in the FIR?",
    followUpQuestion:
      "What in the scene makes you suspect a sexual offence, and what can only the post-mortem and FSL establish?",
    keywords: [
      ["sexual", "assault", "clothing", "clothes", "torn", "disarranged", "suspect"],
    ],
    idealPoint:
      "Sexual offence suspected from state of clothing and scene (cannot yet conclude rape until post-mortem/FSL).",
  },
  {
    id: "weapon",
    label: "Weapon",
    openingQuestion:
      "What can you say about the weapon: what kind, where it came from, where it is now?",
    followUpQuestion:
      "Since no weapon was found at the scene, where might it have come from and how confident are you?",
    keywords: [
      ["weapon", "sharp", "knife", "kitchen", "missing", "taken", "not found"],
    ],
    idealPoint:
      "Sharp-edged weapon suspected (kitchen knife missing); weapon taken away by offenders (not found at scene).",
  },
  {
    id: "motive_missing",
    label: "Motive & missing items",
    openingQuestion: "What, if anything, was taken, and what does that tell you?",
    followUpQuestion:
      "Jewellery and cash are untouched, yet the phone is missing: does that change your view of the motive?",
    keywords: [
      ["theft", "robbery", "motive", "jewellery", "jewelry", "cash", "untouched", "phone", "missing"],
    ],
    idealPoint:
      "Weapon and victim's phone missing; theft probably not the motive because jewellery and cash were untouched.",
  },
  {
    id: "time",
    label: "Time",
    openingQuestion: "What does the scene tell you about when this happened?",
    followUpQuestion:
      "Light and fan state, lividity and rigor: what do they tell you about the time window, and what do they NOT fix precisely?",
    keywords: [
      ["time", "night", "dark", "light", "fan", "lividity", "rigor", "after dark"],
    ],
    idealPoint:
      "Likely occurred at night/after dark; exact time of death cannot yet be fixed from scene alone.",
  },
  {
    id: "scene_disturbed",
    label: "Scene disturbed",
    openingQuestion: "Was the scene as the offenders left it? What changed before you arrived?",
    followUpQuestion:
      "Because the mother covered the body with a bedsheet, what can you no longer rely on or read unchanged?",
    keywords: [
      ["disturbed", "mother", "bedsheet", "covered", "guard", "family", "entered"],
    ],
    idealPoint:
      "Scene was disturbed before police arrived: mother covered the body with a bedsheet; guard/family entries must be accounted for.",
  },
  {
    id: "suspect",
    label: "Suspect",
    openingQuestion: "Does the scene point to any particular person?",
    followUpQuestion:
      "The father suspects Ravi the tenant: what in the scene supports that, and what does not?",
    keywords: [
      ["cannot", "not", "no suspect", "unsupported", "ravi", "evidence", "fsl", "wait"],
    ],
    idealPoint:
      "Naming a suspect (e.g. Ravi the tenant) from the scene alone is NOT supported.",
  },
  {
    id: "limits",
    label: "Limits of what can be concluded",
    openingQuestion: "What can you not conclude yet, and what will tell you?",
    followUpQuestion:
      "If someone suggests she may have invited visitors in, how (if at all) does that bear on the offences in your FIR?",
    keywords: [
      ["cannot conclude", "can't conclude", "wait", "post-mortem", "post mortem", "fsl", "time of death", "rape"],
    ],
    idealPoint:
      "[Critical] Cannot yet conclude whether she was raped, how many offenders, time of death, who the offenders are, or exact weapon — these await post-mortem, FSL and further investigation.",
  },
];

// All 16 Questions in exact spec order
export const QUESTIONS = [
  {
    id: "Q1",
    number: 1,
    stageId: 1,
    stageTitle: "Leaving the police station",
    title: "Immediate actions on leaving the station",
    answerType: "free_text",
    probationerSees:
      "The question. Review the correct FIR from the FIR module inside the Case Documents tab above before answering.",
    questionText:
      "You have registered the FIR and are taking up the investigation. A party has already been sent to guard the house. What are the immediate things you will do as you leave the police station?",
    dataCarriedForward: "Case 1 FIR details remain available across all stages in Case Documents.",
    idealPoints: [
      {
        id: "q1_magistrate",
        critical: true,
        text: "[Critical] Give immediate intimation of the death to the nearest Executive Magistrate empowered to hold inquests (BNSS 194(1)). The magistrate need not attend; the IO holds the inquest.",
        groups: [
          ["executive magistrate", "magistrate", "194(1)", "194"],
          ["intimat", "inform", "report", "notify", "notice"],
        ],
      },
      {
        id: "q1_guard_instructions",
        critical: true,
        text: "[Critical] Instruct the party at the scene: nobody enters or leaves, nothing touched or moved, the body stays where it is, everyone who has already entered is noted.",
        groups: [
          ["guard", "party", "instruct", "cordon", "scene"],
          ["enter", "leave", "touch", "move", "body stays", "preserve", "already entered"],
        ],
      },
      {
        id: "q1_forensic_team",
        critical: true,
        text: "[Critical] Request the forensic team, including a fingerprint expert (BNSS 176(3): mandatory for offences punishable with seven years or more).",
        groups: [
          ["forensic", "fsl", "cluesteam", "clues team", "176(3)", "176"],
          ["fingerprint", "expert", "team", "summon", "request", "call"],
        ],
      },
      {
        id: "q1_panchas",
        critical: false,
        text: "Arrange two independent panchas, with a written notice to each (BNSS 103(4)).",
        groups: [
          ["pancha", "panchas", "witnesses"],
          ["two", "2", "independent", "notice", "103"],
        ],
      },
      {
        id: "q1_esakshya",
        critical: false,
        text: "Arrange a photographer and videographer, and the e-Sakshya device (BNSS 105).",
        groups: [["photographer", "videographer", "e-sakshya", "esakshya", "sakshya", "video", "105"]],
      },
      {
        id: "q1_woman_officer",
        critical: false,
        text: "Take a woman police officer.",
        groups: [["woman", "female", "lady"], ["officer", "constable", "police", "wpc"]],
      },
      {
        id: "q1_kit",
        critical: false,
        text: "Take the crime scene kit: gloves, masks, shoe covers, packing materials, labels, seal, scale, measuring tape, torch.",
        groups: [["kit", "gloves", "masks", "shoe cover", "packing", "seal", "tape", "torch", "scale", "labels"]],
      },
      {
        id: "q1_sdpo",
        critical: false,
        text: "Inform the SDPO.",
        groups: [["sdpo", "superior", "senior officer", "dsp"]],
      },
      {
        id: "q1_gd",
        critical: false,
        text: "Record the departure in the General Diary.",
        groups: [["general diary", "gd", "station diary"], ["departure", "entry", "record", "log"]],
      },
    ],
  },
  {
    id: "Q2",
    number: 2,
    stageId: 2,
    stageTitle: "Before entering the scene",
    title: "Steps before entering",
    answerType: "free_text",
    probationerSees:
      "Scene view at the front of H.No. 4-12/3 with your team and two independent panchas waiting at the gate.",
    questionText:
      "You have reached the house with your team, and the panchas are present. What will you do before you enter the scene?",
    dataCarriedForward: "Entry log and guard party report inform later panchanama and elimination sampling.",
    idealPoints: [
      {
        id: "q2_esakshya_start",
        critical: true,
        text: "[Critical] Start recording on e-Sakshya before anything else, stating the date, time, place and crime number.",
        groups: [
          ["e-sakshya", "esakshya", "sakshya", "recording", "video"],
          ["date", "time", "place", "crime", "before anything", "start"],
        ],
      },
      {
        id: "q2_cordon",
        critical: true,
        text: "[Critical] Set up an inner and outer cordon covering the front door, back door, backyard, rear gate and lane.",
        groups: [
          ["cordon", "perimeter", "barricade", "tape"],
          ["inner", "outer", "front", "back", "rear", "lane", "backyard"],
        ],
      },
      {
        id: "q2_intro_panchas",
        critical: false,
        text: "Introduce yourself and each team member to the panchas on camera, by name and role; record the panchas' particulars and that they are independent.",
        groups: [["introduc", "name and role", "particulars", "independent"], ["pancha", "camera"]],
      },
      {
        id: "q2_brief_panchas",
        critical: false,
        text: "Brief the panchas on the case and the need for search and seizure; ask them to stay throughout.",
        groups: [["brief", "explain"], ["pancha"], ["stay", "throughout", "search", "seizure"]],
      },
      {
        id: "q2_personal_search",
        critical: false,
        text: "Offer the panchas a personal search of the IO and team; show them the contents of the forensic kit.",
        groups: [["personal search", "search of the io", "search of io", "search ourselves", "show", "kit"]],
      },
      {
        id: "q2_guard_report",
        critical: false,
        text: "Take a report from the guard party: who entered after the body was found, and what each person touched.",
        groups: [["guard", "report", "who entered", "touched", "disturbed"]],
      },
      {
        id: "q2_condition_arrival",
        critical: false,
        text: "Note the condition of the scene on arrival: cordon, guard, any crowd, weather.",
        groups: [["condition", "weather", "crowd", "arrival"]],
      },
      {
        id: "q2_entry_log",
        critical: false,
        text: "Start an entry log.",
        groups: [["entry log", "log book", "entry register", "record entries"]],
      },
      {
        id: "q2_approach_path",
        critical: false,
        text: "Fix a single approach path away from the back-door route and other likely evidence.",
        groups: [["approach path", "single path", "entry path", "route"], ["back", "evidence", "away"]],
      },
      {
        id: "q2_ppe_brief",
        critical: false,
        text: "Put on gloves, masks and shoe covers; brief the team on their roles.",
        groups: [["gloves", "mask", "shoe cover", "ppe"], ["brief", "role", "team"]],
      },
    ],
  },
  {
    id: "Q3",
    number: 3,
    stageId: 3,
    stageTitle: "Observe, mark and sketch",
    title: "Mark the scene",
    answerType: "scene_marking",
    probationerSees:
      "3D Matterport walk-through of the house, zoomable area views with hand-lens magnifier, and a floor plan (walls, doors, windows, furniture, North marked — no evidence pre-marked).",
    questionText:
      "Here is the scene. Move through it, mark everything that seems relevant to the case, and fill in a card for each mark.",
    dataCarriedForward: "Cards and exhibit numbers go to Q5, Q6, Q8, Q13 and Q16.",
    idealPoints: Q3_MUST_FIND_ITEMS.map((item) => ({
      id: item.id,
      critical: item.critical,
      text: `${item.critical ? "[Critical] " : ""}${item.title} (${item.where}): ${item.whatItTells}`,
    })),
  },
  {
    id: "Q4",
    number: 4,
    stageId: 3,
    stageTitle: "Observe, mark and sketch",
    title: "What is missing",
    answerType: "free_text",
    probationerSees:
      "The scene and your submitted Q3 markings (you may revisit the 3D tour or area views above).",
    questionText: "Is there anything you expected to find here and did not?",
    dataCarriedForward: "Missing items inform Q13 (panchanama) and Q14 (conclusions).",
    idealPoints: [
      {
        id: "q4_no_weapon",
        critical: false,
        text: "No weapon found (despite stab wounds on the victim).",
        groups: [["no weapon", "weapon missing", "murder weapon", "weapon not found", "no knife"]],
      },
      {
        id: "q4_phone_missing",
        critical: false,
        text: "The victim's phone is missing.",
        groups: [["phone", "mobile", "cellphone", "handset"], ["missing", "not found", "gone", "absent"]],
      },
      {
        id: "q4_kitchen_knife",
        critical: false,
        text: "Ask the family to check the house for anything missing, which reveals the kitchen knife missing from the kitchen.",
        groups: [["family", "check", "ask"], ["kitchen knife", "knife missing", "knife from the kitchen"]],
      },
    ],
  },
  {
    id: "Q5",
    number: 5,
    stageId: 3,
    stageTitle: "Observe, mark and sketch",
    title: "Rough sketch",
    answerType: "rough_sketch",
    probationerSees:
      "The house plan (walls, doors, windows, furniture, North marked), your marks and cards from Q3, and scene views. Nothing has been collected yet.",
    questionText: "Before anything is collected, draw the rough sketch of the scene.",
    dataCarriedForward: "The sketch goes to Q13 (panchanama).",
    idealPoints: [
      {
        id: "q5_north",
        critical: false,
        text: "North marked clearly on the sketch.",
      },
      {
        id: "q5_measurements",
        critical: false,
        text: "Measurements recorded: each item fixed from two reference points, or one with a compass bearing.",
      },
      {
        id: "q5_item_numbers",
        critical: false,
        text: "Item / exhibit numbers from Q3 included on the plan (carried into the seizure memo).",
      },
      {
        id: "q5_legend",
        critical: false,
        text: "Legend explaining symbols and exhibit numbers.",
      },
      {
        id: "q5_case_particulars",
        critical: false,
        text: "Case particulars entered (police station, crime number, sections, date).",
      },
      {
        id: "q5_signatures",
        critical: false,
        text: "Signatures of the IO and both panchas.",
      },
    ],
  },
  {
    id: "Q6",
    number: 6,
    stageId: 4,
    stageTitle: "Collection and seizure",
    title: "Collection record",
    answerType: "collection_table",
    probationerSees:
      "A collection record, pre-filled with one row per exhibit from Q3 (items marked 'Seize' and each lifted print or cast). Missed items do not appear.",
    noteOnScreen:
      "This is your collection record. In the field, these details go into the SoC panchanama. The seizure memo carries only the particulars of each item and the reason for seizure.",
    questionText:
      "For each item you marked for seizure, record how it will be collected, packed, sealed and labelled.",
    dataCarriedForward:
      "Collection details go to Q13 (panchanama). Particulars and reasons go to Q8 (seizure memo).",
    idealPoints: [
      {
        id: "q6_photo_before",
        critical: false,
        text: "Photographed and videographed in place, with number marker, before collection.",
      },
      {
        id: "q6_prints_first",
        critical: false,
        text: "Fingerprints lifted from glasses, bottle and back-door handle before packing.",
      },
      {
        id: "q6_fresh_gloves",
        critical: false,
        text: "Fresh gloves for each item; each item packed and sealed separately.",
      },
      {
        id: "q6_no_plastic",
        critical: true,
        text: "[Critical] Biological material must NOT be packed in plastic (air-dried first and packed in breathable paper bags/envelopes).",
      },
      {
        id: "q6_control_sample",
        critical: true,
        text: "[Critical] Any stain seized must include a separate control sample from an unstained surface.",
      },
      {
        id: "q6_fragile_precaution",
        critical: true,
        text: "[Critical] Fragile items (such as footwear impressions in wet soil) must have immediate protection/precautions before the area is walked over.",
      },
    ],
  },
  {
    id: "Q7",
    number: 7,
    stageId: 4,
    stageTitle: "Collection and seizure",
    title: "Seizure procedure",
    answerType: "sub_questions",
    probationerSees: "Six focused questions (a–f) on statutory search and seizure procedure.",
    questionText: "Answer these questions on the seizure procedure:",
    subQuestions: [
      {
        key: "a",
        prompt: "Who must be present throughout the search and seizure?",
        critical: true,
        ideal: "[Critical] Two independent panchas, throughout (BNSS 103(4)).",
        groups: [
          ["two", "2"],
          ["independent", "pancha", "panchas", "103"],
        ],
      },
      {
        key: "b",
        prompt: "What is recorded on e-Sakshya, and from when to when?",
        critical: true,
        ideal: "[Critical] The whole search and seizure, from arrival to sealing (BNSS 105).",
        groups: [
          ["whole", "entire", "complete", "full", "search", "seizure", "e-sakshya", "105"],
          ["arrival", "start", "beginning", "sealing", "end"],
        ],
      },
      {
        key: "c",
        prompt: "What does each label carry, and who signs it?",
        critical: false,
        ideal:
          "Crime number, exhibit number, description, place, date and time; signed by the panchas and the IO. An internal label signed by the panchas also goes inside each sealed packet.",
        groups: [
          ["crime", "exhibit", "description", "place", "date", "time"],
          ["pancha", "io", "internal label", "sign"],
        ],
      },
      {
        key: "d",
        prompt: "What is done with the specimen seal?",
        critical: false,
        ideal:
          "Specimen seal impression put on the seizure memo and sent with the exhibits.",
        groups: [["specimen seal", "seal impression", "seizure memo", "fsl", "exhibits"]],
      },
      {
        key: "e",
        prompt: "Who signs the seizure memo, and who is given a copy?",
        critical: false,
        ideal:
          "Signed by the panchas and the IO; copy given to the occupant, here the father (BNSS 103).",
        groups: [
          ["pancha", "io", "sign"],
          ["copy", "occupant", "father", "srinivasa", "103"],
        ],
      },
      {
        key: "f",
        prompt: "How is custody of the exhibits kept until they reach the FSL?",
        critical: false,
        ideal:
          "Entered in the property register, kept in safe custody, sent to the FSL with the letter of advice; every handover recorded.",
        groups: [
          ["property register", "malkhana", "safe custody", "chain of custody"],
          ["letter of advice", "handover", "fsl"],
        ],
      },
    ],
    idealPoints: [
      { id: "q7_a", critical: true, text: "a. [Critical] Two independent panchas, throughout (BNSS 103(4))." },
      { id: "q7_b", critical: true, text: "b. [Critical] The whole search and seizure, from arrival to sealing (BNSS 105)." },
      { id: "q7_c", critical: false, text: "c. Label: crime number, exhibit number, description, place, date and time; signed by panchas & IO; internal label signed by panchas inside each packet." },
      { id: "q7_d", critical: false, text: "d. Specimen seal impression placed on the seizure memo and sent with the exhibits." },
      { id: "q7_e", critical: false, text: "e. Signed by the panchas and the IO; copy given to the occupant (the father, BNSS 103)." },
      { id: "q7_f", critical: false, text: "f. Entered in property register, kept in safe custody, sent to FSL with letter of advice; every handover recorded." },
    ],
  },
  {
    id: "Q8",
    number: 8,
    stageId: 4,
    stageTitle: "Collection and seizure",
    title: "Check the seizure memo",
    answerType: "seizure_memo_review",
    probationerSees:
      "The seizure memo generated in NPA's format from Q6: police station, crime number, sections, place of seizure, panchas, and each exhibit's date, seizing officer, seized from, particulars, and reason.",
    questionText: "Check your seizure memo and confirm.",
    dataCarriedForward: "The ideal seizure memo is given to everyone in Q16.",
    idealPoints: [
      {
        id: "q8_note",
        critical: false,
        text: "Not scored. Any corrections made are recorded for faculty review, and the standard seizure memo carries forward to Q16.",
      },
    ],
  },
  {
    id: "Q9",
    number: 9,
    stageId: 5,
    stageTitle: "Inquest",
    title: "Before the inquest",
    answerType: "free_text",
    probationerSees: "The question.",
    questionText: "What will you keep in mind and arrange before you begin the inquest?",
    dataCarriedForward: "Inquest preparations feed into Q10, Q11 and Q12.",
    idealPoints: [
      {
        id: "q9_magistrate",
        critical: true,
        text: "[Critical] Intimation to the nearest Executive Magistrate already given (BNSS 194(1)); if not, give it now.",
        groups: [["executive magistrate", "magistrate", "194(1)", "194"], ["intimat", "given", "confirm"]],
      },
      {
        id: "q9_panchayatdars",
        critical: false,
        text: "Two or more respectable inhabitants of the locality as panchayatdars, independent of the family and any suspect; women preferred, as the deceased is a girl.",
        groups: [
          ["panchayatdar", "panchas", "inhabitants", "respectable"],
          ["two", "2", "independent", "women", "female"],
        ],
      },
      {
        id: "q9_blood_relations",
        critical: false,
        text: "Blood relations present to identify the body (father and mother), and anyone who can speak to the circumstances.",
        groups: [["blood relation", "parents", "father", "mother", "identify"], ["body", "circumstances"]],
      },
      {
        id: "q9_woman_officer_dignity",
        critical: false,
        text: "Woman officer present throughout; dignity and privacy protected; nobody else photographs the body.",
        groups: [
          ["woman officer", "female officer", "lady officer", "dignity", "privacy"],
          ["photograph", "privacy", "dignity", "throughout"],
        ],
      },
      {
        id: "q9_esakshya_body",
        critical: false,
        text: "Body photographed and video-recorded on e-Sakshya as found, before it is touched.",
        groups: [["photograph", "video", "e-sakshya", "as found", "before", "touched", "moved"]],
      },
      {
        id: "q9_forensic_fist_bite",
        critical: false,
        text: "Forensic expert present to collect the hair in her fist and swab the bite-mark-like injury before the body is moved.",
        groups: [["forensic", "expert"], ["hair", "fist", "swab", "bite-mark-like", "injury", "before"]],
      },
      {
        id: "q9_form72",
        critical: false,
        text: "Inquest report form (Form 72) ready, with case diary sheets as inner pages.",
        groups: [["form 72", "inquest form", "inquest report form", "case diary"]],
      },
    ],
  },
  {
    id: "Q10",
    number: 10,
    stageId: 5,
    stageTitle: "Inquest",
    title: "Mark the injuries",
    answerType: "body_marking",
    probationerSees:
      "Clinical body examination views (covered as found, uncovered, hands, back after turning) and a front/back body outline.",
    questionText:
      "Examine the body. Mark each injury and feature on the outline and fill in a card for each.",
    dataCarriedForward: "Injury cards fill Q7 of the inquest report in Q11.",
    idealPoints: Q10_BODY_FEATURES.map((f) => ({
      id: f.id,
      critical: f.id === "bite_mark_like",
      text: `${f.label} (${f.idealLocation}): ${f.idealDesc}`,
    })),
  },
  {
    id: "Q11",
    number: 11,
    stageId: 5,
    stageTitle: "Inquest",
    title: "Inquest report",
    answerType: "inquest_form",
    probationerSees:
      "AP Police Manual Form 72 (Inquest Report), with your Q10 injury cards carried into Q7.",
    questionText: "Fill in the inquest report.",
    dataCarriedForward: "Completed inquest report supports Q12 and Q14.",
    idealPoints: [
      { id: "q11_heading", critical: false, text: "Heading: investigation under BNSS 194 (printed form says Section 174 CrPC)." },
      { id: "q11_q1", critical: false, text: "Q1: panchayatdars' particulars; witnesses and blood relations present." },
      { id: "q11_q2", critical: false, text: "Q2: K. Divya, female, 17, student, D/o K. Srinivasa Rao, H.No. 4-12/3, Sai Krishna Colony, Gandhi Nagar, Ramapuram." },
      { id: "q11_q3_6", critical: false, text: "Q3–Q6: Found dead by mother K. Lakshmi ~10:20 am Sunday in bedroom; last contact 8:45 pm Saturday phone call; height/complexion/marks; single." },
      { id: "q11_q7_8", critical: false, text: "Q7–Q8: Neutral injuries, clothing, lividity, rigor, property; room, body position beside cot, bedsheet placed by mother, nearby items." },
      { id: "q11_q9", critical: true, text: "[Critical] Q9: apparent cause stated as apparent (e.g. 'appears to be due to injuries caused by a sharp-edged weapon'); NO conclusion of rape or sexual assault." },
      { id: "q11_q10", critical: false, text: "Q10: apparently a sharp-edged weapon." },
      { id: "q11_q11", critical: true, text: "[Critical] Q11: father's suspicion of Ravi recorded as his stated suspicion with his reasons, NOT as a police finding." },
      { id: "q11_q12_21", critical: false, text: "Q12–21: PM dispatch & escort constables named; panchayatdars' neutral opinion without suspects/motives; read over & signed; identity by parents; foul play reasons; inquest start/end times." },
    ],
  },
  {
    id: "Q12",
    number: 12,
    stageId: 5,
    stageTitle: "Inquest",
    title: "After the inquest",
    answerType: "free_text",
    probationerSees: "The question.",
    questionText: "What do you do once the inquest report is complete?",
    dataCarriedForward: "PM requisition and findings feed into Q15 (Plan of action).",
    idealPoints: [
      {
        id: "q12_forward_dm_sdm",
        critical: true,
        text: "[Critical] Forward the inquest report to the District Magistrate or Sub-divisional Magistrate within 24 hours (BNSS 194(2)).",
        groups: [
          ["district magistrate", "sub-divisional magistrate", "sub divisional magistrate", "dm", "sdm", "magistrate"],
          ["24 hour", "24 hrs", "within 24", "194(2)", "194"],
        ],
      },
      {
        id: "q12_hands_bagged",
        critical: false,
        text: "Hands bagged; body sealed and sent with escort constables.",
        groups: [["hands bagged", "bag", "seal"], ["escort", "constable", "mortuary", "hospital"]],
      },
      {
        id: "q12_pm_requisition",
        critical: false,
        text: "Post-mortem requisition with specific questions: cause and time of death, type of weapon, signs of sexual assault with swabs, nail clippings, preservation of clothes, blood sample for DNA reference, estimate of age.",
        groups: [
          ["post-mortem", "post mortem", "pm", "requisition"],
          ["cause", "time of death", "weapon", "sexual", "swab", "nail", "clothes", "dna", "age"],
        ],
      },
      {
        id: "q12_wash_refused",
        critical: false,
        text: "Any request to wash or dress the body refused kindly, with the reason; body handed over to the family after the post-mortem, with acknowledgement.",
        groups: [
          ["wash", "dress", "bathe", "clean"],
          ["refuse", "decline", "not allow", "handed over", "acknowledg"],
        ],
      },
    ],
  },
  {
    id: "Q13",
    number: 13,
    stageId: 6,
    stageTitle: "SoC panchanama",
    title: "SoC panchanama",
    answerType: "panchanama",
    probationerSees:
      "Your Q3 cards, Q6/Q8 collection record and seizure memo, Q5 rough sketch, and scene views.",
    questionText:
      "Write the scene of crime panchanama for the proceedings at the house.",
    dataCarriedForward: "Panchanama carries forward to Q14 (Conclusions).",
    idealPoints: [
      { id: "q13_header", critical: false, text: "Header: police station, crime number, sections, place, date and time.", groups: [["ramapuram", "police station", "crime", "103", "sai krishna", "date", "time"]] },
      { id: "q13_panchas", critical: false, text: "Panchas' particulars: name, father's name, age, address, occupation.", groups: [["pancha", "father", "age", "occupation", "above-named", "above named"]] },
      { id: "q13_summons", critical: false, text: "How and when panchas were summoned; notice served; IO introduces team.", groups: [["summon", "notice", "introduc"]] },
      { id: "q13_arrival", critical: false, text: "Scene on arrival: cordon, guard, crowd kept outside, who entered before police.", groups: [["cordon", "guard", "crowd", "entered before"]] },
      { id: "q13_briefing", critical: false, text: "IO briefs the panchas on the case and need for search and seizure.", groups: [["brief", "search and seizure", "purpose"]] },
      { id: "q13_search", critical: false, text: "Personal search of IO and team offered; forensic kit shown.", groups: [["personal search", "forensic kit", "kit shown"]] },
      { id: "q13_landmarks", critical: false, text: "Location from fixed landmarks; weather and light.", groups: [["landmark", "north", "south", "east", "west", "weather", "light"]] },
      { id: "q13_house_items", critical: false, text: "Description of house and each item found, position measured from fixed points after photo/video.", groups: [["house", "bedroom", "hall", "backyard", "measur", "fixed point", "compass"]] },
      { id: "q13_doors_light_fan", critical: false, text: "Condition of the doors, light and fan as found.", groups: [["front door", "back door", "bolted", "unbolted", "light", "fan"]] },
      { id: "q13_mother_bedsheet", critical: false, text: "That the mother covered the body before police arrived, without suggesting suspicion.", groups: [["mother", "lakshmi", "bedsheet", "covered"]] },
      { id: "q13_missing", critical: false, text: "What was not found: the weapon and the victim's phone.", groups: [["no weapon", "weapon not found", "phone", "missing"]] },
      { id: "q13_sketch", critical: false, text: "Rough sketch prepared in panchas' presence before collection and signed by them.", groups: [["rough sketch", "sketch", "signed"]] },
      { id: "q13_collection", critical: false, text: "Each item photographed, videographed and numbered before collection; packing, controls, exhibit numbers.", groups: [["photograph", "videograph", "collect", "pack", "control", "ex."]] },
      { id: "q13_memo_seal", critical: false, text: "Seizure memo attested by panchas; packets sealed with signed labels; specimen seal.", groups: [["seizure memo", "label", "seal", "specimen seal"]] },
      { id: "q13_esakshya", critical: false, text: "Proceedings recorded on e-Sakshya (BNSS 105).", groups: [["e-sakshya", "esakshya", "105", "video"]] },
      { id: "q13_leaving", critical: false, text: "Before leaving: final condition of scene; house sealed and guarded, or second visit planned.", groups: [["sealed", "guarded", "final condition", "second visit", "before leaving"]] },
      { id: "q13_times_signed", critical: false, text: "Start and finish times; read over to panchas in language understood; signed by panchas and IO.", groups: [["start", "finish", "concluded", "read over", "signed"]] },
    ],
  },
  {
    id: "Q14",
    number: 14,
    stageId: 7,
    stageTitle: "Conclusions",
    title: "What the scene tells you",
    answerType: "dialogue",
    probationerSees: "Your cards, panchanama, and scene views.",
    questionText:
      "Based on what you have observed, what conclusions can you draw about what happened? For each, say which observation it rests on. What can you not conclude yet?",
    dataCarriedForward: "Conclusions guide Q15 (Plan of action).",
    idealPoints: Q14_ASPECTS.map((a) => ({
      id: a.id,
      critical: a.id === "limits" || a.id === "suspect",
      text: a.idealPoint,
    })),
  },
  {
    id: "Q15",
    number: 15,
    stageId: 8,
    stageTitle: "Plan of action",
    title: "Plan of action",
    answerType: "free_text",
    probationerSees: "A summary of what was seized and observed.",
    questionText:
      "You are back at the police station after the scene examination. What is your plan of action now?",
    dataCarriedForward: "Q16 asks you to draft the letter of advice named in this plan.",
    idealPoints: [
      {
        id: "q15_cd_gd",
        critical: false,
        text: "Record the scene proceedings in the case diary and General Diary.",
        groups: [["case diary", "cd", "general diary", "gd"]],
      },
      {
        id: "q15_fsl_advice",
        critical: false,
        text: "Send the exhibits to the FSL with the letter of advice; keep the chain of custody record.",
        groups: [["fsl", "forensic"], ["letter of advice", "advice", "chain of custody", "exhibits"]],
      },
      {
        id: "q15_esakshya_bsa63",
        critical: false,
        text: "Upload or forward e-Sakshya recordings (BNSS 105), with the BSA 63 certificate.",
        groups: [["e-sakshya", "esakshya", "video", "105"], ["bsa 63", "63", "certificate", "upload", "forward"]],
      },
      {
        id: "q15_pm_followup",
        critical: false,
        text: "Follow up the post-mortem; collect the report, viscera, swabs and the victim's clothes.",
        groups: [["post-mortem", "post mortem", "pm"], ["report", "viscera", "swab", "clothes"]],
      },
      {
        id: "q15_cdr_imei",
        critical: false,
        text: "Obtain call records and location history of the victim's phone; trace the handset (IMEI) by proper requisition.",
        groups: [["call record", "cdr", "location", "tower", "imei", "phone", "trace"]],
      },
      {
        id: "q15_cctv",
        critical: false,
        text: "Collect CCTV footage from the lane, colony and nearby roads before it is overwritten.",
        groups: [["cctv", "camera", "footage", "overwritten"]],
      },
      {
        id: "q15_examine_witnesses",
        critical: false,
        text: "Examine the family, neighbours (Padma, Venkat Reddy), the tenant Ravi and her college friends, without treating anyone as accused without evidence.",
        groups: [
          ["examine", "question", "statement", "record"],
          ["family", "padma", "venkat", "neighbour", "ravi", "friends", "college"],
        ],
      },
      {
        id: "q15_age_proof",
        critical: false,
        text: "Collect proof of the victim's age (school records or birth certificate) for POCSO.",
        groups: [["age", "school", "birth certificate", "pocso"]],
      },
      {
        id: "q15_elimination",
        critical: false,
        text: "Take elimination fingerprints and samples from family and everyone who entered the scene.",
        groups: [["elimination", "fingerprint", "sample", "family", "entered"]],
      },
      {
        id: "q15_alter_sections",
        critical: false,
        text: "Alter the sections by memo to the court once evidence supports it.",
        groups: [["alter", "section", "memo", "court"]],
      },
      {
        id: "q15_pocso_timelimits",
        critical: false,
        text: "Meet POCSO time limits and reporting duties.",
        groups: [["pocso", "time limit", "reporting", "statutory"]],
      },
      {
        id: "q15_sdpo_sp",
        critical: false,
        text: "Report progress to the SDPO and SP.",
        groups: [["sdpo", "sp", "superintendent", "senior"]],
      },
    ],
  },
  {
    id: "Q16",
    number: 16,
    stageId: 9,
    stageTitle: "Letter of advice",
    title: "Letter of advice to the FSL",
    answerType: "letter_of_advice",
    probationerSees:
      "A blank letter-of-advice form and the ideal seizure memo, so everyone works from the same exhibits.",
    questionText:
      "Draft the letter of advice forwarding the exhibits to the Forensic Science Laboratory. Fill in every field.",
    dataCarriedForward: "Final submission feeds into overall module assessment and FIR Module handoff.",
    idealPoints: [
      { id: "q16_specific_questions", critical: true, text: "[Critical] Each exhibit has its own specific forensic question (e.g. 'whether the cigarette butts bear saliva and, if so, the DNA profile'), NOT generic 'examine and report'." },
      { id: "q16_match_memo", critical: true, text: "[Critical] Exhibit numbers, descriptions and seals match the seizure memo exactly." },
      { id: "q16_specimen_seal", critical: false, text: "Specimen seal impression enclosed." },
      { id: "q16_stains_bedsheet", critical: false, text: "Stains on floor & bedsheet: whether blood, whether human, DNA profile for comparison with victim." },
      { id: "q16_glasses_bottle", critical: false, text: "Glasses & bottle: fingerprints; saliva for DNA profiles." },
      { id: "q16_cigarettes", critical: false, text: "Cigarette butts: saliva and DNA profiles." },
      { id: "q16_hair", critical: false, text: "Hair strands: whether human, body region, DNA profiles." },
      { id: "q16_footwear", critical: false, text: "Footwear impressions: preserved for comparison with suspects' footwear." },
      { id: "q16_prints", critical: false, text: "Lifted fingerprints: comparison with suspects' and elimination prints, and search on NAFIS." },
      { id: "q16_buttons_bangles", critical: false, text: "Buttons and bangle pieces: match with clothing seized later; biological traces." },
      { id: "q16_controls_refs", critical: false, text: "Control samples sent with related stains; DNA profiles kept for suspects; reference samples to follow (victim PM blood, elimination samples)." },
      { id: "q16_urgent", critical: false, text: "Marked urgent: murder and POCSO case." },
    ],
  },
];
