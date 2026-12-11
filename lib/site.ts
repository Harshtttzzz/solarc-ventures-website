// Single source of truth for company facts. Every value here comes from the
// Solarc Ventures company profile PDF (source-assets/Solarc_Ventures-company-profile.pdf).
// Change facts here, not in page files.

// ---------------------------------------------------------------------------------------------
// LAUNCH GATES. Each value below needs company confirmation. `npm run prelaunch` reads this block
// and fails until every gate is confirmed. Nothing here is decided by the website team.
// See FINAL-LAUNCH-CHECKLIST.md.
// ---------------------------------------------------------------------------------------------

// Proposed production domain, NOT confirmed. It matches the company email domain. Canonicals, the
// sitemap, robots.txt, Open Graph URLs and structured data all use it.
export const SITE_URL = "https://solarcventures.in";
export const DOMAIN_CONFIRMED = false;

// Two candidate addresses, both taken from the company profile PDF. They do not match, and neither
// has been chosen. The site currently shows candidate "profileText" only because it was already
// live in the build. That is NOT a selection. To switch, change ADDRESS_SHOWN. Set
// ADDRESS_CONFIRMED to true only once the company confirms the exact registered/office address.
export const ADDRESS_CANDIDATES = {
  profileText: {
    source: "Company profile PDF, contact details text",
    line1: "4th Floor, One Janpath",
    locality: "Bhubaneswar",
    region: "Odisha",
    postalCode: "751001",
    countryCode: "IN",
  },
  mapsListing: {
    source: "Google Maps listing printed in the company profile PDF (listing name shown as \"Bizarc Ventures\")",
    line1: "4th Floor, Sriya Square, 1 & 2, Janpath Road, Kharvela Nagar",
    locality: "Bhubaneswar",
    region: "Odisha",
    postalCode: "751001",
    countryCode: "IN",
  },
} as const;
export const ADDRESS_SHOWN: keyof typeof ADDRESS_CANDIDATES = "profileText";
export const ADDRESS_CONFIRMED = false;

// LPG Guru feature claims that the technical team must verify in production.
//   "pending"  - profile wording is shown; launch is blocked until it changes.
//   "verified" - profile wording is shown (tech confirmed the feature is live).
//   "soften"   - the claim is dropped from sentences and its card switches to neutral wording.
//                Card count and lengths stay the same, so the layout does not change.
export type ClaimStatus = "pending" | "verified" | "soften";
export const PRODUCT_CLAIMS = {
  eInvoicing: {
    status: "pending" as ClaimStatus,
    term: "e-invoicing",
    card: { icon: "invoice", title: "E-invoicing", text: "Invoicing handled inside the same platform that records the sale." },
    softCard: { icon: "invoice", title: "Billing and invoices", text: "Ask us how LPG Guru handles billing for your distributorship." },
  },
  gstFiling: {
    status: "pending" as ClaimStatus,
    term: "GST filing",
    card: { icon: "receipt", title: "GST filing", text: "GST work supported from the same records, rather than re-keyed from paper." },
    softCard: { icon: "receipt", title: "Tax administration", text: "Ask us how LPG Guru supports the tax work of your distributorship." },
  },
};
const claimCard = (c: (typeof PRODUCT_CLAIMS)[keyof typeof PRODUCT_CLAIMS]) => (c.status === "soften" ? c.softCard : c.card);

/** Claim terms still shown in running text, in profile order ("e-invoicing", "GST filing"). */
export const claimTerms = (): string[] => Object.values(PRODUCT_CLAIMS).filter((c) => c.status !== "soften").map((c) => c.term);

/** "a, b and c" */
export const listText = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

// Contact form delivery. "mailto" (current, working): opens the visitor's email app.
// "netlify": posts to Netlify Forms. Use only after the site is on Netlify and a test submission
// has arrived (see FINAL-LAUNCH-CHECKLIST.md). NEXT_PUBLIC_FORM_BACKEND overrides this for tests.
export type FormBackend = "mailto" | "netlify";
export const FORM_BACKEND: FormBackend = (process.env.NEXT_PUBLIC_FORM_BACKEND as FormBackend | undefined) ?? "mailto";

// Legal pages: drafts live in legal-drafts/ and are NOT part of the site until approved.
export const LEGAL_PAGES_APPROVED = false;

// ---------------------------------------------------------------------------------------------

export const company = {
  name: "Solarc Ventures",
  legalName: "Solarc Ventures Private Limited",
  city: "Bhubaneswar",
  region: "Odisha",
  country: "India",
  address: ADDRESS_CANDIDATES[ADDRESS_SHOWN],
  email: "info@solarcventures.in",
  phoneDisplay: "+91 783-783-3262",
  phoneHref: "tel:+917837833262",
  productUrl: "https://lpgguru.in",
  mission:
    "To empower businesses with customised software that improves efficiency, streamlines operations and supports growth.",
  directors: [
    { name: "Pravudutta Subudhi", role: "Director", photo: "/images/pravudutta-subudhi.webp" },
    { name: "Punit Subudhi", role: "Director", photo: "/images/punit-subudhi.webp" },
  ],
} as const;

