export const ADMIN_CASE_STUDIES = [
  {
    slug: "murder",
    title: "Murder",
    category: "Murder Investigation",
    description:
      "Manage Murder case studies (Murder 1–3), FIR & SOC assessments, training videos, and investigation modules.",
    featured: true,
    iconName: "FilePlus",
    color: "blue",
  },
  {
    slug: "firing-weapons",
    title: "Firing of Weapons",
    category: "Firing of Weapons",
    description:
      "Manage Firing of Weapons case study videos and related police investigation training.",
    featured: false,
    iconName: "FileSearch",
    color: "gold",
  },
  {
    slug: "suspicious-deaths",
    title: "Hanging and Suspicious Deaths",
    category: "Hanging and Suspicious Deaths",
    description:
      "Manage Hanging and Suspicious Deaths case study videos and investigation training.",
    featured: false,
    iconName: "ClipboardCheck",
    color: "purple",
  },
  {
    slug: "murder-sexual-offences",
    title: "Murder Involving Sexual Offences",
    category: "Murder Involving Sexual Offences",
    description:
      "Manage Murder Involving Sexual Offences case study modules and training materials.",
    featured: false,
    iconName: "FilePlus",
    color: "green",
  },
  {
    slug: "robbery",
    title: "Robbery",
    category: "Robbery",
    description:
      "Manage Robbery case study videos and related police investigation training.",
    featured: false,
    iconName: "FileSearch",
    color: "blue",
  },
  {
    slug: "dacoity",
    title: "Dacoity",
    category: "Dacoity",
    description:
      "Manage Dacoity case study videos and related police investigation training.",
    featured: false,
    iconName: "BriefcaseBusiness",
    color: "gold",
  },
  {
    slug: "theft",
    title: "Theft",
    category: "Theft",
    description:
      "Manage Theft case study videos and related police investigation training.",
    featured: false,
    iconName: "ClipboardCheck",
    color: "purple",
  },
  {
    slug: "kidnapping",
    title: "Kidnapping",
    category: "Kidnapping",
    description:
      "Manage Kidnapping case study videos and related police investigation training.",
    featured: false,
    iconName: "FilePlus",
    color: "green",
  },
  {
    slug: "rape-sexual-offences",
    title: "Rape and Other Sexual Offences",
    category: "Rape and Other Sexual Offences",
    description:
      "Manage Rape and Other Sexual Offences case study modules and training.",
    featured: false,
    iconName: "FileSearch",
    color: "blue",
  },
  {
    slug: "ndps",
    title: "NDPS Cases",
    category: "NDPS Cases",
    description:
      "Manage NDPS Cases training videos and narcotics investigation procedures.",
    featured: false,
    iconName: "ClipboardCheck",
    color: "gold",
  },
  {
    slug: "cheating-fraud",
    title: "Cheating and Fraud",
    category: "Cheating and Fraud",
    description:
      "Manage Cheating and Fraud case study videos and financial crime training.",
    featured: false,
    iconName: "BriefcaseBusiness",
    color: "purple",
  },
  {
    slug: "misappropriation",
    title: "Criminal Misappropriation of Property",
    category: "Criminal Misappropriation of Property",
    description:
      "Manage Criminal Misappropriation of Property case study and investigation training.",
    featured: false,
    iconName: "FilePlus",
    color: "green",
  },
  {
    slug: "pocso",
    title: "POCSO",
    category: "POCSO",
    description:
      "Manage POCSO case study modules, statutory compliance, and training.",
    featured: false,
    iconName: "FileSearch",
    color: "blue",
  },
  {
    slug: "human-trafficking",
    title: "Human Trafficking",
    category: "Human Trafficking",
    description:
      "Manage Human Trafficking case study videos and investigation training.",
    featured: false,
    iconName: "ClipboardCheck",
    color: "gold",
  },
  {
    slug: "crimes-women-children",
    title: "Crimes Against Women and Children",
    category: "Crimes Against Women and Children",
    description:
      "Manage Crimes Against Women and Children case study and training materials.",
    featured: false,
    iconName: "BriefcaseBusiness",
    color: "purple",
  },
  {
    slug: "matrimonial-offences",
    title: "Matrimonial Offences",
    category: "Matrimonial Offences",
    description:
      "Manage Matrimonial Offences case study videos and investigation training.",
    featured: false,
    iconName: "FilePlus",
    color: "green",
  },
  {
    slug: "dowry-death",
    title: "Dowry Death",
    category: "Dowry Death",
    description:
      "Manage Dowry Death case study videos and inquest investigation training.",
    featured: false,
    iconName: "FileSearch",
    color: "blue",
  },
];

