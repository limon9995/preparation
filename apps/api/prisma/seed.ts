import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const hscScienceSubjects = [
  'Physics 1st Paper',
  'Physics 2nd Paper',
  'Chemistry 1st Paper',
  'Chemistry 2nd Paper',
  'Biology 1st Paper',
  'Biology 2nd Paper',
  'Higher Math 1st Paper',
  'Higher Math 2nd Paper',
];
const hscArtsSubjects = [
  'History of Bangladesh',
  'Civics & Good Governance',
  'Economics 1st Paper',
  'Economics 2nd Paper',
  'Geography 1st Paper',
  'Geography 2nd Paper',
];
const hscCommerceSubjects = ['Accounting 1st Paper', 'Accounting 2nd Paper', 'Finance & Banking', 'Business Organization & Management'];

// Curriculum-accurate chapter/topic names per subject. Literature-based papers (Bangla,
// English 1st Paper) use skill/section groupings rather than specific prose/poem titles,
// since exact selections vary by textbook edition and shouldn't be asserted precisely here.
const CHAPTERS_BY_SUBJECT: Record<string, string[]> = {
  'Bangla 1st Paper': ['Prose (গদ্য)', 'Poetry (কবিতা)', 'Drama (নাটক)'],
  'Bangla 2nd Paper': ['Parts of Speech (পদ প্রকরণ)', 'Sentence Structure (বাক্য গঠন)', 'Paragraph & Composition', 'Letter & Application Writing', 'Essay Writing'],
  'English 1st Paper': ['Seen Comprehension', 'Cloze Test', 'Rearranging Sentences', 'Gap Filling', 'Paragraph & Composition Writing'],
  'English 2nd Paper': [
    'Parts of Speech',
    'Tense',
    'Voice: Active & Passive',
    'Narration: Direct & Indirect Speech',
    'Sentence Transformation',
    'Punctuation',
    'Preposition',
    'Right Form of Verb',
  ],
  Mathematics: [
    'Real Numbers',
    'Sets and Functions',
    'Algebraic Expressions',
    'Exponents and Logarithms',
    'Equations with One or Two Variables',
    'Lines, Angles and Triangles',
    'Practical Geometry',
    'Circle',
    'Trigonometric Ratios',
    'Distance and Height',
    'Statistics',
  ],
  'General Science': [
    'Classification of Living Things',
    'Cell and Tissue',
    'Nutrition',
    'Force and Motion',
    'Work and Energy',
    'Matter and Its States',
    'Chemical Change',
    'Electricity',
    'Our Environment and Ecosystem',
  ],
  ICT: [
    'Introduction to ICT',
    'Computer and Its Components',
    'Communication Systems and Networking',
    'Number System and Digital Devices',
    'Introduction to Web Design',
    'Introduction to Programming',
    'Database Management System',
  ],
  'Bangladesh & Global Studies': [
    'Bangladesh: Land and Environment',
    'History of Bangladesh',
    'Liberation War of Bangladesh',
    'Government and Citizenship',
    'Bangladesh Economy',
    'Bangladesh and the World',
  ],
  'Physics 1st Paper': [
    'Physical World and Measurement',
    'Vector',
    'Dynamics',
    'Work, Energy and Power',
    'Motion of Rigid Body',
    'Gravitation',
    'Oscillation',
    'Waves',
    'Ideal Gas and Kinetic Theory',
    'Thermodynamics',
  ],
  'Physics 2nd Paper': [
    'Electric Field and Capacitance',
    'Current Electricity',
    'Magnetic Field and Electromagnetism',
    'Electromagnetic Induction and AC Current',
    'Geometrical Optics',
    'Physical Optics',
    'Modern Physics and Electronics',
    'Nuclear Physics',
  ],
  'Chemistry 1st Paper': [
    'Qualitative Chemistry',
    'Moles and Chemical Calculation',
    "Atom's Structure and Periodic Properties",
    'Chemical Bonding',
    'Chemical Equilibrium',
    'Ionic Equilibrium',
    'Energetics of Chemical Reactions',
  ],
  'Chemistry 2nd Paper': [
    'Environmental Chemistry',
    'Organic Chemistry',
    'Quantitative Chemistry',
    'Chemical Kinetics',
    'Electrochemistry',
    'Carbonic Compounds in Daily Life',
  ],
  'Biology 1st Paper': [
    'Cell and Its Structure',
    'Cell Division',
    'Cell Chemistry',
    'Kingdom Monera, Protista and Fungi',
    'Kingdom Plantae',
    'Plant Physiology',
    'Plant Reproduction and Biotechnology',
  ],
  'Biology 2nd Paper': [
    'Animal Kingdom Classification',
    'Human Digestion and Nutrition',
    'Human Blood and Circulation',
    'Human Respiration and Excretion',
    'Human Nervous System and Hormones',
    'Human Reproduction',
    'Genetics and Evolution',
    'Behaviour and Ecology',
  ],
  'Higher Math 1st Paper': [
    'Matrices and Determinants',
    'Vector',
    'Straight Line',
    'Circle',
    'Trigonometric Functions',
    'Linear Programming',
    'Differentiation',
    'Integration',
  ],
  'Higher Math 2nd Paper': [
    'Real Number and Function',
    'Polynomial and Rational Functions',
    'Complex Numbers',
    'Coordinate Geometry: Conic Section',
    'Vector (3D)',
    'Statics',
    'Dynamics',
    'Probability Distribution',
  ],
  // Class 6-8 — each grade gets its own subject name (see class6Subjects/class7Subjects/
  // class8Subjects below) so chapter content actually differs by grade instead of all
  // three years sharing one identical chapter list.
  'Bangla (Class 6)': ['Prose (গদ্য)', 'Poetry (কবিতা)', 'Grammar Basics', 'Composition Writing'],
  'English (Class 6)': ['Grammar Basics', 'Reading Comprehension', 'Vocabulary Building', 'Simple Composition'],
  'General Mathematics (Class 6)': ['Whole Numbers', 'Fractions', 'Decimals', 'Basic Geometry', 'Measurement', 'Simple Algebra'],
  'General Science (Class 6)': [
    'Living and Non-Living Things',
    'Plant and Animal Life',
    'States of Matter',
    'Simple Machines',
    'Our Solar System',
    'Health and Hygiene',
  ],
  'General ICT (Class 6)': ['Introduction to Computers', 'Parts of a Computer', 'Basic Operating System Use', 'Introduction to the Internet'],
  'Bangladesh & Global Studies (Class 6)': [
    'Our Country Bangladesh',
    'Family and Society',
    "Bangladesh's Neighbors",
    'Natural Resources',
  ],

  'Bangla (Class 7)': ['Prose (গদ্য)', 'Poetry (কবিতা)', 'Advanced Grammar', 'Letter Writing'],
  'English (Class 7)': ['Tense and Sentence Structure', 'Reading Comprehension', 'Paragraph Writing', 'Vocabulary Expansion'],
  'General Mathematics (Class 7)': [
    'Integers',
    'Ratio and Proportion',
    'Percentage',
    'Algebraic Expressions',
    'Geometry: Angles and Triangles',
    'Simple Interest',
  ],
  'General Science (Class 7)': [
    'Cells and Tissues',
    'Nutrition and Digestion',
    'Force and Pressure',
    'Heat and Temperature',
    'Environment and Ecosystem',
    'Reproduction in Plants',
  ],
  'General ICT (Class 7)': ['Computer Hardware and Software', 'Word Processing Basics', 'Introduction to Spreadsheets', 'Internet and Communication'],
  'Bangladesh & Global Studies (Class 7)': [
    'History of Bengal',
    "Bangladesh's Government Structure",
    'South Asia',
    'Climate and Environment',
  ],

  'Bangla (Class 8)': ['Prose (গদ্য)', 'Poetry (কবিতা)', 'Drama Basics', 'Essay Writing'],
  'English (Class 8)': ['Advanced Grammar', 'Comprehension and Analysis', 'Formal Letter Writing', 'Essay Composition'],
  'General Mathematics (Class 8)': [
    'Rational Numbers',
    'Linear Equations',
    'Geometry: Circles and Polygons',
    'Mensuration',
    'Statistics Basics',
    'Set Theory Introduction',
  ],
  'General Science (Class 8)': [
    'Chemical Reactions',
    'Electricity and Magnetism',
    'Human Body Systems',
    'Genetics Basics',
    'Energy Resources',
    'Space and the Universe',
  ],
  'General ICT (Class 8)': ['Programming Basics (Block Coding)', 'Database Concepts', 'Web Browsing and Safety', 'Multimedia Tools'],
  'Bangladesh & Global Studies (Class 8)': [
    'Liberation War of Bangladesh',
    "Bangladesh's Economy",
    'International Organizations',
    'Global Issues and Bangladesh',
  ],

  'History of Bangladesh': ['Ancient Bengal', 'Sultanate and Mughal Period', 'British Colonial Period', 'Pakistan Period and Language Movement', 'Liberation War of 1971'],
  'Civics & Good Governance': ['Introduction to Civics', 'State and Government', 'Citizenship and Fundamental Rights', 'Democracy and Good Governance', 'Local Government in Bangladesh'],
  'Economics 1st Paper': ['Introduction to Economics', 'Demand and Supply', 'Production and Cost', 'Market Structure', 'National Income'],
  'Economics 2nd Paper': ['Bangladesh Economy: Overview', 'Agriculture Sector', 'Industry Sector', 'Population and Human Resources', 'Economic Development and Planning'],
  'Geography 1st Paper': ["Earth's Structure and Physical Geography", 'Atmosphere and Climate', 'Hydrosphere', 'Natural Resources', 'Map Reading and GIS'],
  'Geography 2nd Paper': ['Population Geography of Bangladesh', 'Agriculture of Bangladesh', 'Industry of Bangladesh', 'Transport and Communication', 'Environment and Disaster Management'],
  'Accounting 1st Paper': ['Introduction to Accounting', 'Accounting Equation and Double Entry', 'Journal, Ledger and Trial Balance', 'Bank Reconciliation Statement', 'Financial Statements'],
  'Accounting 2nd Paper': ['Partnership Accounting', 'Company Accounting: Share and Debenture', 'Cost Accounting Basics', 'Cash Flow Statement', 'Financial Statement Analysis'],
  'Finance & Banking': ['Introduction to Finance', 'Money and Banking', 'Central Bank and Monetary Policy', 'Commercial Bank Operations', 'Capital Market and Investment'],
  'Business Organization & Management': ['Introduction to Business', 'Forms of Business Organization', 'Business Environment', 'Management Principles', 'Marketing and Human Resource Management'],
};

