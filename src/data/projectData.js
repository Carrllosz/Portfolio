import homeMoobi from "../assets/moobipubli.mp4";
import moobi1 from "../assets/moobi-billboard.png";
import moobi2 from "../assets/moobi-recife.png";
import moobi3 from "../assets/moobi-bus-stop.png";
import moobiGuide from "../assets/moobiguide.mp4";
import busRio from "../assets/bus_rio.mp4";
import tremSp from "../assets/trem_sp.mp4";
import moobi7 from "../assets/moobi7.png";
import bradescohero from "../assets/bradescopubli.mp4";
import fluxo from "../assets/Fluxo.png";
import interacao from "../assets/interacao.png";
import conversa from "../assets/conversa.png";
import home from "../assets/home.png";

export const projects = {
  "moobi": {
    title: "Moobi",
    contextTitle: "Making everyday commutes more human",
    services: ["UX/UI", "Branding"],
    client: "Personal project",
    subtitle: `Born from the idea of improving how people track and access public transportation, **Mobbi** is a personal app design project created to enhance urban mobility experiences in major Brazilian cities, helping people get to work and reach their destinations faster and more efficiently. The app offers real-time transit tracking, personalized alerts, and route comparisons based on crowding levels and travel time, while prioritizing accessibility for diverse users.`,
    link: "https://www.behance.net/gallery/237229489/MOOBI",

    impact: [
      "↑ Increased engagement through immersive property browsing.",
      "↓ Reduced friction in property discovery journey.",
      "↑ Improved lead qualification through structured filtering.",
      "↑ Stronger digital brand perception in competitive market.",
    ],

    problem:
      `Every day, millions of Brazilians navigate crowded buses, unpredictable schedules, and long waits just to get where they need to be. According to the [2022 IBGE Census](https://educa.ibge.gov.br/jovens/materias-especiais/23064-censo-2022-como-a-populacao-se-desloca-para-estudar-e-trabalhar.html), **14.9 million people depend on buses to commute to work**, with **70% spending at least 30 minutes on their journey**. But commuting isn't just about time or distance. It's about the uncertainty of missing a connection, the frustration of unexpected delays, and the challenge of navigating a city that doesn't always move at your pace.

**Moobi explores how technology can turn these everyday frustrations into better urban experiences.** By combining real-time tracking, smarter route comparisons, personalized alerts, and accessible navigation, the project gives commuters more control over their journeys. Rather than simply showing people how to get somewhere, Moobi aims to make every trip feel less uncertain, more intuitive, and ultimately more human.`,

    strategy:
      "Moobi was designed as a digital-first real estate experience, prioritizing intuitive navigation, immersive visuals, and structured filtering to create a seamless and confidence-driven property discovery journey.",

    highlights: [
      "Immersive property media presentation.",
      "Advanced filtering and search logic.",
      "Clear property detail hierarchy.",
      "Mobile-first responsive interface.",
    ],

    decisions: [
      "Prioritized emotional engagement through strong visual storytelling.",
      "Reduced interface clutter to enhance decision clarity.",
      "Structured information architecture around user intent.",
      "Designed scalable component system for listing expansion.",
    ],

    hero: { type: "video", src: homeMoobi, interactive: true },

    contentBlocks: [
      { type: "image", src: moobi1, alt: "Moobi — urban mobility billboard with a view of Rio de Janeiro" },
      { type: "video", src: moobiGuide, interactive: true, alt: "Moobi — app guide" },
      { type: "image", src: moobi3, alt: "Moobi — brand poster at a bus stop" },
      { type: "image", src: moobi2, alt: "Moobi — urban mobility campaign in Recife" },
      { type: "video", src: busRio, interactive: true, alt: "Moobi — bus journey in Rio de Janeiro" },
      { type: "video", src: tremSp, interactive: true, alt: "Moobi — train journey in São Paulo" },
      { type: "image", src: moobi7 },
    ],
  },

  "bradesco": {
   title: "Bradesco",
   contextTitle: "A more accessible first step into banking",
   services: ["UX/UI", "Campaign"],
   client: "Personal project",

  subtitle:
    `Driven by the goal of exploring and learning more about digital accessibility, this personal project focuses on redesigning the onboarding experience of the **Bradesco banking app**, making the first steps of accessing and navigating the platform more inclusive and accessible to users with disabilities. The redesign introduces clearer guidance, simplified navigation, voice support, and improved screen reader compatibility, aiming to make digital banking more accessible, efficient, and user-friendly for everyone.`,

  link: "https://www.behance.net/gallery/246731067/Accessible-Onboarding-Redesign-Bradesco-App",

  impact: [
    "↑ Reduced accessibility barriers during first-time onboarding.",
    "↑ Improved task completion for users with visual and motor disabilities.",
    "↑ Increased user confidence through guided onboarding flows.",
    "↑ Enhanced inclusivity with accessible interaction patterns.",
  ],

  problem:
    `In Brazil, **14.4 million people live with disabilities**, representing 7.3% of the population aged two and older, according to the [2022 IBGE Census](https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-de-noticias/noticias/43463-censo-2022-brasil-tem-14-4-milhoes-de-pessoas-com-deficiencia). Yet digital accessibility remains a global challenge: **95.9% of the one million homepages analyzed** in the [2026 WebAIM Million Report](https://webaim.org/projects/million/) presented detectable accessibility guideline violations. These findings highlight the importance of designing digital experiences that work for everyone.

With this in mind, the project reimagines **Bradesco's onboarding and home experience**, focusing on reducing accessibility barriers through clearer navigation, improved screen reader compatibility, simplified interactions, and more thoughtful information hierarchy. The goal is to make everyday banking more inclusive, empowering people with different abilities to manage their finances with greater independence, confidence, and ease.`,

  strategy:
    "The redesign applied a human-centered design process, combining UX research, accessibility best practices, and simplified interaction patterns to create an onboarding experience that is more inclusive, intuitive, and supportive from the very first access.",

  highlights: [
    "Accessibility-first onboarding experience.",
    "Simplified navigation and interaction flows.",
    "Voice guidance and screen reader optimization.",
    "Inclusive UI following accessibility principles.",
  ],

  decisions: [
    "Simplified the onboarding journey to reduce cognitive load.",
    "Increased touch targets for easier interaction.",
    "Improved visual hierarchy with higher contrast and clearer typography.",
    "Designed onboarding components compatible with screen readers and assistive technologies.",
  ],

  hero: {
    type: "video",
    src: bradescohero,
    interactive: true,
  },

    contentBlocks: [
      { type: "video", layout: "full", interactive: true, src: require("../assets/curtobradesco.mp4"), alt: "Bradesco — accessible banking in motion" },
      { type: "video", layout: "pair", interactive: true, src: require("../assets/bradescofrases.mp4"), alt: "Bradesco — everyday accessibility messages" },
      { type: "image", src: require("../assets/posterbradesco.png"), alt: "Bradesco — everyday accessibility campaign poster" },
      { type: "image", layout: "full", src: require("../assets/bannerbradesco.png"), alt: "Bradesco — Made for everyone accessibility campaign banner" },
      { type: "fluxo", src: fluxo },
      { type: "interacao", src: interacao },
      { type: "conversa", src: conversa },
            { type: "home", src: home },
    ],
  },

};

