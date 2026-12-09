export interface MemberRaw {
  dept: string;
  pos: string;
  name: string;
  boardPos?: string;
}

export interface DeptGroupMeta {
  key: string;
  label: string;
  desc: string;
  kind?: 'board' | 'advisor' | 'eng';
  code: string;
}

export const TEAM_META = {
  name: 'RAST UC3M',
  fullTitle: 'Rally Student Team · Universidad Carlos III de Madrid',
  slogan: 'GRIP FAST, RIDE RAST.',
  motto: 'Study it. Build it. Live it.',
  founded: '2020',
  location: 'Leganés · Madrid · Spain',
  address: 'Av. Universidad 30, Leganés 28911 · ES',
  coordinates: 'N 40°19′56″ · W 3°45′52″',
  chassisCode: 'RAST-01 · BAJA SAE',
  email: 'rast.asoc@uc3m.es',
  phone: '+34 606 902 844',
  socials: [
    { label: 'Instagram', handle: '@rastuc3m', href: 'https://www.instagram.com/rastuc3m/' },
    { label: 'YouTube', handle: 'RAST UC3M', href: 'https://www.youtube.com/@rastuc3m' },
    { label: 'LinkedIn', handle: 'RAST UC3M', href: 'https://www.linkedin.com/company/rast-uc3m/' },
  ],
};

export const PACE_NOTES = [
  '2020 · LADA NIVA RESTORATION',
  '2022 · XVIII MAROC CHALLENGE',
  '2023 · BAJA SAE LAUNCH',
  '20+ UC3M ENGINEERS',
  'DESIGNED & BUILT FROM SCRATCH',
  'LEGANÉS · MADRID · ES',
  'GRIP FAST · RIDE RAST',
];

export const MILESTONES = [
  {
    year: '2020',
    morphLabel: '2020',
    subLabel: 'LADA NIVA',
    tag: 'CHAPTER 01 // ORIGIN',
    title: 'Five friends. One Lada Niva.',
    fact: 'Born at UC3M when five friends restored a classic Lada Niva driven by pure motorsport passion.',
  },
  {
    year: '2022',
    morphLabel: 'MAROC',
    subLabel: 'XVIII EDITION',
    tag: 'CHAPTER 02 // DESERT',
    title: 'XVIII Maroc Challenge.',
    fact: 'Took the restored Lada Niva to the Moroccan desert in the XVIII edition of the Maroc Challenge.',
  },
  {
    year: '2023',
    morphLabel: 'BAJA',
    subLabel: 'SAE USA',
    tag: 'CHAPTER 03 // EVOLUTION',
    title: 'Baja SAE Europe → USA.',
    fact: 'Launched a dedicated Baja SAE team aiming to become one of the first European teams to compete in the United States.',
  },
  {
    year: 'NOW',
    morphLabel: 'RAST',
    subLabel: '20+ TEAM',
    tag: 'CHAPTER 04 // SCRATCH BUILD',
    title: '20+ students. Built from scratch.',
    fact: 'Designing and manufacturing our first off-road competition vehicle from the ground up in Leganés.',
  },
];

export const POS_RANK: Record<string, number> = {
  'Team Director': 0,
  'Technical Director': 1,
  'Chief Engineer': 2,
  'Assistant Chief Engineer': 3,
  'Senior Engineer': 4,
  'Core Engineer': 5,
  'Engineering Advisor': 6,
};