const PLACEHOLDER_VIDEO_URL = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

// Deep content (materials/videos/questions) is only hand-written for a few chapters —
// enough to prove the full Library -> Chapter -> Question Bank flow end-to-end without
// fabricating dozens of low-quality questions across every chapter.
const RICH_CONTENT: Record<string, Record<string, { materials?: { title: string; type: 'PDF' | 'NOTE' | 'LINK'; fileUrl: string }[]; videos?: { title: string; videoUrl: string; durationMinutes: number }[]; questions?: { text: string; optionA: string; optionB: string; optionC: string; optionD: string; correctOption: 'A' | 'B' | 'C' | 'D'; explanation: string }[] }>> = {
  'Physics 1st Paper': {
    Vector: {
      materials: [
        { title: 'Vector — Chapter Notes', type: 'NOTE', fileUrl: 'https://nctb.gov.bd' },
        { title: 'Vector — Practice Sheet (PDF)', type: 'PDF', fileUrl: 'https://nctb.gov.bd' },
      ],
      videos: [{ title: 'Vector Basics — Full Chapter', videoUrl: PLACEHOLDER_VIDEO_URL, durationMinutes: 24 }],
      questions: [
        {
          text: 'Which of the following is a vector quantity?',
          optionA: 'Force',
          optionB: 'Mass',
          optionC: 'Time',
          optionD: 'Temperature',
          correctOption: 'A',
          explanation: 'Force has both magnitude and direction, so it is a vector quantity. Mass, time, and temperature are scalars.',
        },
        {
          text: 'The resultant of two equal vectors acting at 120° to each other has magnitude equal to:',
          optionA: 'Twice each vector',
          optionB: 'Each vector',
          optionC: 'Half of each vector',
          optionD: 'Zero',
          correctOption: 'B',
          explanation: 'For two equal vectors at 120°, R = √(A² + A² + 2A²cos120°) = A, so the resultant equals each vector in magnitude.',
        },
      ],
    },
    Dynamics: {
      materials: [{ title: 'Dynamics — Chapter Notes', type: 'NOTE', fileUrl: 'https://nctb.gov.bd' }],
      videos: [{ title: 'Newton’s Laws Explained', videoUrl: PLACEHOLDER_VIDEO_URL, durationMinutes: 18 }],
      questions: [
        {
          text: "Newton's second law relates force to:",
          optionA: 'Mass and velocity',
          optionB: 'Mass and acceleration',
          optionC: 'Mass and displacement',
          optionD: 'Mass and time',
          correctOption: 'B',
          explanation: 'F = ma — force equals mass times acceleration.',
        },
      ],
    },
  },
  Mathematics: {
    'Real Numbers': {
      materials: [{ title: 'Real Numbers — Chapter Notes', type: 'NOTE', fileUrl: 'https://nctb.gov.bd' }],
      videos: [{ title: 'Introduction to Real Numbers', videoUrl: PLACEHOLDER_VIDEO_URL, durationMinutes: 15 }],
      questions: [
        {
          text: 'Which of the following is an irrational number?',
          optionA: '√4',
          optionB: '0.5',
          optionC: '√2',
          optionD: '3/7',
          correctOption: 'C',
          explanation: '√2 cannot be expressed as a ratio of two integers, so it is irrational.',
        },
      ],
    },
    'Algebraic Expressions': {
      materials: [{ title: 'Algebraic Expressions — Practice Sheet (PDF)', type: 'PDF', fileUrl: 'https://nctb.gov.bd' }],
      questions: [
        {
          text: 'Simplify: (a + b)² − (a − b)²',
          optionA: '2ab',
          optionB: '4ab',
          optionC: '2a² + 2b²',
          optionD: 'a² + b²',
          correctOption: 'B',
          explanation: '(a+b)² − (a−b)² = 4ab, a standard algebraic identity.',
        },
      ],
    },
  },
};