export const fullAddress = `${company.address.line1}, ${company.address.locality}, ${company.address.region} ${company.address.postalCode}`;

// Map query: the location pinned on the map printed in the company profile. Not confirmed; update it
// together with ADDRESS_SHOWN once the company confirms the address.
export const MAP_QUERY = "Sriya Square, Janpath Road, Kharvela Nagar, Bhubaneswar, Odisha 751001";

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about-us", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/products", label: "Products" },
  { href: "/industries", label: "Industries" },
  { href: "/our-team", label: "Our Team" },
  { href: "/contact-us", label: "Contact Us" },
] as const;

// Capabilities of LPG Guru as listed in the company profile. E-invoicing and GST filing come from
// PRODUCT_CLAIMS above (verification pending).
export const lpgGuruCapabilities = [
  { icon: "users", title: "CRM and customer management", text: "Keep consumer records, history and communication in one place instead of registers and scattered files." },
  { icon: "database", title: "Data management", text: "One organised system for the operational data a distributorship produces every day." },
  claimCard(PRODUCT_CLAIMS.eInvoicing),
  claimCard(PRODUCT_CLAIMS.gstFiling),
  { icon: "idcard", title: "HRMS", text: "Employees, leave and payroll managed alongside the rest of the business." },
  { icon: "calculator", title: "Accounting", text: "Financial administration that sits next to operations, not in a separate silo." },
  { icon: "flow", title: "Business workflow management", text: "Daily routines organised into clear, repeatable workflows for the whole team." },
];

export const lpgGuruValue = [
  "Simplifies the daily operations of an LPG distributorship",
  "Streamlines customer management",
  "Supports financial administration",
  "Reduces repetitive manual work",
  "Improves operational efficiency",
] as const;

export const services = [
  {
    id: "custom-software-development",
    icon: "code",
    title: "Custom Software Development",
    short: "Software designed around your processes, rather than processes bent to fit generic software.",
    means: "We design and build software for a specific business: its workflows, its people and the way it reports. The result is a system that fits how the organisation already operates and can grow with it.",
    problem: "Off-the-shelf tools often cover most of a business but miss the parts that make it different. Teams fill the gaps with spreadsheets, paper and workarounds, and the information ends up in many places.",
    helps: "A tailored system removes those gaps. Work is captured once, in the right place, by the right person, and the business gets one reliable view of what is happening.",
    uses: ["An internal operations system for a business that has outgrown spreadsheets", "A customer or partner portal built around existing processes", "A management tool that replaces several disconnected applications"],
  },
  {
    id: "business-process-automation",
    icon: "workflow",
    title: "Business Process Automation",
    short: "Repetitive, rule-based work handled by software so people can focus on decisions.",
    means: "We identify routine steps that follow clear rules, such as data entry, approvals, reminders and status updates, and build software that carries them out consistently.",
    problem: "Manual repetition costs time, introduces errors and depends on individuals remembering every step. As volumes grow, these costs grow with them.",
    helps: "Automation makes routine work faster and more consistent, and it creates a record of what was done and when, so managers spend less time chasing and checking.",
    uses: ["Automated reminders and follow-ups for customers or staff", "Approval flows that route requests to the right person", "Scheduled reports generated without manual compilation"],
  },
  {
    id: "digital-transformation",
    icon: "transform",
    title: "Digital Transformation",
    short: "Moving paper-based and manual operations onto modern, connected systems, step by step.",
    means: "We help organisations replace registers, paper forms and disconnected tools with digital systems, planned in stages so day-to-day work is not disrupted.",
    problem: "Many established businesses still run on paper and memory. Information is hard to find, hard to share and hard to analyse, which slows down decisions.",
    helps: "Digitising core operations makes information available when and where it is needed, reduces errors from re-entry, and creates a base for further improvement.",
    uses: ["Converting manual registers into a searchable digital system", "Bringing field and office teams onto the same platform", "Phased migration from legacy tools to a modern application"],
  },
  {
    id: "crm-and-business-management",
    icon: "users",
    title: "CRM and Business Management Solutions",
    short: "Systems that bring customers, operations, staff and finances into one view.",
    means: "We build customer relationship and business management software that connects the records a business relies on, from customer details to staff and accounts.",
    problem: "When customer information, operations and finances live in separate places, teams work from different versions of the truth and customers notice the gaps.",
    helps: "A connected management system gives every team the same information, improves customer service and makes it easier to understand how the business is performing.",
    uses: ["Customer records and communication history in one place", "Staff, leave and payroll managed alongside operations", "Operational dashboards for owners and managers"],
  },
  {
    id: "data-management",
    icon: "database",
    title: "Data Management Solutions",
    short: "Organised, reliable business data that people can find, trust and use.",
    means: "We design how business data is captured, stored, structured and retrieved, so it stays consistent and is available to the people who need it.",
    problem: "Duplicate records, inconsistent formats and information scattered across files make reporting slow and decisions uncertain.",
    helps: "Well-structured data supports accurate reporting, reduces time spent reconciling records and gives management a dependable basis for decisions.",
    uses: ["Consolidating records from multiple spreadsheets into one system", "Structured data capture with validation at the point of entry", "Reports and exports built on a single, consistent data source"],
  },
  {
    id: "industry-specific-software",
    icon: "layers",
    title: "Industry-Specific Software Development",
    short: "Software built for the realities of one industry, not every industry at once.",
    means: "We study the operations, terminology and pressures of a particular sector and build software that reflects them. LPG Guru, our platform for LPG distribution, is the result of this approach.",
    problem: "Generic business software rarely understands sector-specific workflows, so businesses adapt their operations to the tool instead of the other way round.",
    helps: "Industry-specific software speaks the language of the business, needs less customisation and can address operational problems that general tools overlook.",
    uses: ["Operations platforms for distribution businesses", "Sector-specific workflow and record-keeping systems", "Tools tailored to the reporting needs of a particular industry"],
  },
] as const;

