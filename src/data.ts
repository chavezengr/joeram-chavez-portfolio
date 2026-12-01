// All portfolio content lives here, so text edits never touch layout code.
// Skills per role come from the LinkedIn profile (trimmed where a role lists 20+).

export type Rung = {
  level: string
  year: string
  company: string
  short: string
  // Extra line under the company, for roles that span more than one entity.
  entity?: string
  role: string
  period: string
  location: string
  logline: string
  points: string[] // three at most
  stack: string[]
  award?: string
}

// Ordered from the first job (bottom rung) to the current one (top rung).
export const ladder: Rung[] = [
  {
    level: '01',
    year: '2017',
    company: 'Mindweb eSolutions',
    short: 'Mindweb',
    role: 'Software Developer',
    period: 'Feb 2017 to Oct 2017',
    location: 'Cebu City, Philippines',
    logline: 'First job out of Computer Engineering, at a startup where everyone shipped.',
    points: [
      'Built and maintained web applications for clients, including one that connects to external hardware devices.',
      'Designed the databases and queries behind those apps so client data stayed accurate and fast.',
      'Built responsive client websites and tested every release end to end before launch.',
    ],
    stack: ['C#', '.NET Framework', 'HTML', 'CSS', 'Microsoft SQL Server', 'MySQL', 'SQLite', 'TestNG', 'Git', 'GitHub'],
  },
  {
    level: '02',
    year: '2017',
    company: 'Jinisys Software',
    short: 'Jinisys',
    role: 'Software Developer',
    period: 'Nov 2017 to Jan 2018',
    location: 'Cebu City, Philippines',
    logline: 'Point of sale software, where every query had to be fast.',
    points: [
      'Built point of sale applications that process and report on store transactions.',
      'Tuned the database logic behind each sale so lookups and reports ran faster.',
      'Built business reports that combine data from several sources, and fixed defects to keep the system stable.',
    ],
    stack: ['C#', '.NET Framework', 'Microsoft SQL Server', 'TestNG', 'Git', 'GitLab'],
  },
  {
    level: '03',
    year: '2018',
    company: 'FPT Software',
    short: 'FPT',
    role: 'Software Automation Test Engineer',
    period: 'Mar 2018 to Mar 2020',
    location: 'Cebu City, Philippines',
    logline: 'My first taste of automation: let the machine do the repetitive work.',
    points: [
      'Built internal tools that set up and manage test server environments, cutting manual setup and lifting team productivity by 40%.',
      'Built and grew automated test suites that check web apps across browsers and catch regressions before release.',
      'Wrote test plans and ran end to end, regression and integration testing, working with developers to track and close defects.',
    ],
    stack: ['C#', 'ASP.NET Core', 'Java', 'Selenium', 'TestNG', 'JUnit', 'Jenkins', 'VSTS', 'Jira', 'Git', 'GitLab', 'Tortoise SVN'],
    award: 'Team of the Year, 2020',
  },
  {
    level: '04',
    year: '2020',
    company: 'Fujitsu',
    short: 'Fujitsu',
    entity: 'WeServ Systems International, Cebu, and Fujitsu Limited, Tokyo',
    role: 'Application Systems Engineer',
    period: 'May 2020 to Mar 2025',
    location: 'Cebu City and Tokyo, Japan',
    logline: 'Five years across two countries, ending with my first AI projects.',
    points: [
      'Built an AI learning assistant, plus a security audit tool that inspects company devices and writes the compliance report on its own.',
      'Designed, built and maintained web applications for banking and media broadcasting clients, from system design through testing and release.',
      'Built a server log automation tool that raised team productivity by 50%, and took part in code reviews to keep releases stable.',
    ],
    stack: [
      'Python',
      'LangChain',
      'Java',
      'JSP',
      'Servlets',
      'Spring Boot',
      'React.js',
      'Redux.js',
      'TypeScript',
      'AngularJS',
      'ASP.NET MVC',
      'Entity Framework Core',
      'PostgreSQL',
      'MySQL',
      'Azure DevOps',
      'GitLab',
    ],
    award: '3rd Place, ChatAI Contest PSIT, 2025',
  },
  {
    level: '05',
    year: '2024',
    company: 'Klouded, LLC',
    short: 'Klouded',
    role: 'Solutions Developer',
    period: 'Oct 2024 to Dec 2025',
    location: 'Remote, New Jersey, US',
    logline: 'Client work across online stores, CRMs and the cloud.',
    points: [
      'Moved client data from on-premise CRMs to cloud systems, with automated mapping between platforms and secure server connections.',
      'Built and customized online store themes so clients could update content themselves, which lifted traffic and engagement.',
      'Automated repeat business workflows and moved client tools from on-premise servers to the cloud.',
    ],
    stack: ['AI Automation', 'Workflow Automation', 'n8n', 'Python', 'Data Migration', 'Microsoft Azure', 'GitHub'],
  },
  {
    level: '06',
    year: 'Now',
    company: 'SelrAI',
    short: 'SelrAI',
    role: 'Senior Developer / AI Automation Specialist',
    period: 'Oct 2025 to Present',
    location: 'Remote, Australia',
    logline: 'Building AI that runs real business work, end to end.',
    points: [
      'Build AI skills, toolkits, agents and integrations that teams install to automate their own workflows.',
      "Automate a fire services company's project work, from tender estimation and quoting through to approvals and completion documents.",
      'Build the dashboard for projects and maintenance jobs, where people approve each step. It also connects to Claude, so the team can check and update jobs in chat.',
    ],
    stack: [
      'Claude Code',
      'Claude Skills',
      'Claude Code Subagents',
      'Claude Cowork',
      'OpenAI Codex',
      'MCP',
      'n8n',
      'AI Automation',
      'Workflow Automation',
      'Python',
      'Next.js',
      'GitHub',
      'Microsoft Azure',
      'AWS',
      'Google Cloud',
      'Vercel',
      'Cloudflare',
      'Render',
    ],
  },
]

