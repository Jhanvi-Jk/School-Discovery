export type Curriculum = "cbse" | "icse" | "ib" | "igcse" | "state_board" | "cambridge";
export type SchoolType = "private" | "government" | "aided" | "international";
export type SchoolGender = "coed" | "boys" | "girls";
export type AdmissionStatus = "upcoming" | "open" | "closed" | "waitlist";
export type UserRole = "parent" | "student" | "school_admin" | "platform_admin";

export interface SchoolSummary {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  type: SchoolType;
  gender: SchoolGender;
  verified: boolean;
  area: string | null;
  city: string;
  cover_image_url: string | null;
  logo_url: string | null;
  total_fees_min: number | null;
  total_fees_max: number | null;
  has_transport: boolean | null;
  student_teacher_ratio: number | null;
  school_hours_start: string | null;
  school_hours_end: string | null;
  student_count: number | null;
  avg_rating: number | null;
  review_count: number | null;
  admissions_open: boolean | null;
  /** Academic year of the currently-open admission window, e.g. "2026-27" */
  admission_year?: string | null;
  /** Human-readable admission status ("Opens 1 Jan 2027", "Closed for 2025–26"); set by the compare page */
  admission_label?: string;
  mid_year_available: boolean | null;
  /** "Nursery–Class 12", "Pre-school only", "Class 11–12 only"; null when unknown */
  grade_range?: string | null;
  curricula?: Curriculum[];
  sports?: string[];
  extracurriculars?: string[];
  languages?: string[];
  grades_from?: string;
  grades_to?: string;
  latitude?: number | null;
  longitude?: number | null;
  /** Straight-line km from the visitor's saved home location (set when lat/lng are sent) */
  distance_km?: number | null;
  /** Columns the listing view also exposes — used for the completeness score */
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  established_year?: number | null;
  annual_tuition_fees_min?: number | null;
  /** Pre-computed by the catalogue (the card falls back to computing it from the fields above) */
  completeness?: { score: number; missing: string[]; showVerified: boolean };
}

export interface SchoolFilters {
  query: string;
  areas: string[];
  curricula: Curriculum[];
  grades: string[];
  gender: SchoolGender[];
  types: SchoolType[];
  fees_min: number;
  fees_max: number;
  has_transport: boolean | null;
  sports: string[];
  extracurriculars: string[];
  languages: string[];
  admissions_open: boolean | null;
  mid_year: boolean | null;
  str_max: number | null;
  subjects: string[];   // IB / IGCSE / ICSE subjects
  streams: string[];    // CBSE / State Board streams (PCM, Commerce, etc.)
}

export const DEFAULT_FILTERS: SchoolFilters = {
  query: "",
  areas: [],
  curricula: [],
  grades: [],
  gender: [],
  types: [],
  fees_min: 0,
  fees_max: 5000000,
  has_transport: null,
  sports: [],
  extracurriculars: [],
  languages: [],
  admissions_open: null,
  mid_year: null,
  str_max: null,
  subjects: [],
  streams: [],
};

// ── Subject / Stream data ─────────────────────────────────────

export const IB_MYP_SUBJECTS = [
  // Language & Literature (Group 1)
  "English Language & Literature", "Hindi Language & Literature",
  "Kannada Language & Literature", "Tamil Language & Literature",
  "Telugu Language & Literature", "French Language & Literature",
  // Language Acquisition (Group 2)
  "French (Language Acquisition)", "Spanish (Language Acquisition)",
  "Hindi (Language Acquisition)", "Mandarin (Language Acquisition)",
  "German (Language Acquisition)", "Kannada (Language Acquisition)",
  "Japanese (Language Acquisition)",
  // Individuals & Societies (Group 3) — all explicitly listed
  "History", "Geography", "Economics", "Sociology",
  "Psychology", "Global Politics", "Philosophy", "Anthropology",
  "Environmental Systems & Societies",
  // Sciences (Group 4)
  "Biology", "Chemistry", "Physics",
  "Integrated Sciences", "Environmental Science",
  "Computer Science",
  // Mathematics (Group 5)
  "Mathematics (Standard)", "Mathematics (Extended)",
  // Arts (Group 6)
  "Visual Arts", "Music", "Drama", "Dance", "Film",
  // Physical & Health Education (Group 7)
  "Physical & Health Education",
  // Design (Group 8)
  "Digital Design", "Product Design",
];

