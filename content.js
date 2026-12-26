/* ------------------------------------------------------------------
   Everything you'd normally edit lives in this file.
   Leave a value as "" and the site skips it.
   ------------------------------------------------------------------ */
const SITE = {
  // PORTRAIT comes from portrait.js. Set this to "" to show a turning jet engine instead.
  portrait: PORTRAIT,

  contact: {
    email: "ravishhp16@gmail.com",
    linkedin: "",   // "https://www.linkedin.com/in/your-name"
    github: "",     // "https://github.com/your-username"
    resume: ""      // "resume.pdf" (put the file in this folder)
  },

  // Newest first
  career: [
    {
      title: "System Administrator", place: "Rangsons Aerospace Pvt Ltd, Mandya", period: "March 2025 to now",
      note: "Servers, network, Microsoft 365, security, compliance and daily IT support."
    },
    {
      title: "Technical Support Engineer", place: "Samrudhi Techno Solutions", period: "About 4 years",
      note: ""
    },
    {
      title: "Customer Care, Voice Process", place: "HGS, on the Amazon process", period: "About 2.5 years",
      note: ""
    },
    {
      title: "Diploma in Electronics and Communication", place: "Education", period: "", note: ""
    }
  ],

  // art: one of ticket, waves, target, checks, sheets, steps, print, blocks, shield, gate, book
  // color: chromate, sky, oxide, metal
  projects: [
    {
      id: "helpdesk", name: "IT Helpdesk Portal", area: "Internal tools", status: "Live",
      art: "ticket", color: "chromate",
      line: "One place for staff to raise and track IT issues. I built it with AI-assisted coding.",
      why: "Support calls get lost when they live in phone calls and chats. A portal gives every request one home.",
      did: [
        "Built the portal as an installable web app",
        "Registered it in Microsoft Entra ID",
        "Set up deployment to PCs through Group Policy, starting with a test group"
      ],
      tools: ["AI-assisted coding", "Microsoft Entra ID", "Group Policy", "Progressive web app"]
    },
    {
      id: "compliance-portal", name: "IT Digital Compliance Portal", area: "Internal tools", status: "Live",
      art: "sheets", color: "sky",
      line: "Our paper QMS and ISMS registers, replaced with digital records. Also built with AI-assisted coding.",
      why: "A paper register is slow to search and easy to misplace, which hurts most in the middle of an audit.",
      did: [
        "Built the portal that replaces the paper quality and information security registers",
        "Worked out what the records need: approvals, version history, audit trail and reporting"
      ],
      tools: ["AI-assisted coding", "QMS", "ISMS"]
    },
    {
      id: "iso-27001", name: "ISO 27001:2022", area: "Compliance", status: "Certified",
      art: "checks", color: "metal",
      line: "The company earned its information security certification. I closed four minor non-conformities.",
      why: "Certification means an outside auditor has checked how the company protects information, and will be back to check again.",
      did: [
        "Closed four minor non-conformities",
        "Ran CIS-aligned checks on servers and reviewed Microsoft 365 security settings",
        "Collected the audit evidence for IT"
      ],
      tools: ["ISO 27001:2022", "CIS benchmarks", "Audit evidence"]
    },
    {
      id: "security", name: "Security, from firewall to inbox", area: "Security", status: "Day to day",
      art: "shield", color: "oxide",
      line: "I run the Sophos stack end to end: firewall, endpoints, email, remote access and phishing tests.",
      why: "Most attacks start with one person and one click, so protection has to cover the network, the laptop and the mailbox.",
      did: [
        "Manage the firewall end to end, across several internet links",
        "Look after endpoint protection with EDR, XDR and MDR",
        "Handle email security, DNS protection, zero trust access and the protected browser",
        "Run phishing awareness campaigns for staff"
      ],
      tools: ["Sophos Firewall", "Sophos Central", "ZTNA", "Phish Threat"]
    },
    {
      id: "network", name: "Network, Wi-Fi and phones", area: "Network", status: "Day to day",
      art: "waves", color: "sky",
      line: "Core switch to access point to desk phone, kept running as one network.",
      why: "People notice the network only when it fails, usually in the middle of a call.",
      did: [
        "Look after the core switch, access switches, access points and the IP phone system",
        "Tune roaming so laptops move to a stronger access point without dropping calls",
        "Trace slowness across Wi-Fi, the gateway and internet links"
      ],
      tools: ["MikroTik", "Grandstream", "802.11r/k/v"]
    },
    {
      id: "servers", name: "Servers and disaster recovery", area: "Infrastructure", status: "Day to day",
      art: "blocks", color: "chromate",
      line: "The server room, the virtual machines inside it, and the plan for a bad day.",
      why: "A backup only counts if you can get the business running from it.",
      did: [
        "Manage physical servers, Windows Server 2025 and Hyper-V virtual machines",
        "Run Active Directory and network storage",
        "Handle backup and disaster recovery"
      ],
      tools: ["HP ProLiant", "Windows Server 2025", "Hyper-V", "Acronis", "QNAP"]
    },
    {
      id: "pentest", name: "Company-wide penetration test", area: "Security", status: "Assessment complete",
      art: "target", color: "oxide",
      line: "Coordinated an outside security assessment with production safety in mind.",
      why: "A penetration test touches live systems, so scope, backups and rollback have to be agreed before anyone starts.",
      did: [
        "Worked through scope, method, system selection and deliverables with the assessor",
        "Covered backup and rollback plans, and production safety",
        "Wrote the staff notice on what to expect during the test window"
      ],
      tools: ["Scoping", "Rollback planning", "Vendor coordination"]
    },
    {
      id: "attendance", name: "Attendance and door access", area: "Site systems", status: "Day to day",
      art: "print", color: "metal",
      line: "Biometric attendance, the database behind it, and the doors it opens.",
      why: "Payroll and site access both depend on these records being right.",
      did: [
        "Look after the biometric attendance web application and its SQL database",
        "Manage the door access controller",
        "Matched devices in the database so attendance could link to the HR platform"
      ],
      tools: ["eSSL", "SQL", "Access control"]
    },
    {
      id: "ai-policy", name: "AI usage policy", area: "Governance", status: "Ongoing",
      art: "gate", color: "chromate",
      line: "Setting the rules for using AI at work in a company that handles sensitive data.",
      why: "People will use AI tools either way. Clear rules let them do it without company data leaking out.",
      did: [
        "Responsible for the usage policy and data protection as an AI assistant is introduced",
        "Putting confidential aerospace data first when deciding what is allowed"
      ],
      tools: ["AI governance", "Data protection"]
    },
    {
      id: "book", name: "Little Hearts, Wise Tales", area: "Personal project", status: "Coming soon",
      art: "book", color: "oxide",
      line: "A children's story book, with a website to go with it. Not out yet.",
      why: "Every story ends with a Little Lesson, and readers are invited to share what they did after it.",
      did: [
        "Preparing the English ebook for Amazon Kindle",
        "Working on a website with a welcome in English and Kannada"
      ],
      tools: ["Publishing", "Web"],
      link: "https://www.instagram.com/ragalekhabooks", linkText: "@ragalekhabooks on Instagram"
    }
  ],

  skills: [
    { name: "Microsoft", text: "Microsoft 365, Exchange, Purview, Entra ID, Azure DevOps, Active Directory and Group Policy." },
    { name: "Servers and backup", text: "Windows Server 2025, Hyper-V, HP ProLiant, QNAP storage, Acronis backup and disaster recovery." },
    { name: "Network and voice", text: "Sophos Firewall, MikroTik, Grandstream switches, access points and UCM phone system." },
    { name: "Security", text: "EDR, XDR, MDR, email security, ZTNA, DNS protection, phishing campaigns, ISO 27001 and CIS benchmarks." },
    { name: "Business applications", text: "SAP S/4HANA (purchase requisitions, manual reservations, IT vendor master), RevoDocs document management, ManageEngine Endpoint Central and OpManager Plus." },
    { name: "Site systems", text: "Biometric attendance, door access, CCTV and Pickcel digital signage." },
    { name: "Support and building", text: "Daily IT support, SQL, PowerShell and internal web apps built with AI-assisted coding." }
  ]
};