export const RAW_ROSTER: MemberRaw[] = [
  { dept: 'Chassis & Ergonomics', pos: 'Core Engineer', name: 'Adrien Gilbert' },
  { dept: 'Electrical & Electronics', pos: 'Core Engineer', name: 'Albert Giurgiu' },
  { dept: 'Chassis & Ergonomics', pos: 'Senior Engineer', name: 'Alejandra Sierra Alonso' },
  {
    dept: 'Powertrain',
    pos: 'Senior Engineer',
    name: 'Alejandro Vázquez González',
    boardPos: 'Assistant Chief Engineer',
  },
  {
    dept: 'Dynamics',
    pos: 'Senior Engineer',
    name: 'Álvaro Villena Farfán',
    boardPos: 'Technical Director',
  },
  { dept: 'Dynamics', pos: 'Senior Engineer', name: 'Carlos María García' },
  { dept: 'Drivetrain & Steering', pos: 'Core Engineer', name: 'Diego Bermejo Pomar' },
  { dept: 'Powertrain', pos: 'Core Engineer', name: 'Ismael Gueye García' },
  { dept: 'Drivetrain & Steering', pos: 'Senior Engineer', name: 'Iván Gordo Expósito' },
  { dept: 'Dynamics', pos: 'Core Engineer', name: 'Jaime Martínez Landínez' },
  { dept: 'Drivetrain & Steering', pos: 'Core Engineer', name: 'Jaime Moreno Jiménez' },
  { dept: 'Powertrain', pos: 'Core Engineer', name: 'Jaime Rosillo Hernández' },
  { dept: 'Chassis & Ergonomics', pos: 'Senior Engineer', name: 'Javier Ceinos García' },
  { dept: 'Chassis & Ergonomics', pos: 'Senior Engineer', name: 'Marcos Gordo Expósito' },
  { dept: 'Electrical & Electronics', pos: 'Senior Engineer', name: 'Mateo Mialdea Valverde' },
  {
    dept: 'Drivetrain & Steering',
    pos: 'Core Engineer',
    name: 'Miguel Ángel Fernández de la Fuente de la Iglesia',
  },
  { dept: 'Dynamics', pos: 'Core Engineer', name: 'Pablo Blasco Paredes' },
  {
    dept: 'Drivetrain & Steering',
    pos: 'Senior Engineer',
    name: 'Pablo Valero Velázquez',
    boardPos: 'Chief Engineer',
  },
  { dept: 'Chassis & Ergonomics', pos: 'Core Engineer', name: 'Raphael Soliman' },
  { dept: 'Dynamics', pos: 'Core Engineer', name: 'Samuel López de Miguel' },
  { dept: 'Powertrain', pos: 'Core Engineer', name: 'Vytis Grigaliūnas Nicolas' },
  { dept: 'Board', pos: 'Team Director', name: 'Borja Ayuso Rodríguez' },
  { dept: 'Engineering Advisory', pos: 'Engineering Advisor', name: 'Manuel Mora Forcada' },
  { dept: 'Engineering Advisory', pos: 'Engineering Advisor', name: 'Alejandro Martínez García' },
  { dept: 'Engineering Advisory', pos: 'Engineering Advisor', name: 'Gabriel Simou' },
  { dept: 'Engineering Advisory', pos: 'Engineering Advisor', name: 'Miguel Pérez Lozano' },
  { dept: 'Engineering Advisory', pos: 'Engineering Advisor', name: 'Adrián del Río Moreno' },
  { dept: 'Engineering Advisory', pos: 'Engineering Advisor', name: 'Pablo Fernández Jardón Mingo' },
];

export const DEPT_GROUPS: DeptGroupMeta[] = [
  { key: 'Board', label: 'Board', desc: 'Leadership', kind: 'board', code: 'CMD-00' },
  {
    key: 'Chassis & Ergonomics',
    label: 'Chassis & Ergonomics',
    desc: 'Frame · driver cell',
    kind: 'eng',
    code: 'ENG-01',
  },
  {
    key: 'Powertrain',
    label: 'Powertrain',
    desc: 'Engine · fuel · thermal',
    kind: 'eng',
    code: 'ENG-02',
  },
  {
    key: 'Drivetrain & Steering',
    label: 'Drivetrain & Steering',
    desc: 'Gearbox · suspension · steering',
    kind: 'eng',
    code: 'ENG-03',
  },
  {
    key: 'Dynamics',
    label: 'Dynamics',
    desc: 'Handling · telemetry',
    kind: 'eng',
    code: 'ENG-04',
  },
  {
    key: 'Electrical & Electronics',
    label: 'Electrical & Electronics',
    desc: 'Wiring · control · data',
    kind: 'eng',
    code: 'ENG-05',
  },
  {
    key: 'Engineering Advisory',
    label: 'Engineering Advisory',
    desc: 'Mentorship · alumni',
    kind: 'advisor',
    code: 'ADV-06',
  },
];

export interface RosterCard {
  name: string;
  pos: string;
  deptLabel: string;
  kind: 'board' | 'advisor' | 'eng';
  dual: boolean;
}