export const IB_DP_SUBJECTS = [
  // Group 1 — Studies in Language & Literature
  "English A: Language & Literature", "English A: Literature",
  "Hindi A: Language & Literature", "Hindi A: Literature",
  "Tamil A", "Kannada A", "Telugu A",
  // Group 2 — Language Acquisition
  "French B", "Spanish B", "Hindi B",
  "Mandarin B", "German B", "Japanese B",
  "French ab initio", "Spanish ab initio",
  // Group 3 — Individuals & Societies
  "History", "Geography", "Economics",
  "Business Management", "Psychology",
  "Global Politics", "Philosophy",
  "Environmental Systems & Societies",
  "Social & Cultural Anthropology", "World Religions",
  // Group 4 — Sciences
  "Biology", "Chemistry", "Physics",
  "Computer Science", "Environmental Systems & Societies",
  "Sports, Exercise & Health Science", "Design Technology",
  // Group 5 — Mathematics
  "Mathematics: Analysis & Approaches (AA) HL",
  "Mathematics: Analysis & Approaches (AA) SL",
  "Mathematics: Applications & Interpretation (AI) HL",
  "Mathematics: Applications & Interpretation (AI) SL",
  // Group 6 — The Arts
  "Visual Arts", "Music", "Theatre", "Film", "Dance",
];

// IGCSE = Grade 9-10 Cambridge
export const IGCSE_SUBJECTS = [
  // English & Languages
  "English Language ✦ (0500) — Compulsory",
  "English Literature (0475)",
  "French (0520)", "Spanish (0530)", "German (0525)",
  "Arabic (0508)", "Hindi (0549)", "Urdu (0539)",
  "Chinese — First Language (0509)",
  // Mathematics
  "Mathematics ✦ (0580) — Compulsory",
  "Additional Mathematics (0606)",
  "International Mathematics (0607)",
  // Sciences
  "Biology (0610)", "Chemistry (0620)", "Physics (0625)",
  "Combined Science (0653)", "Co-ordinated Sciences (0654)",
  "Environmental Management (0680)", "Marine Science (0697)",
  // Computing & IT
  "Computer Science (0478)",
  "Information & Communication Technology (0417)",
  // Humanities & Social Sciences
  "History (0470)", "Geography (0460)", "Economics (0455)",
  "Sociology (0495)", "Psychology (0490)",
  "Global Perspectives (0457)",
  // Commerce & Business
  "Business Studies (0450)", "Accounting (0452)", "Commerce (0547)",
  "Travel & Tourism (0471)", "Enterprise (0454)",
  // Creative, Arts & Vocational
  "Art & Design (0400)", "Design & Technology (0445)",
  "Music (0410)", "Drama (0411)",
  "Physical Education (0413)",
  "Media Studies (0426)", "Food & Nutrition (0648)",
  "Fashion & Textiles (0415)", "Child Development (0637)",
];

// Cambridge A Level = Grade 11-12
export const CAMBRIDGE_ALEVEL_SUBJECTS = [
  // English & Languages
  "English Language (9093)",
  "English Literature (9695)",
  "French (9716)", "Spanish (9719)", "German (9717)",
  "Hindi (9687)", "Arabic (9680)",
  // Mathematics
  "Mathematics (9709)", "Further Mathematics (9231)",
  // Sciences
  "Biology (9700)", "Chemistry (9701)", "Physics (9702)",
  "Environmental Management (8291)", "Marine Science (9693)",
  // Computing & IT
  "Computer Science (9618)",
  "Information Technology (9626)",
  // Humanities & Social Sciences
  "History (9489)", "Geography (9696)",
  "Economics (9708)", "Sociology (9699)",
  "Psychology (9698)", "Global Perspectives (9239)",
  "Thinking Skills (9694)", "Law (9084)",
  // Commerce & Business
  "Business (9609)", "Accounting (9706)",
  "Travel & Tourism (9395)",
  // Creative, Arts & PE
  "Art & Design (9479)", "Music (9483)",
  "Drama (9482)", "Physical Education (9396)",
  "Media Studies (9607)",
];

