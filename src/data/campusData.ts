export type ClubRoute = 'overview' | 'ai-club' | 'comp-intel' | 'cultural';

export interface CampusEvent {
  id: string;
  club: ClubRoute;
  dateLabel: string;
  title: string;
  description: string;
  venue: string;
  status: 'Open' | 'Waitlist';
  capacity: number;
  registered: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  summary: string;
  tags: string[];
  image: string;
  imageAlt: string;
  leads: string;
  semester: string;
  architecture: string;
  highlights: string[];
  repoSlug: string;
  demoSchedule: string;
}

export interface ChatMessage {
  id: string;
  author: string;
  role: 'leader' | 'member';
  roleLabel: string;
  timestamp: string;
  text: string;
  isUserPosted?: boolean;
}

export interface ClubConfig {
  id: Exclude<ClubRoute, 'overview'>;
  name: string;
  shortName: string;
  codePrefix: string;
  initialSessionName: string;
  initialSessionCode: string;
  initialCheckInCount: number;
  csvFilename: string;
  deskSubtitle: string;
  initialMessages: ChatMessage[];
}

export interface AttendeeRecord {
  name: string;
  email: string;
  major: string;
  checkedInAt: string;
}

export const IMAGES = {
  visionRover: '/src/assets/images/ai_vision_rover_1798471290552.jpg',
  syllabusGraph: '/src/assets/images/ai_syllabus_graph_1798471291895.jpg',
  droneSwarm: '/src/assets/images/ai_drone_swarm_1798471292569.jpg',
  campusCommons: '/src/assets/images/campus_hero_commons_1798471292340.jpg',
  compIntelCluster: '/src/assets/images/comp_intel_cluster_1798471292780.jpg',
  culturalStage: '/src/assets/images/cultural_event_stage_1798471293099.jpg',
};

export const AI_CLUB_PROJECTS: ProjectItem[] = [
  {
    id: 'quadnav-rover',
    title: 'QuadNav Vision Rover',
    summary:
      'Sidewalk obstacle detection and autonomous campus delivery prototype trained on 14k campus frames.',
    tags: ['PyTorch', 'YOLOv8'],
    image: IMAGES.visionRover,
    imageAlt: 'Campus rover running real-time computer vision on a lab workbench',
    leads: 'Maya Lin, Devon Patel, Hannah Kim',
    semester: 'Spring 2026',
    architecture:
      'Fine-tuned YOLOv8n quantized to TensorRT running at 38 FPS on an onboard Jetson Orin Nano, fused with 2D LiDAR occupancy grids via ROS 2 Nav2.',
    highlights: [
      '14,200 annotated campus walkway frames covering rain, dusk, and bike traffic',
      '96.4% obstacle recall within a 6-meter braking envelope',
      'Open-sourced CAD mounts and calibration scripts for student teams',
    ],
    repoSlug: 'campuspulse-ai/quadnav-vision-rover',
    demoSchedule: 'Wednesdays at 18:30 · Engineering 204 Courtyard',
  },
  {
    id: 'syllabusgraph-tutor',
    title: 'SyllabusGraph Tutor',
    summary:
      'Retrieval-augmented study assistant indexing lecture slides and past exam rubrics for 18 STEM courses.',
    tags: ['RAG', 'TypeScript'],
    image: IMAGES.syllabusGraph,
    imageAlt: 'Student laptop displaying neural network graph visualization in AI lab',
    leads: 'Jordan Park, Priya Nair, Samira Haddad',
    semester: 'Spring 2026',
    architecture:
      'Hybrid BM25 and dense vector retrieval paired with a prerequisite knowledge graph linking concepts across 1,400+ lecture decks and rubric PDFs.',
    highlights: [
      'Grounded citations jump directly to exact lecture slide numbers',
      'Interactive concept graph highlights weak prerequisite links before midterms',
      'Adopted by 620+ students across CS, Math, and Electrical Engineering',
    ],
    repoSlug: 'campuspulse-ai/syllabusgraph-tutor',
    demoSchedule: 'Office Hours · Thursdays 17:00 · Library Commons B2',
  },
  {
    id: 'swarmsim-drones',
    title: 'SwarmSim Micro-Drones',
    summary:
      'Decentralized collision-avoidance policy learned in simulation and transferred to three indoor quadcopters.',
    tags: ['RL', 'ROS 2'],
    image: IMAGES.droneSwarm,
    imageAlt: 'Autonomous micro-drone hovering inside an indoor engineering atrium',
    leads: 'Elena Alvarez, Marcus Chen, Noah Wright',
    semester: 'Spring 2026',
    architecture:
      'Multi-agent PPO policy trained inside parallelized Isaac Sim arenas with domain randomization, deployed over ultra-wideband positioning to Crazyflie micro-drones.',
    highlights: [
      'Zero inter-drone collisions across 120 live indoor formation trials',
      'Onboard inference loop completes in under 4.2 ms per step',
      'Live telemetry viewer streams position trajectories over local Wi-Fi',
    ],
    repoSlug: 'campuspulse-ai/swarmsim-micro-drones',
    demoSchedule: 'Fridays at 16:00 · Robotics Atrium Netted Cage',
  },
];