export function getCardsForDept(groupKey: string): RosterCard[] {
  if (groupKey === 'Board') {
    return RAW_ROSTER.filter((m) => m.dept === 'Board' || m.boardPos)
      .map((m) => ({
        name: m.name,
        pos: m.dept === 'Board' ? m.pos : m.boardPos!,
        deptLabel: 'Board',
        kind: 'board' as const,
        dual: !!m.boardPos,
      }))
      .sort((a, b) => POS_RANK[a.pos] - POS_RANK[b.pos] || a.name.localeCompare(b.name));
  }
  return RAW_ROSTER.filter((m) => m.dept === groupKey)
    .map((m) => ({
      name: m.name,
      pos: m.pos,
      deptLabel: groupKey,
      kind: groupKey === 'Engineering Advisory' ? ('advisor' as const) : ('eng' as const),
      dual: !!m.boardPos,
    }))
    .sort((a, b) => POS_RANK[a.pos] - POS_RANK[b.pos] || a.name.localeCompare(b.name));
}

export const SPONSOR_TIERS = [
  {
    id: 'gold',
    tierName: 'Title & Gold',
    tierNameEs: 'Principal & Oro',
    badgeColor: '#E6C85C',
    placement: 'Front Nose · Roof Plate · Team Race Suits',
    placementEs: 'Morro Frontal · Placa Techo · Monos del Equipo',
    perks: [
      'Primary livery placement on the Baja SAE competition vehicle',
      'Co-branded UC3M campus & trackside activations',
      'Direct recruiting access to 20+ UC3M engineering students',
    ],
    perksEs: [
      'Visibilidad principal en el coche de competición Baja SAE',
      'Activaciones conjuntas en el campus UC3M y en circuito',
      'Acceso directo de talento a más de 20 estudiantes de ingeniería',
    ],
  },
  {
    id: 'silver',
    tierName: 'Technical & Silver',
    tierNameEs: 'Técnico & Plata',
    badgeColor: '#BFC4C5',
    placement: 'Side Panels · Engine Shroud · Pit Wall',
    placementEs: 'Laterales · Cubre Motor · Muro de Boxes',
    perks: [
      'Side-pod livery & hardware / material co-engineering showcase',
      'Real off-road endurance validation on our scratch-built chassis',
      'Workshop rollout & test-day invitations in Leganés',
    ],
    perksEs: [
      'Presencia lateral y escaparate de co-ingeniería en materiales y piezas',
      'Validación real off-road sobre nuestro chasis fabricado desde cero',
      'Invitación a presentación en taller y jornadas de test en Leganés',
    ],
  },
  {
    id: 'bronze',
    tierName: 'Supporter & Bronze',
    tierNameEs: 'Colaborador & Bronce',
    badgeColor: '#B07A4B',
    placement: 'Rear Wing Endplates · Roll Cage · Dossier',
    placementEs: 'Aletas Traseras · Jaula · Dossier Oficial',
    perks: [
      'Official partner mark on vehicle & digital channels',
      'Backing fabrication, tooling & US Baja SAE logistics',
      'Official student association sponsorship documentation',
    ],
    perksEs: [
      'Logo oficial de colaborador en el vehículo y canales digitales',
      'Apoyo directo a fabricación, utillaje y logística para EE. UU.',
      'Documentación oficial de patrocinio de asociación estudiantil',
    ],
  },
];

export const DEPT_LABELS_ES: Record<string, { label: string; desc: string }> = {
  Board: { label: 'Dirección', desc: 'Liderazgo técnico' },
  Powertrain: { label: 'Powertrain', desc: 'Motor · combustible · térmica' },
  'Chassis & Ergonomics': { label: 'Chasis y Ergonomía', desc: 'Chasis · habitáculo' },
  'Drivetrain & Steering': { label: 'Transmisión y Dirección', desc: 'Caja · suspensión · dirección' },
  Dynamics: { label: 'Dinámica', desc: 'Comportamiento · telemetría' },
  'Electrical & Electronics': { label: 'Eléctrica y Electrónica', desc: 'Cableado · control · datos' },
  'Engineering Advisory': { label: 'Asesoría de Ingeniería', desc: 'Mentoría · alumni' },
};