export const toolkit = [
  { title: 'AI and automation', items: ['Claude Code', 'Claude Skills, Kits, and subagents', 'OpenAI Codex', 'MCP', 'n8n', 'LangChain', 'Workflow automation'] },
  { title: 'Build', items: ['Python', 'TypeScript', 'JavaScript', 'Next.js', 'React', 'React Native', 'Expo Router', 'Java', 'Spring Boot', 'C#', '.NET', 'Visual Basic'] },
  { title: 'Test', items: ['Playwright', 'Selenium', 'TestNG', 'JUnit', 'Jenkins', 'Test automation frameworks', 'Code review'] },
  { title: 'Cloud and data', items: ['Microsoft Azure', 'AWS', 'Google Cloud', 'Vercel', 'Cloudflare', 'Render', 'GitHub', 'PostgreSQL', 'SQL Server', 'MySQL'] },
]

export const projects = [
  {
    title: 'AI skills and toolkits',
    tag: 'SelrAI',
    text: 'Reusable skills, agents and kits that teams install to hand repeat work to AI, plus automations built with automation tools and AI. Each one is tested before release.',
  },
  {
    title: 'Fire services automation dashboard',
    tag: 'SelrAI',
    text: 'A dashboard where AI agents handle projects and maintenance jobs from tender to completion. Staff approve each step, and it connects to Claude.',
  },
  {
    title: 'Takeoff AI',
    tag: 'SelrAI',
    text: 'A fire protection estimating app. AI reads the tender drawings and specification and counts the equipment on each sheet, the estimator checks it, then it prices the job from their own rates and exports the Bill of Quantities.',
  },
  {
    title: 'Cloud migration and integrations',
    tag: 'Klouded',
    text: "Built automations that migrated large volumes of business owners' data, along with their tools, from on-premise servers to cloud services. Also connected their tools to each other and automated their workflows.",
  },
  {
    title: 'AI learning assistant',
    tag: 'Fujitsu',
    text: 'A web app that gives learners interactive help and personal support, built on large language models.',
  },
  {
    title: 'Security Audit Tool',
    tag: 'Fujitsu',
    text: 'Inspects company devices on its own and writes the monthly compliance report, so audits stop eating whole days.',
  },
  {
    title: 'Online banking for Japan',
    tag: 'Fujitsu',
    text: 'Built front end and back end applications for an online banking platform used in Japan.',
  },
  {
    title: 'Media broadcasting file system',
    tag: 'Fujitsu',
    text: 'Maintained the file system a Japanese media broadcaster runs on, and built automation tools that manage the log files of its servers.',
  },
  {
    title: 'E-commerce and online reservations',
    tag: 'Fujitsu',
    text: 'Built an e-commerce application and an online reservation application, from design through testing.',
  },
  {
    title: 'Test environment automation',
    tag: 'FPT',
    text: 'Built tools that set up and manage the server environments used to test software, replacing slow manual setup.',
  },
  {
    title: 'Automated testing framework',
    tag: 'FPT',
    text: 'Built a testing framework that runs automated checks on web applications and catches regressions before release.',
  },
  {
    title: 'Point of sale applications',
    tag: 'Jinisys',
    text: 'Built POS applications that process store transactions and produce the sales reports behind them.',
  },
  {
    title: 'Resort reservations and real estate apps',
    tag: 'Mindweb',
    text: 'Built a reservation web application for a resort, and a web application for a real estate business.',
  },
  {
    title: 'Raspberry Pi security system',
    tag: 'Mindweb',
    text: 'Built a security system application that works with Raspberry Pi hardware.',
  },
]

export const contact = {
  email: 'joeram.chavez07@gmail.com',
  linkedin: 'https://www.linkedin.com/in/joeram-chavez/',
  github: 'https://github.com/chavezengr',
  formspree: 'https://formspree.io/f/xknkpqry',
}

// Hidden for now. Flip to true to bring back the Resume (PDF) button in the hero.
export const showResume = false