// SSC now splits by group (Science/Arts/Commerce) like HSC, per the handwritten spec.
// Common/compulsory subjects appear under all three groups; each group also gets its own
// extra subjects. HSC gains the compulsory Bangla/English/ICT it was previously missing.
const sscCommonSubjects = ['Bangla 1st Paper', 'Bangla 2nd Paper', 'English 1st Paper', 'English 2nd Paper', 'Mathematics', 'ICT', 'Bangladesh & Global Studies'];
const sscScienceExtra = ['Physics 1st Paper', 'Physics 2nd Paper', 'Chemistry 1st Paper', 'Chemistry 2nd Paper', 'Biology 1st Paper', 'Biology 2nd Paper'];
const sscArtsExtra = ['History of Bangladesh', 'Civics & Good Governance', 'Economics 1st Paper', 'Economics 2nd Paper', 'Geography 1st Paper', 'Geography 2nd Paper'];
const sscCommerceExtra = ['Accounting 1st Paper', 'Accounting 2nd Paper', 'Finance & Banking', 'Business Organization & Management'];
const hscCommonSubjects = ['Bangla 1st Paper', 'Bangla 2nd Paper', 'English 1st Paper', 'English 2nd Paper', 'ICT'];

// Class 6-8 doesn't split by group (explicitly not wanted per the spec), but each grade
// does get its own subject rows with grade-specific names (e.g. "Bangla (Class 6)" vs
// "Bangla (Class 7)") so their chapter content actually differs by year instead of all
// three grades sharing one identical chapter list — see CHAPTERS_BY_SUBJECT above.
const class6Subjects = [
  'Bangla (Class 6)',
  'English (Class 6)',
  'General Mathematics (Class 6)',
  'General Science (Class 6)',
  'General ICT (Class 6)',
  'Bangladesh & Global Studies (Class 6)',
];
const class7Subjects = [
  'Bangla (Class 7)',
  'English (Class 7)',
  'General Mathematics (Class 7)',
  'General Science (Class 7)',
  'General ICT (Class 7)',
  'Bangladesh & Global Studies (Class 7)',
];
const class8Subjects = [
  'Bangla (Class 8)',
  'English (Class 8)',
  'General Mathematics (Class 8)',
  'General Science (Class 8)',
  'General ICT (Class 8)',
  'Bangladesh & Global Studies (Class 8)',
];

