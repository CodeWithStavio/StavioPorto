import {
  SiTypescript,
  SiJavascript,
  SiOpenjdk,
  SiCplusplus,
  SiRedux,
  SiTailwindcss,
  SiInertia,
  SiVite,
  SiFramer,
  SiExpress,
  SiPrisma,
  SiFlask,
  SiMongodb,
  SiRedis,
  SiDocker,
  SiGit,
  SiTensorflow,
  SiScikitlearn,
  SiHuggingface,
  SiJsonwebtokens,
  SiClaude,
  SiModelcontextprotocol,
  SiAppstore,
  SiGoogleplay,
} from 'react-icons/si'
import {
  LuDatabase,
  LuHardDrive,
  LuBoxes,
  LuMonitorCheck,
  LuTerminal,
  LuKeyRound,
  LuShieldCheck,
  LuBraces,
  LuBrainCircuit,
} from 'react-icons/lu'
import ToolList, { type Marks } from '@/components/ToolList'
import { projects } from '@/constants'

const examples: Record<string, string> = {
  'React Native': 'rings',
  Expo: 'head2toes',
  'Next.js': 'fuse',
  NestJS: 'ee-institution',
  'Node.js': 'fuse',
  PostgreSQL: 'wave',
  Python: 'fuse',
  PyTorch: 'wave',
}

const caseLinks = Object.fromEntries(
  Object.entries(examples).map(([tool, slug]) => {
    const project = projects.find((item) => item.slug === slug)!
    return [tool, { href: '/work/' + slug + '#notes', label: tool + ' in ' + project.title }]
  }),
)

// Keep the additional icon paths on the server, outside the homepage bundle.
const marks: Marks = {
  TypeScript: [SiTypescript, '#70b8ff'],
  JavaScript: [SiJavascript, '#f7df1e'],
  Java: [SiOpenjdk, '#ffa065'],
  'C++': [SiCplusplus, '#89c5ff'],
  'Redux Toolkit': [SiRedux, '#be99ff'],
  Zustand: [LuBoxes, '#ffb882'],
  'Tailwind CSS': [SiTailwindcss, '#5dd5ff'],
  'Inertia.js': [SiInertia, '#bf9cff'],
  Vite: [SiVite, '#aa95ff'],
  'Framer Motion': [SiFramer, '#ff88ca'],
  Express: [SiExpress, '#b9d8ff'],
  Prisma: [SiPrisma, '#86caff'],
  Flask: [SiFlask, '#9bc5ea'],
  MongoDB: [SiMongodb, '#80d58a'],
  Redis: [SiRedis, '#ff7662'],
  SQL: [LuDatabase, '#9dc8ff'],
  AsyncStorage: [LuHardDrive, '#94c5ff'],
  Docker: [SiDocker, '#5db7ff'],
  Git: [SiGit, '#ff8060'],
  Playwright: [LuMonitorCheck, '#9ce6a0'],
  TensorFlow: [SiTensorflow, '#ffaf53'],
  'scikit-learn': [SiScikitlearn, '#ffc46c'],
  Transformers: [SiHuggingface, '#ffd55e'],
  'RNN / LSTM': [LuBrainCircuit, '#c4aaff'],
  JWT: [SiJsonwebtokens, '#fa91c4'],
  OAuth: [LuKeyRound, '#ffbe70'],
  'RSA / AES-GCM': [LuShieldCheck, '#8cd1ff'],
  'REST APIs': [LuBraces, '#63ccff'],
  'Claude Code': [SiClaude, '#f49a74'],
  Codex: [LuTerminal, '#8ebaff'],
  MCP: [SiModelcontextprotocol, '#cac1fd'],
  'App Store': [SiAppstore, '#76b4ff'],
  'Google Play': [SiGoogleplay, '#91dcaf'],
}

const groups = {
  Languages: ['TypeScript', 'JavaScript', 'Python', 'Java', 'C++'],
  Mobile: ['React Native', 'Expo', 'Flutter', 'NFC', 'App Store', 'Google Play'],
  Frontend: [
    'React',
    'Next.js',
    'Tailwind CSS',
    'Redux Toolkit',
    'Zustand',
    'Inertia.js',
    'Vite',
    'Framer Motion',
  ],
  Backend: [
    'Node.js',
    'NestJS',
    'Express',
    'Laravel',
    'FastAPI',
    'Flask',
    'ERPNext',
    'Frappe',
    'Prisma',
  ],
  'Data and storage': ['PostgreSQL', 'MongoDB', 'Redis', 'Firebase', 'SQL', 'AsyncStorage'],
  'APIs and security': ['REST APIs', 'WebSockets', 'OAuth', 'JWT', 'RSA / AES-GCM'],
  'Machine learning': [
    'PyTorch',
    'TensorFlow',
    'scikit-learn',
    'XGBoost',
    'Transformers',
    'RNN / LSTM',
    'Wav2Vec2',
    'XLM-RoBERTa',
    'Whisper',
  ],
  'Testing and delivery': ['Jest', 'Playwright', 'Git', 'GitHub', 'Docker', 'CI/CD'],
  'Developer tools': ['Claude Code', 'Codex', 'MCP'],
}

export default function Technologies() {
  return (
    <section className="technologies" aria-labelledby="technologies">
      <h2 id="technologies" tabIndex={-1}>
        Technologies
      </h2>
      {Object.entries(groups).map(([title, tools]) => (
        <div key={title}>
          <h3>{title}</h3>
          <ToolList tools={tools} marks={marks} links={caseLinks} />
        </div>
      ))}
    </section>
  )
}