export const MURDER_CASE_CARDS = [
  {
    id: "murder-1",
    title: "Murder 1",
    description:
      "Manage Case 1 homicide training — FIR video & pre-quiz, 9-stage SOC assessment (Q1–Q16), and all investigation modules.",
    iconName: "FileSearch",
    color: "blue",
    available: true,
  },
  {
    id: "murder-2",
    title: "Murder 2",
    description:
      "Multi-scene homicide investigation case study focusing on forensic correlation and witness verification.",
    iconName: "ClipboardCheck",
    color: "gold",
    available: false,
  },
  {
    id: "murder-3",
    title: "Murder 3",
    description:
      "Complex circumstantial homicide investigation covering digital call records and charge-sheet review.",
    iconName: "Fingerprint",
    color: "purple",
    available: false,
  },
];

export const MURDER_MODULES = [
  {
    moduleSlug: "murder-fir",
    title: "FIR",
    subtitle: "FIR Video, Pre-Registration Quiz & Records",
    description:
      "Manage the FIR training lecture video, modify FIR Pre-Registration Quiz questions, and inspect registered FIR submissions.",
    assessmentSlug: "fir-pre-quiz",
    defaultTab: "quiz",
    color: "blue",
  },
  {
    moduleSlug: "murder-soc",
    title: "SOC",
    subtitle: "Case 1 Assessment (Q1–Q16), SOC Video & Scores",
    description:
      "Manage all 9 stages & 16 questions of Case 1 SOC Quiz, upload/replace the SOC training video, and review officer SOC attempts.",
    assessmentSlug: "murder-soc-case-1",
    defaultTab: "quiz",
    color: "gold",
  },
  {
    moduleSlug: "murder-police-station",
    title: "Police Station",
    subtitle: "Station Diary & Guard Dispatch Video",
    description:
      "Manage the Police Station lecture video, duration, description, and module visibility.",
    defaultTab: "video",
    color: "purple",
  },
  {
    moduleSlug: "murder-investigation",
    title: "Investigation",
    subtitle: "BNSS Section 176 Investigation Video",
    description:
      "Upload or update the criminal investigation methodology training video.",
    defaultTab: "video",
    color: "green",
  },
  {
    moduleSlug: "murder-search-seizure",
    title: "Search & Seizure",
    subtitle: "Evidence Collection & Sealing Video",
    description:
      "Manage Search & Seizure training video and module availability.",
    defaultTab: "video",
    color: "blue",
  },
  {
    moduleSlug: "murder-witness-examination",
    title: "Witness Examination",
    subtitle: "Field Questioning Training Video",
    description:
      "Manage the Witness Examination training video and module availability.",
    defaultTab: "video",
    color: "gold",
  },
  {
    moduleSlug: "murder-witness-statements",
    title: "Witness Statements",
    subtitle: "Statement Recording Training Video",
    description:
      "Manage the Witness Statements training lecture video.",
    defaultTab: "video",
    color: "purple",
  },
  {
    moduleSlug: "murder-forensic-reports",
    title: "Forensic Reports",
    subtitle: "Post-Mortem & FSL Forwarding Video",
    description:
      "Manage the Forensic Reports & FSL requisition training video.",
    defaultTab: "video",
    color: "green",
  },
  {
    moduleSlug: "murder-case-study",
    title: "Case Study",
    subtitle: "Integrated Homicide Walkthrough Video",
    description:
      "Manage the integrated Case Study lecture video.",
    defaultTab: "video",
    color: "blue",
  },
];