export const ICSE_ELECTIVES_9_10 = [
  "Computer Applications",
  "Economic Applications",
  "Commercial Applications",
  "Environmental Science",
  "Agricultural Science",
  "Biotechnology",
  "Art",
  "Home Science",
  "Mass Media & Communication",
  "Physical Education",
  "Technical Drawing",
  "Fashion Designing",
  "Yoga",
  "Cookery",
  "Performing Arts",
  "Carnatic Music", "Hindustani Music",
  "Western Music",
];

export const ISC_ELECTIVES_11_12 = [
  // Sciences
  "Physics", "Chemistry", "Biology",
  "Mathematics", "Computer Science", "Biotechnology",
  "Environmental Science", "Geography",
  // Commerce & Economics
  "Economics", "Commerce", "Accounts",
  "Business Studies",
  // Humanities
  "History", "Political Science",
  "Sociology", "Psychology",
  "Legal Studies",
  // Languages & Literature
  "English Literature", "Hindi Literature",
  "French", "Spanish",
  // Creative & Vocational
  "Art", "Home Science",
  "Physical Education",
  "Fashion Designing", "Mass Media",
  "Carnatic Music", "Hindustani Music",
];

export const CBSE_STREAMS = [
  "PCM — Physics, Chemistry, Maths",
  "PCMB — Physics, Chemistry, Maths, Biology",
  "PCMC — Physics, Chemistry, Maths, Computer Sc.",
  "PCME — Physics, Chemistry, Maths, Electronics",
  "PCB — Physics, Chemistry, Biology",
  "Commerce with Maths",
  "Commerce (without Maths)",
  "Humanities / Arts",
  "Humanities with Maths",
  "Vocational",
];

export const STATE_BOARD_STREAMS = [
  "PCMB — Physics, Chemistry, Maths, Biology",
  "PCM — Physics, Chemistry, Maths",
  "PCB — Physics, Chemistry, Biology",
  "PCMC — Physics, Chemistry, Maths, Computer Sc.",
  "PCME — Physics, Chemistry, Maths, Electronics",
  "Commerce",
  "Humanities / Arts",
  "Vocational",
];

export type SortOption = "relevance" | "fees_asc" | "fees_desc" | "rating" | "newest" | "distance";

export const CURRICULUM_LABELS: Record<Curriculum, string> = {
  cbse: "CBSE",
  icse: "ICSE",
  ib: "IB",
  igcse: "IGCSE",
  state_board: "State Board",
  cambridge: "Cambridge",
};

export const SCHOOL_TYPE_LABELS: Record<SchoolType, string> = {
  private: "Private",
  government: "Government",
  aided: "Aided",
  international: "International",
};

export const GENDER_LABELS: Record<SchoolGender, string> = {
  coed: "Co-ed",
  boys: "Boys",
  girls: "Girls",
};

export const BENGALURU_AREAS = [
  "Ashok Nagar", "Banashankari", "Bannerghatta Road", "Basavanagudi",
  "Bellandur", "Benson Town", "BTM Layout", "Chamrajpet",
  "Devanahalli", "Domlur", "Electronic City", "Frazer Town",
  "Hebbal", "HSR Layout", "Indiranagar", "Jayanagar",
  "JP Nagar", "Kanakapura Road", "Kengeri", "Koramangala",
  "Malleshwaram", "Marathahalli", "Nagarbhavi", "Outer Ring Road",
  "Rajajinagar", "RT Nagar", "Sadashivanagar", "Sarjapur",
  "Whitefield", "Yelahanka",
];

