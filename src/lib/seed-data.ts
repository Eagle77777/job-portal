// Demo content inserted the first time the database is empty.
// Sign in as any of these employers with password "demo1234".

export const SEED_EMPLOYERS = [
  {
    company_name: "Kestrel Logistics",
    email: "demo@kestrel.example",
    password: "demo1234",
    website: "https://kestrel.example",
    about: "Route planning and fleet software for mid-size freight operators across India.",
  },
  {
    company_name: "Banyan Health",
    email: "hiring@banyanhealth.example",
    password: "demo1234",
    website: "https://banyanhealth.example",
    about: "Clinic management and teleconsultation tools for small hospitals.",
  },
  {
    company_name: "Paisa Ledger",
    email: "talent@paisaledger.example",
    password: "demo1234",
    website: "https://paisaledger.example",
    about: "Bookkeeping and GST filing for small businesses and freelancers.",
  },
];

type SeedJob = {
  employer: number;
  title: string;
  location: string;
  work_mode: string;
  job_type: string;
  category: string;
  experience_level: string;
  salary_min: number | null;
  salary_max: number | null;
  description: string;
  requirements: string;
  hours_ago: number;
};

export const SEED_JOBS: SeedJob[] = [
  {
    employer: 0,
    title: "Frontend Engineer (React)",
    location: "Bengaluru",
    work_mode: "Hybrid",
    job_type: "Full-time",
    category: "Engineering",
    experience_level: "1–3 years",
    salary_min: 900000,
    salary_max: 1600000,
    description:
      "You will build the dispatcher console our customers use to plan thousands of deliveries a day: live maps, drag-and-drop route editing and fast tables over large datasets.\n\nYou will work with two backend engineers and a designer, ship weekly, and talk directly to dispatchers to understand what slows them down.",
    requirements:
      "Solid React and TypeScript\nComfort with CSS layout and accessibility basics\nHas shipped a production web app\nBonus: maps (Mapbox, Leaflet) or data-heavy tables",
    hours_ago: 5,
  },
  {
    employer: 0,
    title: "Backend Engineer (Node.js)",
    location: "Pune",
    work_mode: "On-site",
    job_type: "Full-time",
    category: "Engineering",
    experience_level: "3–6 years",
    salary_min: 1800000,
    salary_max: 2800000,
    description:
      "Own the services that turn orders into routes. You will design APIs, tune Postgres queries and keep our optimisation workers fast and reliable.",
    requirements:
      "Node.js or Go in production\nStrong SQL and Postgres\nExperience with queues and background jobs\nOn-call rotation one week in six",
    hours_ago: 30,
  },
  {
    employer: 0,
    title: "Operations Analyst",
    location: "Gurugram",
    work_mode: "On-site",
    job_type: "Full-time",
    category: "Operations",
    experience_level: "Fresher",
    salary_min: 450000,
    salary_max: 650000,
    description:
      "Help customers onboard their fleets, clean their data and get their first routes running. You will be the first person new customers speak to after they sign.",
    requirements:
      "Graduate in any discipline\nGood with spreadsheets\nClear written and spoken English and Hindi",
    hours_ago: 72,
  },
  {
    employer: 1,
    title: "Product Designer",
    location: "Remote",
    work_mode: "Remote",
    job_type: "Full-time",
    category: "Design",
    experience_level: "3–6 years",
    salary_min: 1400000,
    salary_max: 2200000,
    description:
      "Design the screens doctors and front-desk staff use all day: appointment booking, patient records and billing. You will run research visits at partner clinics twice a quarter.",
    requirements:
      "A portfolio showing shipped product work\nFigma\nExperience designing dense, form-heavy software",
    hours_ago: 12,
  },
  {
    employer: 1,
    title: "Customer Support Associate",
    location: "Chennai",
    work_mode: "On-site",
    job_type: "Full-time",
    category: "Customer Support",
    experience_level: "Fresher",
    salary_min: 300000,
    salary_max: 420000,
    description:
      "Answer calls and chats from clinic staff, solve common problems yourself and pass the rest to engineering with clear notes.",
    requirements: "Fluent English and Tamil\nPatient and organised\nComfortable with rotating shifts",
    hours_ago: 50,
  },
  {
    employer: 1,
    title: "Data Analyst Intern",
    location: "Hyderabad",
    work_mode: "Hybrid",
    job_type: "Internship",
    category: "Data & Analytics",
    experience_level: "Fresher",
    salary_min: 240000,
    salary_max: 300000,
    description:
      "A six-month internship analysing appointment and billing data to find where clinics lose time and money. Strong interns are offered full-time roles.",
    requirements: "SQL basics\nPython or R\nCurrently in final year or recently graduated",
    hours_ago: 96,
  },
  {
    employer: 2,
    title: "Growth Marketing Manager",
    location: "Mumbai",
    work_mode: "Hybrid",
    job_type: "Full-time",
    category: "Marketing",
    experience_level: "6+ years",
    salary_min: 2400000,
    salary_max: 3500000,
    description:
      "Lead acquisition for our self-serve plan. You will own paid channels, content and partnerships with CA firms, with a budget and a team of two.",
    requirements:
      "Has run performance marketing at a B2B or fintech company\nComfortable with attribution and cohort analysis\nHas managed people",
    hours_ago: 20,
  },
  {
    employer: 2,
    title: "Accounts Executive",
    location: "Mumbai",
    work_mode: "On-site",
    job_type: "Full-time",
    category: "Finance",
    experience_level: "1–3 years",
    salary_min: 500000,
    salary_max: 750000,
    description:
      "Handle bookkeeping and GST returns for a portfolio of our managed-service customers, and help us improve the product from what you learn doing the work.",
    requirements: "B.Com or CA Inter\nTally or Zoho Books\nWorking knowledge of GST filing",
    hours_ago: 140,
  },
  {
    employer: 2,
    title: "Freelance Technical Writer",
    location: "Remote",
    work_mode: "Remote",
    job_type: "Contract",
    category: "Marketing",
    experience_level: "1–3 years",
    salary_min: null,
    salary_max: null,
    description:
      "Write clear help articles and guides on GST, invoicing and bookkeeping for small business owners. Paid per article; about 8 articles a month.",
    requirements: "Writing samples\nUnderstanding of Indian tax basics",
    hours_ago: 200,
  },
];