// Admission subjects reuse HSC-level paper names where the content overlaps (Bangladeshi
// admission tests are set at HSC syllabus level), so they pick up the same seeded chapters.
const admissionMedicalSubjects = ['Physics 1st Paper', 'Physics 2nd Paper', 'Chemistry 1st Paper', 'Chemistry 2nd Paper', 'Biology 1st Paper', 'Biology 2nd Paper', 'English 1st Paper'];
const admissionEngineeringSubjects = ['Physics 1st Paper', 'Physics 2nd Paper', 'Chemistry 1st Paper', 'Chemistry 2nd Paper', 'Higher Math 1st Paper', 'Higher Math 2nd Paper'];
const admissionNursingBscSubjects = ['Biology 1st Paper', 'Biology 2nd Paper', 'Chemistry 1st Paper', 'General Science', 'English 1st Paper'];
const admissionNursingDiplomaSubjects = ['Biology 1st Paper', 'Chemistry 1st Paper', 'General Science'];

async function main() {
  // Subjects reference categories, so clear/rebuild subjects before categories, and
  // categories before recreating them (Subject.categoryId cascades on Category delete).
  await prisma.subject.deleteMany();
  await prisma.category.deleteMany();

  // Category tree — Class 6-8 / SSC / HSC / Admission, matching the handwritten spec's
  // drill-down exactly: Class 6-8 -> individual classes (no group split), SSC/HSC ->
  // Science/Arts/Commerce, Admission -> Medical/Engineering/University(->Science/Arts/
  // Commerce)/Nursing(->BSc Nursing/Diploma+Midwifery). `code` gives every leaf a stable
  // slug that seed data / banners / the mobile app can reference across environments.
  const class6to8 = await prisma.category.create({ data: { name: 'Class 6-8', kind: 'CLASS_6_TO_8', code: 'class-6-8', order: 0 } });
  const class6 = await prisma.category.create({ data: { name: 'Class 6', kind: 'CLASS_6_TO_8', code: 'class-6', parentId: class6to8.id, order: 0 } });
  const class7 = await prisma.category.create({ data: { name: 'Class 7', kind: 'CLASS_6_TO_8', code: 'class-7', parentId: class6to8.id, order: 1 } });
  const class8 = await prisma.category.create({ data: { name: 'Class 8', kind: 'CLASS_6_TO_8', code: 'class-8', parentId: class6to8.id, order: 2 } });

  const ssc = await prisma.category.create({ data: { name: 'SSC', kind: 'SSC', code: 'ssc', order: 1 } });
  const sscScience = await prisma.category.create({ data: { name: 'Science', kind: 'SSC', code: 'ssc-science', parentId: ssc.id, order: 0 } });
  const sscArts = await prisma.category.create({ data: { name: 'Arts', kind: 'SSC', code: 'ssc-arts', parentId: ssc.id, order: 1 } });
  const sscCommerce = await prisma.category.create({ data: { name: 'Commerce', kind: 'SSC', code: 'ssc-commerce', parentId: ssc.id, order: 2 } });

  const hsc = await prisma.category.create({ data: { name: 'HSC', kind: 'HSC', code: 'hsc', order: 2 } });
  const hscScience = await prisma.category.create({ data: { name: 'Science', kind: 'HSC', code: 'hsc-science', parentId: hsc.id, order: 0 } });
  const hscArts = await prisma.category.create({ data: { name: 'Arts', kind: 'HSC', code: 'hsc-arts', parentId: hsc.id, order: 1 } });
  const hscCommerce = await prisma.category.create({ data: { name: 'Commerce', kind: 'HSC', code: 'hsc-commerce', parentId: hsc.id, order: 2 } });

  const admission = await prisma.category.create({ data: { name: 'Admission', kind: 'ADMISSION', code: 'admission', order: 3 } });
  const admissionMedical = await prisma.category.create({ data: { name: 'Medical', kind: 'ADMISSION', code: 'admission-medical', parentId: admission.id, order: 0 } });
  const admissionEngineering = await prisma.category.create({ data: { name: 'Engineering', kind: 'ADMISSION', code: 'admission-engineering', parentId: admission.id, order: 1 } });
  const admissionUniversity = await prisma.category.create({ data: { name: 'University', kind: 'ADMISSION', code: 'admission-university', parentId: admission.id, order: 2 } });
  const admissionUniversityScience = await prisma.category.create({ data: { name: 'Science', kind: 'ADMISSION', code: 'admission-university-science', parentId: admissionUniversity.id, order: 0 } });
  const admissionUniversityArts = await prisma.category.create({ data: { name: 'Arts', kind: 'ADMISSION', code: 'admission-university-arts', parentId: admissionUniversity.id, order: 1 } });
  const admissionUniversityCommerce = await prisma.category.create({ data: { name: 'Commerce', kind: 'ADMISSION', code: 'admission-university-commerce', parentId: admissionUniversity.id, order: 2 } });
  const admissionNursing = await prisma.category.create({ data: { name: 'Nursing', kind: 'ADMISSION', code: 'admission-nursing', parentId: admission.id, order: 3 } });
  const admissionNursingBsc = await prisma.category.create({ data: { name: 'BSc Nursing', kind: 'ADMISSION', code: 'admission-nursing-bsc', parentId: admissionNursing.id, order: 0 } });
  const admissionNursingDiploma = await prisma.category.create({ data: { name: 'Diploma + Midwifery', kind: 'ADMISSION', code: 'admission-nursing-diploma', parentId: admissionNursing.id, order: 1 } });

  // Subjects — every row gets both the new categoryId (drives browse/drill-down) and a
  // legacy classTier/group (kept only until those columns are dropped in a later
  // migration; ADMISSION has no ClassTier equivalent so those rows default to HSC, the
  // closest legacy tier, since admission tests are set at HSC syllabus level).
  const subjectRows: { name: string; classTier: 'CLASS_6_TO_8' | 'SSC' | 'HSC'; group?: 'SCIENCE' | 'ARTS' | 'COMMERCE'; categoryId: string; order: number }[] = [
    ...class6Subjects.map((name, i) => ({ name, classTier: 'CLASS_6_TO_8' as const, categoryId: class6.id, order: i })),
    ...class7Subjects.map((name, i) => ({ name, classTier: 'CLASS_6_TO_8' as const, categoryId: class7.id, order: i })),
    ...class8Subjects.map((name, i) => ({ name, classTier: 'CLASS_6_TO_8' as const, categoryId: class8.id, order: i })),

    ...[...sscCommonSubjects, ...sscScienceExtra].map((name, i) => ({ name, classTier: 'SSC' as const, group: 'SCIENCE' as const, categoryId: sscScience.id, order: i })),
    ...[...sscCommonSubjects, ...sscArtsExtra].map((name, i) => ({ name, classTier: 'SSC' as const, group: 'ARTS' as const, categoryId: sscArts.id, order: i })),
    ...[...sscCommonSubjects, ...sscCommerceExtra].map((name, i) => ({ name, classTier: 'SSC' as const, group: 'COMMERCE' as const, categoryId: sscCommerce.id, order: i })),

    ...[...hscCommonSubjects, ...hscScienceSubjects].map((name, i) => ({ name, classTier: 'HSC' as const, group: 'SCIENCE' as const, categoryId: hscScience.id, order: i })),
    ...[...hscCommonSubjects, ...hscArtsSubjects].map((name, i) => ({ name, classTier: 'HSC' as const, group: 'ARTS' as const, categoryId: hscArts.id, order: i })),
    ...[...hscCommonSubjects, ...hscCommerceSubjects].map((name, i) => ({ name, classTier: 'HSC' as const, group: 'COMMERCE' as const, categoryId: hscCommerce.id, order: i })),

    ...admissionMedicalSubjects.map((name, i) => ({ name, classTier: 'HSC' as const, categoryId: admissionMedical.id, order: i })),
    ...admissionEngineeringSubjects.map((name, i) => ({ name, classTier: 'HSC' as const, categoryId: admissionEngineering.id, order: i })),
    ...hscScienceSubjects.map((name, i) => ({ name, classTier: 'HSC' as const, group: 'SCIENCE' as const, categoryId: admissionUniversityScience.id, order: i })),
    ...hscArtsSubjects.map((name, i) => ({ name, classTier: 'HSC' as const, group: 'ARTS' as const, categoryId: admissionUniversityArts.id, order: i })),
    ...hscCommerceSubjects.map((name, i) => ({ name, classTier: 'HSC' as const, group: 'COMMERCE' as const, categoryId: admissionUniversityCommerce.id, order: i })),
    ...admissionNursingBscSubjects.map((name, i) => ({ name, classTier: 'HSC' as const, categoryId: admissionNursingBsc.id, order: i })),
    ...admissionNursingDiplomaSubjects.map((name, i) => ({ name, classTier: 'HSC' as const, categoryId: admissionNursingDiploma.id, order: i })),
  ];

  await prisma.subject.createMany({ data: subjectRows });

  // Banners — branded gradient cards (design, not photography) until real campaign
  // assets exist. The mobile app renders these from title/subtitle, not imageUrl.
  await prisma.banner.deleteMany();
  await prisma.banner.createMany({
    data: [
      { title: 'Welcome to PrepStation', subtitle: 'Your SSC & HSC prep, all in one place', order: 0, linkType: 'NONE' },
      { title: 'Practice smarter, not harder', subtitle: 'Chapter-wise question bank, ready when you are', order: 1, linkType: 'NONE' },
      { title: 'Live MCQ is here', subtitle: 'Compete with students across the country in real time', order: 2, linkType: 'NONE' },
    ],
  });

  // Free Resources — a few real, well-known open resources to seed the "খাতা" list.
  await prisma.freeResource.deleteMany();
  await prisma.freeResource.createMany({
    data: [
      { title: 'NCTB Textbooks (Official)', url: 'https://nctb.gov.bd', order: 0 },
      { title: 'Khan Academy Bangla', url: 'https://bn.khanacademy.org', order: 1 },
    ],
  });

  // Phase 2 — chapters for every subject (curriculum-accurate names), with hand-written
  // materials/videos/questions layered on top for a handful of chapters (see RICH_CONTENT).
  await prisma.chapter.deleteMany();

  const allSubjects = await prisma.subject.findMany();

  for (const subject of allSubjects) {
    const chapterNames = CHAPTERS_BY_SUBJECT[subject.name];
    if (!chapterNames) continue;

    for (let i = 0; i < chapterNames.length; i++) {
      const chapterName = chapterNames[i];
      const chapter = await prisma.chapter.create({ data: { subjectId: subject.id, name: chapterName, order: i } });

      const rich = RICH_CONTENT[subject.name]?.[chapterName];
      if (!rich) continue;

      if (rich.materials?.length) {
        await prisma.studyMaterial.createMany({
          data: rich.materials.map((m, idx) => ({ ...m, chapterId: chapter.id, order: idx })),
        });
      }
      if (rich.videos?.length) {
        await prisma.videoClass.createMany({
          data: rich.videos.map((v, idx) => ({ ...v, chapterId: chapter.id, order: idx })),
        });
      }
      if (rich.questions?.length) {
        await prisma.question.createMany({
          data: rich.questions.map((q, idx) => ({ ...q, chapterId: chapter.id, order: idx })),
        });
      }
    }
  }

  // Phase 3 — exams built from the question bank: an MCQ Practice exam per chapter that
  // has questions, plus a Model Test per subject aggregating all of that subject's questions.
  await prisma.examAttemptAnswer.deleteMany();
  await prisma.examAttempt.deleteMany();
  await prisma.examQuestion.deleteMany();
  await prisma.exam.deleteMany();

  const subjectsWithContent = await prisma.subject.findMany({
    where: { name: { in: Object.keys(RICH_CONTENT) } },
    include: { chapters: { include: { questions: true } } },
  });

  for (const subject of subjectsWithContent) {
    const subjectQuestions: { id: string; order: number }[] = [];

    for (const chapter of subject.chapters) {
      if (chapter.questions.length === 0) continue;

      const practiceExam = await prisma.exam.create({
        data: {
          title: `${chapter.name} — Quick Practice`,
          type: 'MCQ_PRACTICE',
          subjectId: subject.id,
          chapterId: chapter.id,
          durationMinutes: Math.max(3, chapter.questions.length * 2),
          isPremium: false,
        },
      });
      await prisma.examQuestion.createMany({
        data: chapter.questions.map((q, idx) => ({ examId: practiceExam.id, questionId: q.id, order: idx, marks: 1 })),
      });

      subjectQuestions.push(...chapter.questions.map((q) => ({ id: q.id, order: subjectQuestions.length })));
    }

    if (subjectQuestions.length > 0) {
      const modelTest = await prisma.exam.create({
        data: {
          title: `${subject.name} — Model Test`,
          type: 'MODEL_TEST',
          subjectId: subject.id,
          durationMinutes: Math.max(10, subjectQuestions.length * 2),
          isPremium: false,
        },
      });
      await prisma.examQuestion.createMany({
        data: subjectQuestions.map((q, idx) => ({ examId: modelTest.id, questionId: q.id, order: idx, marks: 1 })),
      });
    }
  }

  // Phase 4 — an admin account (to host Live MCQ, until the dedicated Admin Panel exists)
  // and one scheduled live session so there's something to join immediately after seeding.
  await prisma.liveAnswer.deleteMany();
  await prisma.liveParticipant.deleteMany();
  await prisma.liveSession.deleteMany();

  const adminPasswordHash = await bcrypt.hash('admin12345', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@prepstation.app' },
    create: { email: 'admin@prepstation.app', passwordHash: adminPasswordHash, name: 'PrepStation Admin', role: 'ADMIN' },
    update: { passwordHash: adminPasswordHash, role: 'ADMIN' },
  });
  await prisma.studentProfile.upsert({
    where: { userId: admin.id },
    create: { userId: admin.id, classTier: 'HSC', group: 'SCIENCE', classYear: new Date().getFullYear() },
    update: {},
  });

  const vectorPracticeExam = await prisma.exam.findFirst({ where: { title: 'Vector — Quick Practice' } });
  if (vectorPracticeExam) {
    await prisma.liveSession.create({
      data: {
        examId: vectorPracticeExam.id,
        title: 'Vector — Live Quiz',
        status: 'SCHEDULED',
        questionDurationSeconds: 20,
        hostUserId: admin.id,
      },
    });
  }

  // Phase 5 — mentor brands + team, and the content they back (routines, board info,
  // advice, notices). Matches the handwritten spec's "Our Team" / "Join with us" /
  // "Quick Resources" sections with a small amount of real-shaped demo content.
  await prisma.routineAdvice.deleteMany();
  await prisma.routine.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.mentorBrand.deleteMany();

  const himelBrand = await prisma.mentorBrand.create({
    data: {
      name: 'Himel',
      subjectTag: 'Biology',
      fbPageUrl: 'https://facebook.com/himel.biology',
      fbGroupUrl: 'https://facebook.com/groups/himel.biology',
      youtubeUrl: 'https://youtube.com/@himel.biology',
      telegramUrl: 'https://t.me/himel_biology',
      whatsappUrl: 'https://wa.me/8801000000000',
      order: 0,
    },
  });
  const physicsBrand = await prisma.mentorBrand.create({
    data: {
      name: 'Physics Hunter',
      subjectTag: 'Physics',
      fbPageUrl: 'https://facebook.com/physics.hunter',
      fbGroupUrl: 'https://facebook.com/groups/physics.hunter',
      youtubeUrl: 'https://youtube.com/@physics.hunter',
      telegramUrl: 'https://t.me/physics_hunter',
      whatsappUrl: 'https://wa.me/8801000000001',
      order: 1,
    },
  });

  await prisma.teamMember.createMany({
    data: [
      { name: 'Himel', roleTag: 'Biology Mentor', order: 0 },
      { name: 'Physics Hunter', roleTag: 'Physics Mentor', order: 1 },
      { name: 'Founder', roleTag: 'Founder / CTO', order: 2 },
    ],
  });

  await prisma.routine.createMany({
    data: [
      { type: 'EXAM', categoryId: ssc.id, title: 'SSC 2026 Routine — Dhaka Board', boardName: 'Dhaka Board', order: 0 },
      { type: 'EXAM', categoryId: hsc.id, title: 'HSC 2026 Routine — Dhaka Board', boardName: 'Dhaka Board', order: 1 },
      { type: 'CLASS', categoryId: sscScience.id, title: 'SSC Science — Weekly Class Routine', order: 0 },
      { type: 'CLASS', categoryId: hscScience.id, title: 'HSC Science — Weekly Class Routine', order: 1 },
    ],
  });

  await prisma.routineAdvice.createMany({
    data: [
      { title: 'How to start Biology 1st Paper from zero', mentorBrandId: himelBrand.id, order: 0 },
      { title: 'Physics 1st Paper — chapter-wise priority for SSC', mentorBrandId: physicsBrand.id, order: 1 },
    ],
  });

  await prisma.notice.createMany({
    data: [
      { title: 'SSC 2026 form fill-up starts next week', category: 'SSC', order: 0 },
      { title: 'HSC 2026 admit card notice', category: 'HSC', order: 1 },
      { title: 'New Model Tests added for Biology 1st Paper', category: 'GENERAL', order: 2 },
    ],
  });

  // Phase 6 — a couple of premium courses, each a thin bundle over already-seeded
  // subjects (reuses their chapters/materials/questions/exams for free).
  await prisma.courseSubject.deleteMany();
  await prisma.course.deleteMany();

  const hscSciencePhysics1 = await prisma.subject.findFirst({ where: { name: 'Physics 1st Paper', categoryId: hscScience.id } });
  const hscSciencePhysics2 = await prisma.subject.findFirst({ where: { name: 'Physics 2nd Paper', categoryId: hscScience.id } });
  const hscScienceMath1 = await prisma.subject.findFirst({ where: { name: 'Higher Math 1st Paper', categoryId: hscScience.id } });

  const physicsCourse = await prisma.course.create({
    data: {
      title: 'HSC Physics Complete Package',
      description: 'Full Physics 1st & 2nd Paper coverage with chapter notes, video classes, and model tests.',
      isPremium: true,
      isFeatured: true,
      price: 1500,
      order: 0,
    },
  });
  await prisma.courseSubject.createMany({
    data: [hscSciencePhysics1, hscSciencePhysics2].filter((s): s is NonNullable<typeof s> => Boolean(s)).map((s, i) => ({ courseId: physicsCourse.id, subjectId: s.id, order: i })),
  });

  const admissionCourse = await prisma.course.create({
    data: {
      title: 'Engineering Admission Crash Course',
      description: 'Physics and Higher Math, condensed for admission test prep.',
      isPremium: true,
      isFeatured: true,
      price: 2000,
      order: 1,
    },
  });
  await prisma.courseSubject.createMany({
    data: [hscSciencePhysics1, hscScienceMath1].filter((s): s is NonNullable<typeof s> => Boolean(s)).map((s, i) => ({ courseId: admissionCourse.id, subjectId: s.id, order: i })),
  });

  console.log('Seed complete. Admin login: admin@prepstation.app / admin12345');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