export const CAMPUS_EVENTS: CampusEvent[] = [
  {
    id: 'campusagents-24h',
    club: 'ai-club',
    dateLabel: 'FEB 14–15',
    title: 'CampusAgents 24h Hack',
    description:
      'Build multi-step campus utility agents. Teams of 2–4 compete for $4,500 in compute and hardware prizes.',
    venue: 'Student Union Ballroom',
    status: 'Open',
    capacity: 160,
    registered: 118,
  },
  {
    id: 'edge-vision-sprint',
    club: 'ai-club',
    dateLabel: 'MAR 08',
    title: 'Edge Vision Sprint',
    description:
      'Deploy real-time computer vision models onto Jetson Nano boards provided at the lab check-in desk.',
    venue: 'Robotics Atrium',
    status: 'Waitlist',
    capacity: 60,
    registered: 60,
  },
  {
    id: 'ai-civic-good',
    club: 'ai-club',
    dateLabel: 'APR 18–20',
    title: 'AI for Civic Good',
    description:
      'Cross-department hackathon partnering with Accessibility Services and Campus Sustainability teams.',
    venue: 'Innovation Hub',
    status: 'Open',
    capacity: 120,
    registered: 74,
  },
  {
    id: 'ci-transformer-reading',
    club: 'comp-intel',
    dateLabel: 'FEB 20',
    title: 'Mechanistic Interpretability Lab',
    description:
      'Hands-on paper walkthrough reproducing sparse autoencoder circuits on small language models.',
    venue: 'Math Sciences 312',
    status: 'Open',
    capacity: 48,
    registered: 36,
  },
  {
    id: 'ci-gpu-scaling',
    club: 'comp-intel',
    dateLabel: 'MAR 19',
    title: 'Distributed Training Colloquium',
    description:
      'Benchmarking FSDP and tensor parallelism on the campus A100 research node with faculty guests.',
    venue: 'Computing Hall 108',
    status: 'Open',
    capacity: 80,
    registered: 52,
  },
  {
    id: 'ci-neurips-prep',
    club: 'comp-intel',
    dateLabel: 'APR 24',
    title: 'Spring Research Poster Review',
    description:
      'Mock peer-review session for undergraduate and graduate authors preparing fall conference submissions.',
    venue: 'Engineering Commons',
    status: 'Waitlist',
    capacity: 50,
    registered: 50,
  },
  {
    id: 'cultural-acoustic-night',
    club: 'cultural',
    dateLabel: 'FEB 28',
    title: 'Unplugged Courtyard Sessions',
    description:
      'Evening acoustic sets featuring six student ensembles, campus poets, and warm tea at dusk.',
    venue: 'West Auditorium',
    status: 'Open',
    capacity: 220,
    registered: 164,
  },
  {
    id: 'cultural-lantern-fest',
    club: 'cultural',
    dateLabel: 'MAR 27',
    title: 'Spring Lantern & Food Market',
    description:
      'Celebrating 14 international student associations with regional street food booths and live dance showcases.',
    venue: 'Founders Quad',
    status: 'Open',
    capacity: 500,
    registered: 382,
  },
  {
    id: 'cultural-film-night',
    club: 'cultural',
    dateLabel: 'APR 11',
    title: 'Student Short Film Premiere',
    description:
      'Annual juried screening of 12 original student shorts followed by a director Q&A and reception.',
    venue: 'Media Arts Theater',
    status: 'Waitlist',
    capacity: 150,
    registered: 150,
  },
];

