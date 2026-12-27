import type {
  ResearchDrawings,
  ResearchPage,
  ResearchScene,
  StagePart,
} from "./types";

/** For the browser tab and for search results. */
const researchDescription =
  "BERTBoost, published research that predicts ICU readmissions from a patient\u2019s numbers and notes.";

/** Where the paper itself is. */
const paper =
  "https://link.springer.com/chapter/10.1007/978-3-032-07373-0_12";

/**
 * The page, one screen at a time. Each step names the drawing that belongs
 * beside it; the stage picks the drawing by that name.
 */
const parts: readonly StagePart<ResearchScene>[] = [
  {
    scene: "numbers",
    place: "first",
    caret: true,
    blocks: [{ kind: "heading", text: "Research" }],
  },

  /* ---- BERTBoost ---- */
  /* The name, the two grey lines and the one big line stay at the top of the
     window while every step of the paper passes under them. */
  {
    head: [
      { kind: "name", text: "BERTBoost" },
      {
        kind: "role",
        lines: ["Published research, 2025", "Springer, CCIS series"],
      },
      {
        kind: "say",
        text: "Predicts which intensive care patients will be back within 30 days.",
        link: null,
      },
    ],
    steps: [
      {
        scene: "days",
        place: null,
        caret: false,
        blocks: [
          {
            kind: "text",
            text: "It reads the numbers in a patient\u2019s record, and the words too.",
          },
        ],
      },
      {
        scene: "record",
        place: null,
        caret: false,
        blocks: [
          { kind: "label", text: "Why" },
          {
            kind: "say",
            text: "The numbers looked fine. The note said he lived alone.",
            link: null,
          },
          {
            kind: "text",
            text: "A hospital record has two halves. One is structured: age, diagnoses, lab results. The other is what somebody wrote down: who is at home, and whether the medicines are being taken.",
          },
          {
            kind: "text",
            text: "Most models that predict readmission read only the first half. We wanted one that reads both.",
          },
        ],
      },
      {
        scene: "stays",
        place: null,
        caret: false,
        blocks: [
          { kind: "label", text: "The data" },
          { kind: "say", text: "About three in ten came back.", link: null },
          {
            kind: "text",
            text: "We used 7,917 intensive care stays from MIMIC-III, a public research database with patient identities removed. The model\u2019s job was to spot those three in ten on the day they left.",
          },
        ],
      },
      {
        scene: "squeeze",
        place: null,
        caret: false,
        blocks: [
          { kind: "label", text: "Reading the words" },
          { kind: "say", text: "A page of notes becomes 50 numbers.", link: null },
          {
            kind: "text",
            text: "ClinicalBERT, a language model trained on hospital notes, turns each discharge summary into 768 numbers. We compressed those to 50, which keep 85% of the variation.",
          },
        ],
      },
      {
        scene: "trees",
        place: null,
        caret: false,
        blocks: [
          { kind: "label", text: "Putting the halves together" },
          {
            kind: "say",
            text: "Numbers and words, side by side, in one model.",
            link: null,
          },
          {
            kind: "text",
            text: "XGBoost takes both and builds about 80 small decision trees. Each new tree corrects what the earlier ones got wrong.",
          },
        ],
      },
      {
        scene: "found",
        place: null,
        caret: false,
        blocks: [
          { kind: "label", text: "Results" },
          {
            kind: "say",
            text: "Numbers alone found half of the patients who came back. With the notes, it found 73%.",
            link: null,
          },
          {
            kind: "text",
            text: "That is 684 of the 942 returns in the test set. Same kind of model, same patients. The difference was reading the notes.",
          },
        ],
      },
      {
        scene: "measures",
        place: null,
        caret: false,
        blocks: [
          {
            kind: "say",
            text: "When it raised an alarm, it was right 95% of the time.",
            link: null,
          },
          {
            kind: "text",
            text: "Only 33 of its 717 alarms were false. Accuracy was 89.7%, and ROC-AUC, which measures how well it ranks risk, rose from 0.75 to 0.922.",
          },
        ],
      },
      {
        scene: "clues",
        place: null,
        caret: false,
        blocks: [
          { kind: "label", text: "What it relied on" },
          {
            kind: "say",
            text: "The notes were among its strongest clues.",
            link: null,
          },
          {
            kind: "text",
            text: "They ranked beside age, other illnesses and length of stay. Gender made little difference.",
          },
        ],
      },
    ],
  },

  /* ---- The heading lets go here ---- */
  {
    scene: "hospital",
    place: null,
    caret: false,
    blocks: [
      { kind: "label", text: "Limits" },
      { kind: "say", text: "It has only seen one hospital.", link: null },
      {
        kind: "text",
        text: "The records are from 2001 to 2012, and returns to other hospitals don\u2019t show up in them. It also has to wait for the finished discharge summary. It is research, not a tool in use.",
      },
      {
        kind: "text",
        text: "Next: newer data, more hospitals, and clearer reasons for each prediction.",
      },
    ],
  },

  /* ---- The cursor comes back ---- */
  {
    scene: "caret",
    place: "last",
    caret: true,
    blocks: [
      {
        kind: "say",
        text: "",
        link: { label: "Read the paper at Springer", href: paper },
      },
      {
        kind: "text",
        text: "Written with Kartik Kasana and Janhvi Agrawal, and supervised by Prof. Rahul Katarya, at Delhi Technological University.",
      },
    ],
  },
];

