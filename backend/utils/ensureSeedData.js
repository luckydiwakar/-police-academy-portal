import User from "../models/User.js";
import TrainingVideoItem from "../models/TrainingVideoItem.js";
import Assessment from "../models/Assessment.js";
import {
  DEFAULT_FIR_QUIZ,
  DEFAULT_SOC_CASE1_ASSESSMENT,
} from "./defaultAssessments.js";

const DEFAULT_TRAINING_VIDEOS = [
  {
    moduleSlug: "murder-fir",
    title: "FIR",
    caseStudy: "Murder Investigation",
    videoUrl: "/videos/investigation.mp4",
    durationLabel: "10 mins",
    description:
      "First Information Report registration procedures under Section 173 BNSS for Murder cases.",
    isActive: true,
    order: 1,
  },
  {
    moduleSlug: "murder-soc",
    title: "Scene of Crime (SOC)",
    caseStudy: "Murder Investigation",
    videoUrl: "/videos/investigation.mp4",
    durationLabel: "15 mins",
    description:
      "Complete 9-stage Scene of Crime examination, protection, marking, sketching, and inquest workflow.",
    isActive: true,
    order: 2,
  },
  {
    moduleSlug: "murder-police-station",
    title: "Police Station",
    caseStudy: "Murder Investigation",
    videoUrl: "/videos/investigation.mp4",
    durationLabel: "11 mins",
    description:
      "Police station diary entries, dispatch of guard party, and statutory reporting checklists.",
    isActive: true,
    order: 3,
  },
  {
    moduleSlug: "murder-investigation",
    title: "Investigation",
    caseStudy: "Murder Investigation",
    videoUrl: "/videos/investigation.mp4",
    durationLabel: "14 mins",
    description:
      "Step-by-step criminal investigation methodology under BNSS Section 176.",
    isActive: true,
    order: 4,
  },
  {
    moduleSlug: "murder-search-seizure",
    title: "Search & Seizure",
    caseStudy: "Murder Investigation",
    videoUrl: "/videos/investigation.mp4",
    durationLabel: "12 mins",
    description:
      "Collection, sealing, panchanama documentation, and chain-of-custody procedures for exhibits.",
    isActive: true,
    order: 5,
  },
  {
    moduleSlug: "murder-witness-examination",
    title: "Witness Examination",
    caseStudy: "Murder Investigation",
    videoUrl: "/videos/investigation.mp4",
    durationLabel: "13 mins",
    description:
      "Field questioning of family members, neighbours, and independent panch witnesses.",
    isActive: true,
    order: 6,
  },
  {
    moduleSlug: "murder-witness-statements",
    title: "Witness Statements",
    caseStudy: "Murder Investigation",
    videoUrl: "/videos/investigation.mp4",
    durationLabel: "11 mins",
    description:
      "Accurate recording and verification of witness statements during homicide investigation.",
    isActive: true,
    order: 7,
  },
  {
    moduleSlug: "murder-forensic-reports",
    title: "Forensic Reports",
    caseStudy: "Murder Investigation",
    videoUrl: "/videos/investigation.mp4",
    durationLabel: "14 mins",
    description:
      "Post-mortem, FSL requisition, and biological/trace evidence forwarding procedures.",
    isActive: true,
    order: 8,
  },
  {
    moduleSlug: "murder-case-study",
    title: "Case Study",
    caseStudy: "Murder Investigation",
    videoUrl: "/videos/investigation.mp4",
    durationLabel: "16 mins",
    description:
      "Integrated Case 1 homicide walkthrough combining SOC, FSL, and charge-sheet planning.",
    isActive: true,
    order: 9,
  },
];

export async function ensureSeedData() {
  const adminUsername = String(process.env.ADMIN_USERNAME || "admin")
    .trim()
    .toLowerCase();
  const adminEmail = String(process.env.ADMIN_EMAIL || "admin@svpnpa.gov.in")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminPassword && adminPassword.length >= 6) {
    const existingAdmin = await User.findOne({
      $or: [{ username: adminUsername }, { email: adminEmail }, { role: "admin" }],
    });

    if (!existingAdmin) {
      await User.create({
        username: adminUsername,
        fullName: "Academy Portal Administrator",
        designation: "Commanding Admin Officer",
        mobileNumber: "9000000000",
        email: adminEmail,
        gender: "Other",
        password: adminPassword,
        role: "admin",
      });
      console.log(`Seeded default admin account (${adminUsername} / ${adminEmail})`);
    } else if (!existingAdmin.username && existingAdmin.role === "admin") {
      existingAdmin.username = adminUsername;
      await existingAdmin.save();
    }
  }

  const videoCount = await TrainingVideoItem.countDocuments();
  if (videoCount === 0) {
    await TrainingVideoItem.insertMany(DEFAULT_TRAINING_VIDEOS);
    console.log(`Seeded ${DEFAULT_TRAINING_VIDEOS.length} default training video modules`);
  }

  const firQuiz = await Assessment.findOne({ slug: "fir-pre-quiz" });
  if (!firQuiz) {
    await Assessment.create(DEFAULT_FIR_QUIZ);
    console.log("Seeded default FIR Pre-Registration Quiz record");
  }

  const socAssessment = await Assessment.findOne({ slug: "murder-soc-case-1" });
  if (!socAssessment) {
    await Assessment.create(DEFAULT_SOC_CASE1_ASSESSMENT);
    console.log("Seeded default Case 1 SOC Assessment record");
  } else if (
    !socAssessment.schemaVersion ||
    socAssessment.schemaVersion < 2 ||
    socAssessment.questions.some((q) => q.questionId === "Q3-Q5")
  ) {
    socAssessment.quizKind = "soc-case1";
    socAssessment.isBuiltInCase1 = true;
    socAssessment.schemaVersion = 2;
    socAssessment.questions = DEFAULT_SOC_CASE1_ASSESSMENT.questions;
    await socAssessment.save();
    console.log("Upgraded Case 1 SOC Assessment record to 16 editable questions");
  }
}