export const homeCapabilities = [
  { icon: "code", title: "Custom Software Development", text: "Applications designed around the way your business actually works.", href: "/services#custom-software-development" },
  { icon: "workflow", title: "Business Process Automation", text: "Routine, rule-based tasks handled consistently by software.", href: "/services#business-process-automation" },
  { icon: "transform", title: "Digital Transformation", text: "Paper-based and manual operations moved onto modern systems.", href: "/services#digital-transformation" },
  { icon: "layers", title: "Industry-Specific Software Solutions", text: "Products built for the realities of a single sector.", href: "/services#industry-specific-software" },
  { icon: "database", title: "Workflow and Data Management", text: "Organised processes and dependable data in one place.", href: "/services#data-management" },
  { icon: "scale", title: "Scalable Business Applications", text: "Software that stays usable as teams and volumes grow.", href: "/services#crm-and-business-management" },
] as const;

export const whyChoose = [
  { icon: "target", title: "Customised solutions", text: "Bespoke software designed to meet the specific needs of each business, instead of a one-size-fits-all package." },
  { icon: "team", title: "Experienced team", text: "Technical expertise combined with industry insight, so the software reflects how the business really operates." },
  { icon: "sparkle", title: "Commitment to innovation", text: "A continuing effort to explore new technologies and methodologies and apply the ones that add real value." },
  { icon: "lifebuoy", title: "Reliability and support", text: "Ongoing support and maintenance so solutions keep delivering value long after launch." },
] as const;

export const approach = [
  { title: "Understand business requirements", text: "Learn how the business operates, who uses the software and what success looks like." },
  { title: "Identify operational challenges", text: "Find where time, money or accuracy is being lost in current processes." },
  { title: "Design solutions", text: "Shape a solution around those challenges, with workflows the team will recognise." },
  { title: "Develop and deliver", text: "Build, test and roll out the software in a way that fits daily operations." },
  { title: "Ongoing support", text: "Maintain and improve the solution as the business and its needs change." },
] as const;

export const industries = [
  {
    id: "lpg-distribution",
    icon: "flame",
    title: "LPG Distribution",
    status: "live" as const,
    statusLabel: "Current focus · LPG Guru",
    text: "Our flagship industry. LPG Guru brings customer management, operations, staff and finances for LPG distributors onto one platform.",
    challenges: [],
    help: [],
  },
  {
    id: "logistics",
    icon: "truck",
    title: "Logistics",
    status: "future" as const,
    statusLabel: "Expansion area",
    text: "Movement of goods involves many hand-offs, schedules and records that benefit from clear, connected systems.",
    challenges: ["Tracking consignments and hand-offs across teams", "Scheduling people and vehicles", "Keeping records consistent between field and office"],
    help: ["Workflow software for dispatch and delivery records", "Shared operational data for office and field teams", "Reports that show where work is delayed"],
  },
  {
    id: "finance",
    icon: "landmark",
    title: "Finance",
    status: "future" as const,
    statusLabel: "Expansion area",
    text: "Financial operations depend on accurate records, careful processes and clear audit trails.",
    challenges: ["Manual reconciliation of records", "Approval processes that rely on email and paper", "Reporting assembled by hand from several sources"],
    help: ["Structured data capture with validation", "Rule-based approval workflows", "Consistent reporting from a single data source"],
  },
  {
    id: "retail",
    icon: "cart",
    title: "Retail",
    status: "future" as const,
    statusLabel: "Expansion area",
    text: "Retail businesses balance stock, customers, staff and sales across days that rarely go to plan.",
    challenges: ["Keeping stock records accurate", "Understanding customers beyond individual transactions", "Coordinating staff across shifts and locations"],
    help: ["Inventory and sales records in one system", "Customer management tailored to the business", "Simple dashboards for owners and managers"],
  },
  {
    id: "other-sectors",
    icon: "grid",
    title: "Other business sectors",
    status: "future" as const,
    statusLabel: "Open to discussion",
    text: "Any business with distinct operational hurdles can benefit from software designed around them.",
    challenges: ["Processes that generic tools do not fit", "Information spread across files and people", "Growth limited by manual work"],
    help: ["Custom software built around existing workflows", "Automation of repetitive tasks", "A phased path from manual to digital operations"],
  },
] as const;