export const CLUB_CONFIGS: Record<Exclude<ClubRoute, 'overview'>, ClubConfig> = {
  'ai-club': {
    id: 'ai-club',
    name: 'AI Club',
    shortName: 'AI',
    codePrefix: 'CP-AI',
    initialSessionName: 'Wednesday Build Night · RAG Agents',
    initialSessionCode: 'CP-AI-409',
    initialCheckInCount: 54,
    csvFilename: 'ai-club-attendance.csv',
    deskSubtitle: 'AI Club Check-In Desk',
    initialMessages: [
      {
        id: 'ai-msg-1',
        author: 'Maya Lin (President)',
        role: 'leader',
        roleLabel: 'Announcement',
        timestamp: '18:05',
        text: "Pizza is outside Engineering 204! Scan the QR code above to unlock tonight's GPU cluster credits.",
      },
      {
        id: 'ai-msg-2',
        author: 'Jordan Park',
        role: 'member',
        roleLabel: 'Member',
        timestamp: '18:08',
        text: 'Looking for one backend teammate for CampusAgents 24h Hack—DM if you know FastAPI!',
      },
    ],
  },
  'comp-intel': {
    id: 'comp-intel',
    name: 'Computational Intelligence',
    shortName: 'CI',
    codePrefix: 'CP-CI',
    initialSessionName: 'Thursday Reading Group · Sparse Autoencoders',
    initialSessionCode: 'CP-CI-218',
    initialCheckInCount: 38,
    csvFilename: 'comp-intel-attendance.csv',
    deskSubtitle: 'Research Seminar Check-In Desk',
    initialMessages: [
      {
        id: 'ci-msg-1',
        author: 'Dr. Ethan Brooks (Advisor)',
        role: 'leader',
        roleLabel: 'Announcement',
        timestamp: '16:12',
        text: 'Starter Colab notebooks and synthetic benchmark datasets are pinned for tonight in Room 312.',
      },
      {
        id: 'ci-msg-2',
        author: 'Priya Nair',
        role: 'member',
        roleLabel: 'Member',
        timestamp: '16:19',
        text: 'Anyone interested in co-authoring a reproduction note on activation patching before April?',
      },
    ],
  },
  cultural: {
    id: 'cultural',
    name: 'Cultural Events',
    shortName: 'CE',
    codePrefix: 'CP-CE',
    initialSessionName: 'Unplugged Courtyard · Door Check-In',
    initialSessionCode: 'CP-CE-512',
    initialCheckInCount: 92,
    csvFilename: 'cultural-events-attendance.csv',
    deskSubtitle: 'Venue Gate Check-In Desk',
    initialMessages: [
      {
        id: 'ce-msg-1',
        author: 'Sofia Morales (Director)',
        role: 'leader',
        roleLabel: 'Announcement',
        timestamp: '19:02',
        text: 'Doors at West Auditorium open at 19:15. Volunteer hosts please scan the gate QR for shift credit.',
      },
      {
        id: 'ce-msg-2',
        author: 'Liam Okafor',
        role: 'member',
        roleLabel: 'Member',
        timestamp: '19:10',
        text: 'Acoustic soundcheck just wrapped—front-row seats on the east side still have plenty of space!',
      },
    ],
  },
};

export const COMP_INTEL_PAPERS = [
  {
    id: 'p1',
    title: 'Scaling Monosemantic Features in Compact Student Transformers',
    authors: 'R. Mehta, P. Nair, E. Brooks',
    venue: 'Campus CI Journal · Feb 2026',
    abstract:
      'Evaluating dictionary learning stability on 125M-parameter checkpoints trained solely on open academic corpora.',
  },
  {
    id: 'p2',
    title: 'Low-Precision Quantization Tradeoffs for Edge Agricultural Drones',
    authors: 'T. Alvarez, H. Kim',
    venue: 'Midwest Robotics Workshop · Jan 2026',
    abstract:
      'Comparing INT4 and FP8 post-training calibration under harsh outdoor lighting variations.',
  },
  {
    id: 'p3',
    title: 'Fair Scheduling Heuristics for Shared University GPU Queues',
    authors: 'S. Haddad, D. Patel',
    venue: 'Systems Research Note · Dec 2025',
    abstract:
      'Adaptive backfill algorithm cutting median undergraduate job wait times by 41% during finals week.',
  },
];

export const CULTURAL_HIGHLIGHTS = [
  {
    id: 'c1',
    title: '14 Student Associations',
    detail: 'Partnering across music, film, culinary, and international societies for monthly showcases.',
  },
  {
    id: 'c2',
    title: 'Zero-Line QR Entry',
    detail: 'Fast venue check-ins keep lobby queues under 45 seconds even for 500-guest auditorium nights.',
  },
  {
    id: 'c3',
    title: 'Volunteer Shift Tracking',
    detail: 'Instant CSV attendance logs export clean credit sheets for stage crew, photographers, and hosts.',
  },
];

const FIRST_NAMES = [
  'Maya', 'Jordan', 'Elena', 'Marcus', 'Priya', 'Devon', 'Hannah', 'Noah',
  'Sofia', 'Liam', 'Aarav', 'Chloe', 'Mateo', 'Grace', 'Lucas', 'Amara',
  'Daniel', 'Zoe', 'Ethan', 'Nadia', 'Oliver', 'Keiko', 'Caleb', 'Tessa',
];
const LAST_NAMES = [
  'Lin', 'Park', 'Alvarez', 'Chen', 'Nair', 'Patel', 'Kim', 'Wright',
  'Morales', 'Okafor', 'Sharma', 'Bennett', 'Silva', 'Haddad', 'Brooks', 'Rivera',
];
const MAJORS = [
  'Computer Science',
  'Data Science',
  'Electrical Engineering',
  'Robotics',
  'Applied Mathematics',
  'Cognitive Science',
  'Media Arts',
  'Mechanical Engineering',
];

export function generateAttendeeRows(count: number): AttendeeRecord[] {
  const rows: AttendeeRecord[] = [];
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 7 + Math.floor(i / FIRST_NAMES.length)) % LAST_NAMES.length];
    const major = MAJORS[i % MAJORS.length];
    const hour = 17 + Math.floor(i / 60);
    const min = String((i * 3) % 60).padStart(2, '0');
    const suffix = i >= FIRST_NAMES.length ? i : '';
    rows.push({
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${suffix}@university.edu`,
      major,
      checkedInAt: `${String(hour % 24).padStart(2, '0')}:${min}`,
    });
  }
  return rows;
}