/** Every word and number inside a drawing. The drawings hold none. */
const drawings: ResearchDrawings = {
  numbers: {
    hidden: ["limited home support", "medication non-adherence", "lives alone"],
  },
  days: { span: 30, caption: "Days since leaving intensive care" },
  record: {
    numbersHead: "Numbers",
    noteHead: "Note",
    rows: [
      ["Age", "67"],
      ["Heart rate", "78"],
      ["Creatinine", "1.0"],
      ["Haematocrit", "41"],
      ["Days in ICU", "3"],
    ],
    note: [
      "Stable. Fit to",
      "leave today.",
      "",
      "Lives alone.",
      "Limited support",
      "at home.",
      "",
      "Follow up in",
      "two weeks.",
    ],
    marked: 3,
    caption: "Invented patient",
  },
  stays: {
    total: 7917,
    back: 2375,
    each: "Each dot is one intensive care stay",
    sorted: "White: came back within 30 days",
  },
  squeeze: {
    all: 768,
    kept: 50,
    before: "768 numbers for one note",
    after: "50 numbers. Heights are an illustration",
  },
  trees: {
    numbersHead: "Numbers",
    wordsHead: "Words",
    many: 80,
    caption: "Illustration. About 80 trees",
  },
  found: {
    total: 942,
    alone: 471,
    both: 684,
    fromPercent: 50,
    toPercent: 72.6,
    aloneLabel: "found with numbers alone",
    bothLabel: "found with numbers and notes",
    caption: "Each dot is a patient who came back",
  },
  measures: {
    rows: [
      {
        line: "Right when it raises an alarm",
        name: "Precision",
        alone: 0.65,
        both: 0.954,
        as: "percent",
      },
      {
        line: "Finds those who return",
        name: "Recall",
        alone: 0.5,
        both: 0.726,
        as: "percent",
      },
      {
        line: "Right overall",
        name: "Accuracy",
        alone: 0.7,
        both: 0.897,
        as: "percent",
      },
      {
        line: "Ranks risk correctly",
        name: "ROC-AUC",
        alone: 0.75,
        both: 0.922,
        as: "ratio",
      },
    ],
    caption: "Grey: numbers alone. Bright: numbers and notes",
  },
  clues: {
    names: ["Age", "Other illnesses", "Length of stay", "The notes"],
    caption: "Not in order",
  },
  hospital: { caption: "Illustration" },
};

export const research: ResearchPage = {
  heading: "Research",
  description: researchDescription,
  parts,
  drawings,
};
