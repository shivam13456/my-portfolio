export const person = {
  name: "Shivam Tiwari",
  firstName: "Shivam",
  lastName: "Tiwari",
  role: "Software Development Engineer",
  level: "SDE-1",
  company: "upGrad School of Technology",
  email: "shivamti2222@gmail.com",
  phone: "+916393732647",
  phoneDisplay: "+91 63937 32647",
  /**
   * Drop a portrait at public/portrait.jpg, then set this to true.
   * A 3:4 crop, face in the upper half, works best.
   */
  hasPortrait: true,
};

export const profiles: { label: string; href: string }[] = [
  { label: "LeetCode", href: "https://leetcode.com/u/tiwarishivam2121/" },
  { label: "GitHub", href: "https://github.com/shivam13456" },
];

export const nav = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export type Project = {
  id: string;
  name: string;
  context: string;
  period: string;
  summary: string;
  points: string[];
  stack: string[];
};

export const projects: Project[] = [
  {
    id: "ugnet",
    name: "Assessment Engine",
    context: "uGNET · Entrance examinations",
    period: "2025 – Now",
    summary:
      "The examination platform behind uGNET. A candidate registers, sits a timed test, receives a result, and moves into admission without the institute carrying that path by hand.",
    points: [
      "Seventy-plus REST APIs across authentication, assessments, practice, results, candidates, and post-exam services.",
      "Timed tests with auto-save, auto-submit, section-wise evaluation, difficulty-based scoring, and on-the-go assessments.",
      "Remote proctoring with MediaPipe: face, phone, fullscreen, tab switches, microphone, and stored evidence.",
      "OpenAI performance analysis, with response caching so the same result is not inferred twice.",
      "LeadSquared, interview slots, scholarships, support tickets, and Firebase push after the exam.",
      "Docker and AWS ALB, with Socket.io for live candidate activity during an exam.",
    ],
    stack: [
      "Next.js",
      "React",
      "Node.js",
      "MongoDB",
      "Socket.io",
      "Supabase",
      "OpenAI",
      "Firebase",
      "Docker",
      "AWS",
    ],
  },
  {
    id: "lms",
    name: "LMS Platform",
    context: "Courses, video, ICPC modules",
    period: "2025 – Now",
    summary:
      "Course publishing for the institute. Video and learning files land in S3, and admins publish from the product instead of passing assets around.",
    points: [
      "Workflows for course uploads, content management, and ICPC-related learning modules.",
      "Secure video and course storage on AWS S3, with access kept under control.",
      "Backend and admin flows that turn publishing into a repeatable operation.",
    ],
    stack: ["Node.js", "React", "Next.js", "AWS S3", "MySQL", "MongoDB"],
  },
  {
    id: "admin",
    name: "Admin Portal",
    context: "Counselors and administrators",
    period: "2025 – Now",
    summary:
      "The desk the institute actually works from. Students, assessments, and day-to-day operations sit in one place, with access split by role.",
    points: [
      "Modules for counselors and admins to manage students, assessments, and operational work.",
      "Role-based access, dashboards, and reporting for daily institute operations.",
      "Searchable, paginated screens across users and content.",
    ],
    stack: ["React", "Node.js", "Express", "JWT", "RBAC"],
  },
  {
    id: "shortener",
    name: "URL Shortener",
    context: "Internal links for teams",
    period: "2025 – Now",
    summary:
      "A short-link service used inside the company. Custom aliases, secure redirects, and one home for campaign and product URLs.",
    points: [
      "Custom aliases and secure redirects, built as a dedicated service.",
      "Campaign and product links created in one place, instead of being passed around by hand.",
    ],
    stack: ["Node.js", "Express", "MongoDB", "MySQL"],
  },
  {
    id: "ludo",
    name: "Real-Time Multiplayer Ludo",
    context: "NMS Games · Live play",
    period: "2024 – 2025",
    summary:
      "Multiplayer Ludo in production. Rooms, a live board, and a leaderboard that updates while the match is still going.",
    points: [
      "Socket.io rooms, JWT-secured connections, and live game-state sync.",
      "Fair-play and difficulty controls, player data in Prisma, and a real-time leaderboard.",
    ],
    stack: ["React", "Node.js", "Socket.io", "Prisma"],
  },
];

export type Role = {
  company: string;
  title: string;
  period: string;
  current?: boolean;
  summary: string;
  points: string[];
};

export const roles: Role[] = [
  {
    company: "upGrad School of Technology",
    title: "Software Development Engineer I",
    period: "Dec 2025 – Present",
    current: true,
    summary:
      "Student and internal EdTech: assessments, the LMS, admin tools, and Razorpay payments.",
    points: [
      "Razorpay payments with webhook verification, so an order status settles without someone reconciling it by hand.",
      "S3 pipelines for course and video uploads, with storage and access kept deliberate.",
      "An internal URL shortener for campaign and product links, with custom aliases.",
      "API contracts, logging, and module boundaries that product and counseling can ship against.",
    ],
  },
  {
    company: "NMS Games Pvt. Ltd.",
    title: "Software Developer",
    period: "Sep 2024 – Dec 2025",
    summary:
      "Production APIs and live multiplayer for a gaming platform, including Socket.io leaderboards.",
    points: [
      "JWT and role-based access for players, agents, and admins.",
      "Database permission layers, input validation, and queries written against SQL injection.",
      "SonarQube reviews before release, cutting vulnerability findings on the way to production.",
      "Node services on PM2 and cPanel, integrated with the UI team against the same API.",
    ],
  },
  {
    company: "NMS Games Pvt. Ltd.",
    title: "Software Developer Intern",
    period: "Jul 2024 – Aug 2024",
    summary:
      "Rebuilt the company site in React and Express, and added admin notifications.",
    points: [
      "Responsive marketing site with the contact path wired through the server.",
      "Admin notifications for direct admin-to-user communication.",
    ],
  },
];

export const skills: { label: string; items: string }[] = [
  { label: "Languages", items: "JavaScript, TypeScript, SQL" },
  { label: "Frontend", items: "React, Next.js, HTML, CSS, Tailwind" },
  { label: "Backend", items: "Node.js, Express, REST, Socket.io, JWT, RBAC" },
  { label: "Data", items: "MySQL, MongoDB, Prisma, query tuning" },
  { label: "Delivery", items: "AWS S3, Docker, Razorpay, webhooks, PM2" },
  { label: "Tools", items: "Git, Postman, SonarQube, cPanel" },
];

export const education = [
  {
    school: "Dr. A.P.J. Abdul Kalam Technical University",
    detail: "Bachelor of Technology",
    year: "2023",
  },
  {
    school: "Saraswati Senior Secondary Vidya Mandir",
    detail: "Senior Secondary",
    year: "2019",
  },
];
