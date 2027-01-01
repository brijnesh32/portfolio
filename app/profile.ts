export const profile = {
  firstName: "Brijnesh",
  otherNames: "Vinod Gupta",
  role: "Software Developer",
  lede: "I build web and mobile applications from interface to API.",
  summary:
    "I’m a full-stack developer who builds web and mobile applications from interface to API. I turn complex workflows into clear steps for users, track down failures across the stack, and verify fixes with automated tests and hands-on browser checks.",
  email: "brijnesh31@gmail.com",
  phone: "99209 50035",
  github: "https://github.com/brijnesh32",
  linkedin: "https://www.linkedin.com/in/brijneshgupta",
};

export const fullName = `${profile.firstName} ${profile.otherNames}`;

export const specializations = [
  { name: "Full-stack web", tools: "Next.js · React · TypeScript" },
  { name: "Mobile apps", tools: "React Native · REST APIs" },
  { name: "Collaborative editing", tools: "Tiptap · ProseMirror · Yjs" },
  { name: "Backend services", tools: "Go · Django · REST APIs" },
];

export const experience = [
  {
    company: "dMACQ",
    role: "Full Stack Developer Intern",
    term: "6 months",
    stack: ["Next.js 16", "React 19", "TypeScript", "Tiptap", "Yjs", "Nx 23", "Turbopack"],
    highlights: [
      "Built the Authura template manager so admins could preview collaboratively edited lessons and quiz answers before approving a playbook.",
      "Built course invitations for learners and teaching assistants across phone, tablet, and desktop layouts.",
      "Developed single sign-on screens for choosing between linked educator and learner accounts. Added light and dark themes with preferences that follow users across browsers.",
      "Migrated the web and admin build systems and patched a rich-text editor vulnerability triggered by pasting content.",
    ],
  },
  {
    company: "Truck Hai",
    role: "Full Stack Developer Intern",
    term: "3 months · Remote",
    stack: ["React", "React Native", "Go", "REST APIs"],
    highlights: [
      "Built a mobile delivery app with live shipment tracking and status updates, and maintained the company website.",
      "Designed backend services for sign-in, shipment management, and driver assignments.",
    ],
  },
  {
    company: "Unicornis AI Solutions",
    role: "Web Developer Intern",
    term: "6 months · Hybrid",
    stack: ["JavaScript", "Django", "REST APIs"],
    highlights: [
      "Built responsive dashboards for fyx.ai so campaign teams could inspect simulated audience responses to Meta ads.",
      "Connected campaign reporting screens to backend data so teams could review ad performance.",
    ],
  },
];

export type PortfolioProject = {
  name: string;
  description: string;
  stack: string[];
  highlights: string[];
  caseStudyUrl?: string;
  githubUrl?: string;
};

export const projects: Record<"mockTalk" | "roadNetwork", PortfolioProject> = {
  mockTalk: {
    name: "MockTalk AI",
    description: "An interview practice app that generates questions for a selected job role and reads them aloud.",
    stack: ["React", "Django", "MongoDB", "Llama API"],
    highlights: [
      "Built the role-based question flow and added microphone input so users could answer aloud.",
      "Saved feedback reports with a score, strengths, and areas to improve.",
    ],
  },
  roadNetwork: {
    name: "Alternative Routes in Road Networks",
    description: "A traffic simulation that finds routes and models how vehicles move through a road network.",
    stack: ["C++", "OpenGL"],
    highlights: [
      "Used Dijkstra’s algorithm to find the fastest route through a simulated road network.",
      "Modeled vehicle movement and adjusted speeds to avoid collisions in simulated traffic.",
    ],
  },
};

export type Skill = {
  id: string;
  name: string;
  description: string;
  featured?: boolean;
  icon?: string;
};

