import Link from 'next/link'
import { Arrow } from './Shared'
import type { CSSProperties } from 'react'
import type { IconType } from 'react-icons'
import {
  SiAndroid,
  SiApple,
  SiErpnext,
  SiExpo,
  SiFastapi,
  SiFirebase,
  SiFlutter,
  SiFrappe,
  SiGithub,
  SiGoogle,
  SiJest,
  SiLaravel,
  SiNestjs,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiPytorch,
  SiReact,
} from 'react-icons/si'
import {
  LuAudioLines,
  LuBraces,
  LuCable,
  LuChartNoAxesCombined,
  LuCreditCard,
  LuFileSpreadsheet,
  LuLanguages,
  LuMic,
  LuNetwork,
  LuNfc,
  LuPackageSearch,
  LuRadioTower,
  LuServer,
  LuWorkflow,
} from 'react-icons/lu'

export type Marks = Record<string, [IconType, string]>

const icons: Marks = {
  'React Native': [SiReact, '#61dafb'],
  React: [SiReact, '#61dafb'],
  Expo: [SiExpo, '#b9b5ff'],
  NestJS: [SiNestjs, '#ff6185'],
  PostgreSQL: [SiPostgresql, '#79beff'],
  PyTorch: [SiPytorch, '#ff795a'],
  Python: [SiPython, '#ffda62'],
  'Node.js': [SiNodedotjs, '#8ed86c'],
  'Next.js': [SiNextdotjs, '#b4c9ff'],
  APIs: [LuBraces, '#7ccaff'],
  NFC: [LuNfc, '#9aabff'],
  'CI/CD': [LuWorkflow, '#caa6ff'],
  'API integration': [LuCable, '#63ccff'],
  'Order tracking': [LuPackageSearch, '#ffad64'],
  'CSV exports': [LuFileSpreadsheet, '#90d09f'],
  GitHub: [SiGithub, '#c2a6ff'],
  Telr: [LuCreditCard, '#ffbe70'],
  'Apple sign-in': [SiApple, '#c5d9f1'],
  'Google sign-in': [SiGoogle, '#82b1ff'],
  'Self-hosted runners': [LuServer, '#b0acff'],
  iOS: [SiApple, '#bdc6df'],
  Android: [SiAndroid, '#a0d85a'],
  Wav2Vec2: [LuAudioLines, '#ad9eff'],
  'XLM-RoBERTa': [LuLanguages, '#fca478'],
  Whisper: [LuMic, '#88c6ff'],
  Flutter: [SiFlutter, '#64c7ff'],
  FastAPI: [SiFastapi, '#63dccc'],
  XGBoost: [LuChartNoAxesCombined, '#ffac63'],
  ERPNext: [SiErpnext, '#82b4ff'],
  Frappe: [SiFrappe, '#82b4ff'],
  IoT: [LuRadioTower, '#71c6fd'],
  WebSockets: [LuNetwork, '#c5a8ff'],
  Firebase: [SiFirebase, '#ffb945'],
  Laravel: [SiLaravel, '#ff715f'],
  Jest: [SiJest, '#ff92a7'],
}

export function toolMark(tool: string, marks?: Marks) {
  const [Icon, color] = marks?.[tool] ?? icons[tool] ?? [LuBraces, 'var(--accent)']
  return { Icon, style: { '--tool-color': color } as CSSProperties }
}

export default function ToolList({
  tools,
  marks,
  links,
}: {
  tools: string[]
  marks?: Marks
  links?: Record<string, { href: string; label: string }>
}) {
  return (
    <ul className="tool-list" aria-label="Technologies and tools" role="list">
      {tools.map((tool) => {
        const { Icon, style } = toolMark(tool, marks)
        const link = links?.[tool]
        if (link) {
          return (
            <li key={tool} style={style}>
              <Link href={link.href} aria-label={link.label} className="brand-link" prefetch={false}>
                <Icon className="tech-mark" aria-hidden="true" focusable="false" />
                <span>{tool}</span>
                <Arrow />
              </Link>
            </li>
          )
        }
        return (
          <li key={tool} style={style}>
            <Icon aria-hidden="true" focusable="false" />
            <span>{tool}</span>
          </li>
        )
      })}
    </ul>
  )
}