export const DELHI_AREAS = [
  "Alaknanda", "Anand Niketan", "Anand Vihar", "Barakhamba Road",
  "Chattarpur", "Chanakyapuri", "Dakshinpuri", "Delhi Cantt",
  "Dhaula Kuan", "Dilshad Garden", "Dwarka Sec-6", "Dwarka Sec-9",
  "Dwarka Sec-10", "Dwarka Sec-11", "Dwarka Sec-13", "Dwarka Sec-18",
  "Dwarka Sec-23", "G.T. Karnal Road", "Geeta Colony", "Gole Market",
  "Janakpuri", "Kailash Colony", "Karkardooma", "Krishna Nagar",
  "Lodi Estate", "Meera Bagh", "Model Town", "Panchsheel Park",
  "Paschim Vihar", "Patparganj", "Pitampura", "Preet Vihar",
  "Pushp Vihar", "R.K. Puram", "Rajinder Nagar", "Rajouri Garden",
  "Rohini Sec-14", "Saket", "Sangam Vihar", "Sri Aurobindo Marg",
  "Vasant Kunj", "Vasant Vihar", "Vikas Puri", "Vivek Vihar",
  "Vasundhara Enclave",
];

export const CHENNAI_AREAS = [
  "Adyar", "Alwarpet", "Ambattur", "Anna Nagar",
  "Chembarambakkam", "Chetpet", "Church Park", "CIT Nagar",
  "Egattur", "Egmore", "Gerugambakkam", "Gopalapuram",
  "Indira Nagar", "Injambakkam", "Kilpauk", "Kolapakkam",
  "Maduravoyal", "Mapedu", "Mogappair", "Mylapore",
  "Nanganallur", "Navalur", "Neelankarai", "Nesapakkam",
  "Nungambakkam", "Padappai", "Padur", "Perambur",
  "Perumbakkam", "Perungudi", "Ponmar", "Poonamallee",
  "R.A. Puram", "Royapettah", "Sholinganallur", "Surapet",
  "Triplicane", "Velachery",
];

export const MUMBAI_AREAS = [
  "Airoli", "Andheri East", "Andheri West", "Bandra West",
  "Borivali West", "Byculla", "Chandivali", "Chembur",
  "Colaba", "Cuffe Parade", "Dahisar", "Dahisar East",
  "Dahisar West", "Fort", "Ghatkopar East", "Goregaon East",
  "Goregaon West", "Juhu", "Kalyan", "Kandivali East",
  "Kandivali West", "Khar West", "Kurla", "Mahim",
  "Malad East", "Malad West", "Matunga", "Mazgaon",
  "Mulund West", "Nerul", "Powai", "Santacruz West",
  "Tardeo", "Thane", "Thane West", "Vile Parle",
  "Warden Road",
];

export const AREAS_BY_CITY: Record<string, string[]> = {
  bangalore: BENGALURU_AREAS,
  delhi:     DELHI_AREAS,
  chennai:   CHENNAI_AREAS,
  mumbai:    MUMBAI_AREAS,
};

export const ALL_SPORTS = [
  "Cricket",
  "Football",
  "Basketball",
  "Tennis",
  "Swimming",
  "Badminton",
  "Table Tennis",
  "Athletics",
  "Volleyball",
  "Hockey",
  "Chess",
  "Gymnastics",
  "Cycling",
  "Kabaddi",
  "Kho-Kho",
];

export const ALL_EXTRACURRICULARS = [
  "Music",
  "Dance",
  "Drama",
  "Painting",
  "Robotics",
  "Coding",
  "Debate",
  "MUN",
  "Photography",
  "Creative Writing",
  "Yoga",
  "Karate",
  "NCC",
  "Scout",
  "Nature Club",
];

export const ALL_LANGUAGES = [
  "English",
  "Kannada",
  "Hindi",
  "Tamil",
  "Telugu",
  "Malayalam",
  "Urdu",
  "Sanskrit",
  "French",
  "German",
];

export const GRADE_OPTIONS = [
  "Nursery",
  "LKG",
  "UKG",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
];