export const skills: { group: string; items: Skill[] }[] = [
  {
    group: "Languages",
    items: [
      {
        id: "typescript", name: "TypeScript", featured: true,
        description: "JavaScript with types that catch mistakes before code runs. I used it for Next.js features and shared data shapes at dMACQ.",
      },
      {
        id: "javascript", name: "JavaScript", featured: true,
        description: "The language that makes web interfaces interactive. I used JavaScript to build campaign dashboards at Unicornis AI Solutions.",
      },
      {
        id: "python", name: "Python", featured: true,
        description: "A general-purpose language used for scripting, automation, and backend development. It is the language behind Django.",
      },
      {
        id: "go", name: "Go",
        description: "A compiled language commonly used for network services and APIs. Go was part of the backend stack at Truck Hai.",
      },
      {
        id: "sql", name: "SQL",
        description: "A language for querying and updating relational data. It can join tables, filter results, and calculate summaries.",
      },
      {
        id: "cpp", name: "C++",
        description: "A compiled language that gives developers control over memory and performance. I used it with OpenGL to simulate traffic on a road network.",
      },
    ],
  },
  {
    group: "Frontend & mobile",
    items: [
      {
        id: "react", name: "React", featured: true,
        description: "A library for building interfaces from reusable components. I used React for MockTalk AI’s interview flow.",
      },
      {
        id: "nextjs", name: "Next.js", featured: true,
        description: "A React framework for routing, server rendering, and full-stack web applications. This portfolio and my dMACQ work use Next.js.",
      },
      {
        id: "react-native", name: "React Native", icon: "react.svg", featured: true,
        description: "A framework for building mobile apps with React. I used it on Truck Hai’s delivery app with live shipment tracking.",
      },
      {
        id: "redux", name: "Redux",
        description: "A state-management library that keeps shared application data predictable as users interact with different parts of an app.",
      },
      {
        id: "tiptap", name: "Tiptap (ProseMirror)", icon: "tiptap.png",
        description: "A rich-text editor toolkit built on ProseMirror. Tiptap was part of the collaboratively edited lesson and quiz workflows at dMACQ.",
      },
      {
        id: "react-flow", name: "React Flow",
        description: "A React library for interactive node-and-edge diagrams, such as workflow builders and visual editors.",
      },
      {
        id: "tanstack-query", name: "TanStack Query",
        description: "A library for fetching and caching server data. It handles loading, errors, and refreshing data in the background.",
      },
    ],
  },
  {
    group: "Backend & data",
    items: [
      {
        id: "nodejs", name: "Node.js", featured: true,
        description: "A runtime that runs JavaScript outside the browser. It powers web servers, command-line tools, and build workflows.",
      },
      {
        id: "fastify", name: "Fastify",
        description: "A Node.js framework for building HTTP services with plugins, route schemas, and request validation.",
      },
      {
        id: "django", name: "Django", featured: true,
        description: "A Python web framework with tools for routing, authentication, and databases. I used Django in MockTalk AI and at Unicornis AI Solutions.",
      },
      {
        id: "rest-api", name: "REST APIs",
        description: "An approach to exposing resources through HTTP endpoints. I worked with REST APIs for shipment tracking and campaign reporting.",
      },
      {
        id: "zod", name: "Zod",
        description: "A TypeScript-first library for validating data at runtime. It can check form fields, API requests, and configuration.",
      },
      {
        id: "azure-cosmos-db", name: "Azure Cosmos DB",
        description: "A managed Azure database designed to distribute and serve application data across regions.",
      },
      {
        id: "mongodb", name: "MongoDB", featured: true,
        description: "A document database that stores data in flexible records. MongoDB was part of the stack for MockTalk AI and its saved feedback.",
      },
      {
        id: "firebase", name: "Firebase",
        description: "A collection of app services for common needs such as sign-in, data storage, and hosting.",
      },
    ],
  },
  {
    group: "Cloud & tooling",
    items: [
      {
        id: "azure", name: "Microsoft Azure", featured: true,
        description: "Microsoft’s cloud platform for hosting applications, databases, and other infrastructure.",
      },
      {
        id: "git", name: "Git", featured: true,
        description: "A version-control tool that records changes, supports branches, and lets developers collaborate on the same codebase.",
      },
      {
        id: "github", name: "GitHub",
        description: "A platform for hosting Git repositories, reviewing pull requests, tracking issues, and running automated checks.",
      },
      {
        id: "docker", name: "Docker", featured: true,
        description: "A tool that packages an application with its dependencies so it can run consistently across environments.",
      },
      {
        id: "nx", name: "Nx",
        description: "A build tool for repositories with multiple applications and packages. I worked with Nx on the web and admin applications at dMACQ.",
      },
      {
        id: "turbopack", name: "Turbopack",
        description: "The bundler used by this Next.js portfolio to turn application source code into assets the browser can load.",
      },
      {
        id: "render", name: "Render",
        description: "A cloud platform for deploying web services, static sites, background workers, and managed databases.",
      },
    ],
  },
];

export const workflow = [
  { title: "Plan and implement", description: "I use Claude Code and OpenAI Codex to plan and implement changes." },
  { title: "Review and test", description: "I manually review critical files and run regression tests to catch behavior that may have changed." },
  { title: "Verify in the browser", description: "I check user flows with Puppeteer before approving a change." },
];

export const education = {
  degree: "Bachelor of Science in Computer Science",
  college: "Vikas College of Arts Science and Commerce",
  dates: "Aug 2023 – Jun 2026",
  cgpa: "7.24 / 10",
  coursework: ["Data Structures and Algorithms", "Databases", "Operating Systems", "Computer Networks"],
};