projects.moobi.contentBlocks.push(
  { type: "image", src: require("../assets/moobi-home-features.png"), alt: "Moobi — home screen features and accessible transit tools" },
  { type: "video", layout: "full", src: require("../assets/onboardingmoobi.mp4"), alt: "Moobi — onboarding experience" },
  { type: "video", layout: "full", src: require("../assets/fluxorota.mp4"), alt: "Moobi — route planning flow" },
);

projects.naia = {
  title: "NAIA v1",
  contextTitle: "From human requests to intelligent execution",
  comingSoon: false,
  subtitle: "AI-powered orchestration for everyday operations.",
  description: `NAIA is an AI-powered orchestration platform designed to simplify how organizations create, manage, and execute operational requests. By combining intelligent agents, automated workflows, business rules, and human oversight, the platform transforms unstructured requests into clear, actionable, and traceable processes. Initially focused on marketing operations, NAIA aims to reduce repetitive work, improve collaboration, and make everyday operations more efficient and scalable.`,
  contextHeading: "Context",
  problem: `Managing internal requests across teams often means dealing with fragmented communication, incomplete briefs, unclear priorities, and repetitive tasks. In marketing operations, these challenges lead to unnecessary rework, delays, and limited visibility into the progress of requests. **The challenge wasn't simply automating tasks, but bringing structure, clarity, and predictability to the way work happens.**

**NAIA was designed to bridge the gap between human requests and intelligent execution.** By combining AI-assisted briefing, customizable agents, automated workflows, and human validation, the platform aims to simplify the entire journey from request to delivery. More than an AI-powered automation tool, the project explores how thoughtful product design can make artificial intelligence more accessible, empower teams, and build more organized, transparent, and scalable operations without compromising human control.`,
  services: ["UX/UI"],
  cover: require("../assets/naia-workspace.jpg"),
  hero: { type: "video", interactive: true, src: require("../assets/naia-onboarding.mov"), alt: "NAIA — onboarding experience" },
  contentBlocks: [
    { type: "image", src: require("../assets/naia-workspace.jpg"), alt: "NAIA — orchestration platform displayed on a laptop in a sunlit workspace" },
    { type: "image", layout: "full", fullBleed: true, src: require("../assets/naia-request-views.jpg"), alt: "NAIA — operational requests in list and kanban views" },
    { type: "image", layout: "full", fullBleed: true, src: require("../assets/naia-request-flow.jpg"), alt: "NAIA — AI-assisted request creation, briefing review and confirmation flow" },
    { type: "video", layout: "full", interactive: true, src: require("../assets/naia-request.mp4"), alt: "NAIA — creating and managing an operational request" },
    { type: "image", layout: "full", fullBleed: true, src: require("../assets/naia-request-details.jpg"), alt: "NAIA — request details, status tracking, conversation and creative deliverables" },
  ],
};
projects.caramelandia = {
  title: "Caramelândia",
  contextTitle: "Turning complex data into meaningful decisions",
  comingSoon: false,
  subtitle: "UX/UI design for Caramelândia.",
  description: `Built to simplify how businesses monitor performance and make decisions, the platform brings together data from multiple stores, sales channels, inventory, and sales trends into one intuitive experience. By combining performance analytics, risk detection, and demand forecasting, **BI Insights helps managers move beyond reactive analysis toward faster, smarter, and more confident decision-making.**`,
  problem: `Managing a business across multiple stores and sales channels means dealing with an overwhelming amount of information. At Caramelândia, valuable operational data was already available, but scattered sources, manual processes, and disconnected reports made it difficult to understand performance, identify potential risks, and anticipate seasonal demand. **The challenge wasn't a lack of data, but the difficulty of turning that data into meaningful action.**

**BI Insights was designed to bridge the gap between information and decision-making.** By consolidating business metrics, highlighting critical patterns, identifying inventory risks, and forecasting future demand, the platform aims to give decision-makers a clearer picture of their operations. More than a traditional analytics dashboard, the project explores how thoughtful product design can reduce complexity, empower teams, and turn everyday business intelligence into a strategic advantage.`,
  services: ["UX/UI"],
  cover: require("../assets/caramelandia-cover.png"),
  hero: { type: "video", interactive: true, src: require("../assets/dashboard-caramelandia.mp4"), alt: "Caramelândia — BI Insights dashboard overview" },
  contentBlocks: [
    { type: "image", layout: "full", src: require("../assets/login-caramelandia.png"), alt: "Caramelândia — BI Insights login screen" },
    { type: "video", layout: "full", interactive: true, src: require("../assets/dashboards.mp4"), alt: "Caramelândia — performance dashboards" },
    { type: "video", layout: "full", interactive: true, src: require("../assets/insights.mp4"), alt: "Caramelândia — business insights" },
  ],
};
