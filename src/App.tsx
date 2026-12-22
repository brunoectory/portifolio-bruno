import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Lenis from 'lenis'
import { config } from './config'

type EffectLevel = 'leve' | 'equilibrado' | 'fora-da-casinha'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** View Transition suave entre estados (tema/nível), com fallback instantâneo. */
function withViewTransition(update: () => void, enabled: boolean) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => void }
  if (enabled && !prefersReducedMotion() && doc.startViewTransition) {
    doc.startViewTransition(() => flushSync(update))
  } else {
    update()
  }
}

/**
 * Título revelado por máscara, palavra a palavra (linha a linha no fluxo natural):
 * cada palavra sobe por trás de um recorte quando a seção entra na tela.
 */
function MaskedTitle({
  segments,
  className = '',
  as: Tag = 'h2',
}: {
  segments: { text: string; grad?: boolean; cool?: boolean }[]
  className?: string
  as?: 'h2' | 'h3'
}) {
  let wordIndex = 0
  return (
    <Tag className={`mask-title ${className}`} aria-label={segments.map((s) => s.text).join(' ')}>
      {segments.map((seg, si) => (
        <span key={si} aria-hidden="true">
          {seg.text.split(' ').filter(Boolean).map((word) => (
            <span key={wordIndex} className="mask-word">
              <span
                className={seg.grad ? 'grad-text' : seg.cool ? 'cool-text' : undefined}
                style={{ ['--wi' as string]: wordIndex++ }}
              >
                {word}
              </span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  )
}

/* ---------- utilidades ---------- */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visible')),
      { threshold: 0.15 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/** Progresso 0..1 de uma seção alta enquanto ela passa pela tela (scroll storytelling). */
function useScrollProgress(ref: React.RefObject<HTMLElement | null>) {
  const [p, setP] = useState(0)
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = ref.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const total = el.offsetHeight - window.innerHeight
        setP(total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [ref])
  return p
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/* ---------- dados (só demo fictícia) ---------- */
const projects = [
  {
    id: 'compara', num: '01', tag: 'Site + painel', title: 'Compara Preços Já',
    headline: 'Um site que apresenta e vende',
    text: 'Vitrine de ofertas com busca, página de produto e painel de gestão com visual de vidro. Site rápido no celular, feito para o cliente achar, comparar e clicar.',
    points: ['Home e painel no mesmo visual', 'Busca que entende o que a pessoa procura', 'Oferta do dia com preço claro'],
    mock: 'site',
  },
  {
    id: 'prospeccao', num: '02', tag: 'Sistema sob medida', title: 'Central de Leads',
    headline: 'Leads chegando organizados',
    text: 'Sistema que encontra empresas do nicho, classifica por score de calor e organiza num funil pronto para abordagem no WhatsApp. Veja o vídeo demo abaixo — dados fictícios.',
    points: ['Score de calor: quem abordar primeiro', 'Funil visual por frente da empresa', 'Mensagem pronta para cada lead'],
    mock: 'leads',
  },
  {
    id: 'jarvis', num: '03', tag: 'Assistente de voz', title: 'Jarvis',
    headline: 'Um assistente que escuta e responde',
    text: 'Assistente de voz com visual de HUD futurista: você fala, ele entende, confirma e executa — agenda, rota e lembretes sem tirar a mão do volante.',
    points: ['Comando de voz com confirmação', 'Visual HUD que reage à sua fala', 'Contexto: agenda, rota e clima'],
    mock: 'jarvis',
  },
  {
    id: 'devalerta', num: '04', tag: 'Automação', title: 'DevAlerta',
    headline: 'Um sistema que vigia por você',
    text: 'Monitor que avisa no WhatsApp quando um site cai, volta ou apresenta erro. Sua empresa fica sabendo antes do cliente reclamar.',
    points: ['Alertas em tempo real', 'Histórico de quedas e retornos', 'Tranquilidade para o dono'],
    mock: 'alert',
  },
] as const

/*
 * Conceitos demonstrativos: NÃO são produtos reais nem clientes.
 * Marca e dados fictícios, criados só para mostrar o que dá para construir.
 * Ficam em seção separada, depois dos produtos reais.
 */
const concepts = [
  {
    id: 'flui-crm',
    tag: 'Conceito demonstrativo · dados fictícios',
    title: 'Flui CRM',
    headline: 'Um CRM que se move como líquido',
    text: 'Conceito de CRM para pequena empresa em Soft UI líquida: os widgets derretem, se dividem e voltam com efeito mola. Funil de vendas que arrasta, clientes, tarefas, agenda e relatórios — navegue na demonstração e sinta como o seu sistema pode ser.',
    points: [
      'Funil de vendas com cards que arrastam',
      'Dashboard, clientes, tarefas e agenda',
      'Microinterações vivas em cada tela',
    ],
    demoUrl: 'https://muse.ai/s/prototipo-crm-liquid-hz78xwxyxbc9hd/Y_hEKNYXm6nWe74-sQESc1YlS5mdTKFRhJ8lHiHApFg',
    mock: 'crm',
  },
  {
    id: 'odontologia-sua-marca',
    tag: 'Conceito demonstrativo · dados fictícios',
    title: 'Odontologia · Sua Marca aqui',
    headline: 'Sua clínica, do seu jeito',
    text: 'Conceito de site para clínica odontológica em Soft UI líquida: montamos com a sua marca, suas cores e seus tratamentos — do jeito que você quiser. Hero calmo, especialidades que derretem e agendamento pelo WhatsApp para o paciente se imaginar no seu consultório.',
    points: [
      'Orbe de respiração e especialidades líquidas',
      'Antes/depois de clareamento arrastável',
      'Agendamento e cartão digital pelo WhatsApp',
    ],
    demoUrl: 'https://muse.ai/s/prototipo-odontologia-liquid-xrxn78xxjxsqbfxv/g6pNw4sWkhVq3dwa3I8meVKqifepBTe0WgacGLGRo6c',
    mock: 'odontologia',
  },
  {
    id: 'barbearia-sua-marca',
    tag: 'Conceito demonstrativo · dados fictícios',
    title: 'Barbearia · Sua Marca aqui',
    headline: 'Sua barbearia, do seu jeito',
    text: 'Conceito de site para barbearia em grafite e cobre com Liquid Glass: montamos com a sua marca, suas cores e seus serviços — com a cara que você desejar. Serviços que abrem, galeria de cortes e agendamento pelo WhatsApp para o cliente já chegar com horário marcado.',
    points: [
      'Corte, barba e combo em cards vivos',
      'Galeria de cortes e clube de assinatura',
      'Agendamento e cartão digital pelo WhatsApp',
    ],
    demoUrl: 'https://muse.ai/s/prototipo-barbearia-sua-marca-aqui-xuxl78xxxfxpxpxexh4/OSMMROhv_oOx-5Vrzduc4LuwoL9VJlbreja9RxEzSgI',
    mock: 'barbearia',
  },
  {
    id: 'academia-sua-marca',
    tag: 'Conceito demonstrativo · dados fictícios',
    title: 'Academia · Sua Marca aqui',
    headline: 'Sua academia, sob controle',
    text: 'Conceito de sistema de gestão para academia em areia fina, verde pinho e abóbora viva com vidro estilo Apple: dashboard com gráficos, alunos, planos, professores e relatórios num lugar só — montamos com a sua marca para você enxergar a operação inteira sem planilha.',
    points: [
      'Dashboard com gráficos e alertas de vencimento',
      'Alunos, planos e matrículas organizados',
      'Visão do professor e relatórios da operação',
    ],
    demoUrl: 'https://muse.ai/s/prototipo-academia-sua-marca-aqui-rl7azxa8xxximxz/GEOesubJvbpxtqMYwLWpy0o2OuhabgMoBmc33e_TU2I',
    mock: 'academia',
  },
] as const

const services = [
  {
    id: 'site', icon: '🌐', title: 'Site institucional',
    text: 'A casa da sua empresa na internet: quem você é, o que oferece, onde fica e como chamar no WhatsApp. Bonito, rápido no celular e fácil de atualizar.',
    price: config.prices.site,
  },
  {
    id: 'sistema', icon: '🧩', title: 'Sistema sob medida',
    text: 'Painel, funil, automação ou ferramenta interna feita para o seu processo — não o contrário. Você aprova o protótipo antes de eu construir.',
    price: config.prices.sistema,
  },
  {
    id: 'manutencao', icon: '🛡️', title: 'Manutenção mensal',
    text: 'Atualizações, backup, pequenos ajustes e alguém para chamar quando precisar. Seu site/sistema cuidado todo mês, sem dor de cabeça.',
    price: config.prices.manutencao,
  },
] as const

const levels = [
  { id: 'leve', label: 'Leve', text: 'Visual limpo e animações discretas. Abre voando em qualquer celular — ideal para quem vende pelo WhatsApp.' },
  { id: 'equilibrado', label: 'Equilibrado', text: 'Beleza e velocidade em equilíbrio: animações suaves, imagens otimizadas e carregamento rápido. O ponto certo para a maioria.' },
  { id: 'fora-da-casinha', label: 'Fora da casinha', text: 'Scroll que monta a cena, peças voando, efeito uau — igual a esta página. Impacto máximo, com o aviso honesto: animação pesada pode deixar o site mais lento em celular fraco.' },
] as const

/* ---------- mockups em CSS (sem imagem de terceiro) ---------- */
function Mock({ kind }: { kind: string }) {
  const bar = (w: string, c = 'rgba(94,180,255,.5)') => (
    <div style={{ width: w, height: 10, borderRadius: 99, background: c }} />
  )
  return (
    <div className="glass rounded-3xl p-5 floaty" style={{ ['--tilt' as string]: '-1.5deg' }} aria-hidden="true">
      <div className="flex gap-2 mb-4">
        <span className="w-3 h-3 rounded-full" style={{ background: '#ff7a18' }} />
        <span className="w-3 h-3 rounded-full" style={{ background: '#ffd21f' }} />
        <span className="w-3 h-3 rounded-full" style={{ background: '#22d3ee' }} />
      </div>
      {kind === 'site' && (
        <div className="space-y-3">
          {bar('55%', 'linear-gradient(90deg,#ff7a18,#ffd21f)')}
          {bar('85%')}{bar('70%')}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass glass-strong rounded-2xl p-3 space-y-2">
                <div className="h-10 rounded-xl" style={{ background: `linear-gradient(135deg, ${i === 1 ? '#2f8bff,#22d3ee' : '#ff7a18,#ffd21f'})` }} />
                {bar('80%')}{bar('50%', 'rgba(255,210,31,.8)')}
              </div>
            ))}
          </div>
        </div>
      )}
      {kind === 'leads' && (
        <div className="space-y-3">
          {[97, 84, 72].map((s) => (
            <div key={s} className="glass glass-strong rounded-2xl p-3 flex items-center gap-3">
              <span className="grad-btn rounded-full px-3 py-1 text-sm">{s}</span>
              <div className="flex-1 space-y-2">{bar('70%')}{bar('45%')}</div>
              <span aria-hidden="true">💬</span>
            </div>
          ))}
        </div>
      )}
      {kind === 'jarvis' && (
        <div className="flex flex-col items-center gap-4 py-2">
          <div className="relative grid place-items-center" style={{ width: 132, height: 132 }}>
            <span className="absolute inset-0 rounded-full" style={{ border: '2px dashed rgba(94,180,255,.55)' }} />
            <span className="absolute rounded-full" style={{ inset: 14, border: '2px solid rgba(34,211,238,.7)', borderTopColor: 'transparent', transform: 'rotate(35deg)' }} />
            <span className="absolute rounded-full" style={{ inset: 30, border: '2px solid rgba(255,122,24,.8)', borderBottomColor: 'transparent', transform: 'rotate(-25deg)' }} />
            <span className="rounded-full grid place-items-center text-3xl" style={{ width: 56, height: 56, background: 'linear-gradient(135deg,#ff7a18,#ffd21f)' }}>🎙️</span>
          </div>
          <div className="flex items-end gap-1.5 h-10">
            {[30, 55, 85, 100, 70, 95, 45, 65, 35].map((h, i) => (
              <div key={i} className="w-2.5 rounded-full" style={{ height: `${h}%`, background: i % 3 === 1 ? 'linear-gradient(180deg,#ffd21f,#ff7a18)' : 'linear-gradient(180deg,#22d3ee,#2f8bff)' }} />
            ))}
          </div>
          <p className="text-xs font-bold muted">“Jarvis, qual meu próximo compromisso?”</p>
        </div>
      )}
      {kind === 'alert' && (
        <div className="space-y-3">
          <div className="flex items-end gap-2 h-28">
            {[35, 55, 42, 70, 58, 88, 76, 100].map((h, i) => (
              <div key={i} className="flex-1 rounded-t-lg" style={{ height: `${h}%`, background: i === 7 ? 'linear-gradient(180deg,#ffd21f,#ff7a18)' : 'linear-gradient(180deg,#22d3ee,#2f8bff)' }} />
            ))}
          </div>
          {bar('60%', 'rgba(255,210,31,.85)')}
        </div>
      )}
    </div>
  )
}

/* ---------- mocks dos conceitos demonstrativos (CSS, sem imagem de terceiro) ---------- */
function ConceptMock({ kind }: { kind: string }) {
  if (kind === 'barbearia') {
    return (
      <div className="glass glass-strong concept-mock concept-mock-barber rounded-3xl p-5 floaty" style={{ ['--tilt' as string]: '1.1deg' }} aria-hidden="true">
        <div className="flex items-center justify-between gap-3 mb-4">
          <p className="font-black text-lg leading-tight">Sua Marca <span style={{ color: '#d98a4b' }}>aqui</span></p>
          <span className="barber-pole" />
        </div>
        <div className="grid grid-cols-[1.05fr_.95fr] gap-3 items-stretch">
          <div className="barber-blob">
            <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" aria-hidden="true">
              <circle cx="20" cy="46" r="7" stroke="#f3c892" strokeWidth="3.5" />
              <circle cx="20" cy="18" r="7" stroke="#f3c892" strokeWidth="3.5" />
              <path d="M25.5 41.5 52 14M25.5 22.5 52 50" stroke="#d98a4b" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="33" cy="32" r="2.6" fill="#ffd9a8" />
            </svg>
            <p className="text-xs font-black mt-2">Corte em foco</p>
          </div>
          <div className="space-y-2">
            {['Corte', 'Barba', 'Combo'].map((item, i) => (
              <div key={item} className="glass rounded-2xl px-3 py-2.5 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: ['#d98a4b', '#f3c892', '#ff7a18'][i] }} />
                <p className="text-xs font-bold leading-tight">{item}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-2 mt-5">
          {['16h', '17h', '18h'].map((hora, i) => (
            <span key={hora} className="rounded-full px-3 py-1.5 text-xs font-black"
              style={i === 2
                ? { background: 'linear-gradient(92deg,#d98a4b,#f3c892)', color: '#241407' }
                : { background: 'rgba(255,255,255,.10)', color: 'inherit' }}>
              {hora}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 mt-5">
          <p className="text-xs font-bold muted">Sex · 18h00</p>
          <span className="rounded-full px-3 py-1.5 text-xs font-black" style={{ background: 'linear-gradient(92deg,#b96a32,#f3c892)', color: '#241407' }}>
            Agendar no WhatsApp
          </span>
        </div>
      </div>
    )
  }

  if (kind === 'odontologia') {
    return (
      <div className="glass glass-strong concept-mock concept-mock-odonto rounded-3xl p-5 floaty" style={{ ['--tilt' as string]: '-1.1deg' }} aria-hidden="true">
        <div className="flex items-center justify-between gap-3 mb-4">
          <p className="font-black text-lg leading-tight">Sua Marca <span style={{ color: '#ff7a18' }}>aqui</span></p>
          <span className="concept-orb concept-orb-mint" />
        </div>
        <div className="grid grid-cols-[1.05fr_.95fr] gap-3 items-stretch">
          <div className="odonto-blob">
            <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" aria-hidden="true">
              <path d="M20 10c-7 0-12 5-12 13 0 5 2 8 3.4 12 1.2 3.6 2 8.5 2.7 13.5.5 3.8 1.2 8.5 4.4 8.5 3.8 0 3.9-6.2 5.2-10.2.8-2.4 2-4.3 4.3-4.3s3.5 1.9 4.3 4.3c1.3 4 1.4 10.2 5.2 10.2 3.2 0 3.9-4.7 4.4-8.5.7-5 1.5-9.9 2.7-13.5C46 31 48 28 48 23c0-8-5-13-12-13-3.6 0-5.2 1.8-8 1.8S23.6 10 20 10Z" fill="rgba(255,255,255,.94)" />
              <path d="M18 27c3.5 4.2 7.6 6.3 14 6.3S42.5 31.2 46 27" stroke="#5f9d8a" strokeWidth="3" strokeLinecap="round" />
              <path d="M49 7l1.2 3.8L54 12l-3.8 1.2L49 17l-1.2-3.8L44 12l3.8-1.2L49 7Z" fill="#ffb020" />
            </svg>
            <p className="text-xs font-black mt-2">Sorriso em foco</p>
          </div>
          <div className="space-y-2">
            {['Implantes', 'Clareamento', 'Alinhadores'].map((item, i) => (
              <div key={item} className="glass rounded-2xl px-3 py-2.5 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: ['#7fb7a5', '#ffb020', '#ff7a18'][i] }} />
                <p className="text-xs font-bold leading-tight">{item}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wide">
            <span style={{ color: '#9db89a' }}>Antes</span>
            <span style={{ color: '#ff7a18' }}>Depois</span>
          </div>
          <div className="odonto-slider mt-2"><span /></div>
        </div>
        <div className="flex items-center justify-between gap-3 mt-5">
          <p className="text-xs font-bold muted">Ter · manhã</p>
          <span className="rounded-full px-3 py-1.5 text-xs font-black" style={{ background: 'linear-gradient(92deg,#7fb7a5,#ffb020)', color: '#10231d' }}>
            Agendar no WhatsApp
          </span>
        </div>
      </div>
    )
  }

  if (kind === 'academia') {
    return (
      <div className="glass glass-strong concept-mock rounded-3xl p-5 floaty" style={{ ['--tilt' as string]: '-1.2deg', background: 'linear-gradient(160deg, rgba(240,230,214,.92), rgba(214,226,211,.88))', color: '#17352a' }} aria-hidden="true">
        <div className="flex items-center justify-between gap-3 mb-4">
          <p className="font-black text-lg leading-tight">Sua Marca <span style={{ color: '#e8641c' }}>aqui</span></p>
          <span className="rounded-full px-3 py-1.5 text-xs font-black" style={{ background: '#1e4d3b', color: '#f3ead9' }}>Academia</span>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[['Alunos', '248'], ['Planos', '3'], ['Receita', 'R$ 18k']].map(([label, value]) => (
            <div key={label} className="rounded-2xl px-3 py-2.5" style={{ background: 'rgba(255,255,255,.55)', border: '1px solid rgba(30,77,59,.18)' }}>
              <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: '#4c6b5d' }}>{label}</p>
              <p className="text-base font-black leading-tight">{value}</p>
            </div>
          ))}
        </div>
        <div className="rounded-2xl px-3 py-3" style={{ background: 'rgba(255,255,255,.5)', border: '1px solid rgba(30,77,59,.18)' }}>
          <p className="text-[11px] font-black uppercase tracking-wide mb-2" style={{ color: '#4c6b5d' }}>Evolução de alunos</p>
          <div className="flex items-end gap-2" style={{ height: 56 }}>
            {[28, 36, 33, 44, 52, 60].map((h, i) => (
              <span key={i} className="flex-1 rounded-t-lg" style={{ height: h, background: i === 5 ? 'linear-gradient(180deg,#f07d2b,#e8641c)' : 'linear-gradient(180deg,#3f7d63,#1e4d3b)' }} />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 mt-5">
          <p className="text-xs font-bold" style={{ color: '#4c6b5d' }}>Planos vencendo: 6</p>
          <span className="rounded-full px-3 py-1.5 text-xs font-black" style={{ background: 'linear-gradient(92deg,#f07d2b,#e8641c)', color: '#fff7ec' }}>
            Ver dashboard
          </span>
        </div>
      </div>
    )
  }

  const cols = [
    { label: 'Novos', color: '#9db89a', cards: ['Clínica Vitta', 'Studio Lume'] },
    { label: 'Em conversa', color: '#ffb020', cards: ['Papelaria Central'] },
    { label: 'Fechando', color: '#ff7a18', cards: ['Academia Corpo Livre'] },
  ]
  return (
    <div className="glass glass-strong concept-mock rounded-3xl p-5 floaty" style={{ ['--tilt' as string]: '1.2deg' }} aria-hidden="true">
      <div className="flex items-center justify-between mb-4">
        <p className="font-black text-lg">Flui<span style={{ color: '#ff7a18' }}>.</span></p>
        <span className="concept-orb" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {cols.map((col) => (
          <div key={col.label} className="space-y-2">
            <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: col.color }}>{col.label}</p>
            {col.cards.map((card) => (
              <div key={card} className="glass rounded-2xl px-3 py-2.5">
                <p className="text-xs font-bold leading-tight">{card}</p>
                <div className="h-1.5 rounded-full mt-2" style={{ background: `linear-gradient(90deg, ${col.color}, transparent)` }} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mt-auto pt-5">
        <p className="text-xs font-bold muted">Lembretes automáticos</p>
        <span className="gooey-toggle"><span /></span>
      </div>
    </div>
  )
}

/* ---------- app ---------- */
export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem('portfolio_theme') as 'dark' | 'light') || 'dark')
  const [level, setLevel] = useState<EffectLevel>('equilibrado')
  const [service, setService] = useState<(typeof services)[number]['id']>('site')
  const [name, setName] = useState('')
  const [business, setBusiness] = useState('')
  const [details, setDetails] = useState('')
  const [copied, setCopied] = useState(false)
  const [playing, setPlaying] = useState(false)
  const heroRef = useRef<HTMLElement>(null)
  const heroSceneRef = useRef<HTMLDivElement>(null)
  const p = useScrollProgress(heroRef)
  useReveal()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('portfolio_theme', theme)
  }, [theme])

  /* O seletor de nível manda na intensidade de todos os efeitos. */
  useEffect(() => {
    document.documentElement.dataset.effect = level
  }, [level])

  /*
   * Efeito 1 — smooth scroll com inércia (Lenis).
   * Desligado no nível Leve e para quem prefere movimento reduzido;
   * âncoras deslizam até a seção em vez de saltar.
   */
  useEffect(() => {
    if (level === 'leve' || prefersReducedMotion()) return
    const lenis = new Lenis({
      lerp: level === 'fora-da-casinha' ? 0.07 : 0.1,
      smoothWheel: true,
      // No toque, a inércia nativa do celular já é boa; Lenis cuida da roda/teclado.
      syncTouch: false,
    })
    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const onAnchor = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link) return
      const id = link.getAttribute('href')!.slice(1)
      const target = id ? document.getElementById(id) : document.body
      if (!target) return
      e.preventDefault()
      lenis.scrollTo(target as HTMLElement, { offset: id ? -88 : 0, duration: 1.4 })
      history.replaceState(null, '', `#${id}`)
    }
    document.addEventListener('click', onAnchor)
    return () => {
      document.removeEventListener('click', onAnchor)
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [level])

  /*
   * Efeito 3 — hero vivo mesmo parado: parallax/tilt com o mouse no desktop
   * e com o giroscópio no celular (onde o navegador permite sem permissão).
   */
  useEffect(() => {
    const scene = heroSceneRef.current
    if (!scene || level === 'leve' || prefersReducedMotion()) return
    const setVars = (x: number, y: number) => {
      scene.style.setProperty('--mx', x.toFixed(3))
      scene.style.setProperty('--my', y.toFixed(3))
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      setVars((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return
      setVars(
        Math.max(-1, Math.min(1, e.gamma / 28)),
        Math.max(-1, Math.min(1, (e.beta - 45) / 28)),
      )
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('deviceorientation', onOrientation)
    return () => {
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('deviceorientation', onOrientation)
      setVars(0, 0)
    }
  }, [level])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    withViewTransition(() => {
      document.documentElement.dataset.theme = next
      setTheme(next)
    }, level !== 'leve')
  }

  const changeLevel = (next: EffectLevel) => {
    if (next === level) return
    withViewTransition(() => {
      document.documentElement.dataset.effect = next
      setLevel(next)
    }, next !== 'leve' && level !== 'leve')
  }

  const stage = p < 0.38 ? 0 : p < 0.72 ? 1 : 2
  const titles = ['Isso é um site', 'Isso é um sistema', 'Isso é a sua empresa crescendo']
  const piece = (fromX: number, fromY: number, rot: number, delay: number): React.CSSProperties => {
    const t = clamp01((p - delay) / 0.55)
    return {
      transform: `translate(${lerp(fromX, 0, t)}px, ${lerp(fromY, 0, t)}px) rotate(${lerp(rot, 0, t)}deg)`,
      opacity: 0.25 + 0.75 * t,
    }
  }

  const levelLabel = levels.find((l) => l.id === level)!.label
  const serviceLabel = services.find((s) => s.id === service)!.title
  const message = [
    `Olá, ${config.displayName}! Quero um orçamento.`,
    name && `Meu nome: ${name}`,
    business && `Empresa: ${business}`,
    `Preciso de: ${serviceLabel}`,
    `Nível de efeito: ${levelLabel}`,
    details && `Detalhes: ${details}`,
  ].filter(Boolean).join('\n')
  const waLink = config.whatsapp
    ? `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(message)}`
    : null

  const copyMessage = async () => {
    try { await navigator.clipboard.writeText(message); setCopied(true) } catch { setCopied(false) }
  }

  return (
    <>
      <div className="bg-scene" aria-hidden="true" />
      {/* Filtro SVG de refração do Liquid Glass (Chromium; fallback gracioso nos demais) */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id="liquid-refraction">
            <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="14" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <header className="fixed top-0 inset-x-0 z-50">
        <div className="glass liquid-glass mx-3 mt-3 rounded-2xl px-4 py-3 flex items-center justify-between max-w-6xl lg:mx-auto">
          <a href="#topo" className="font-black text-lg">{config.displayName}<span className="grad-text">.</span></a>
          <nav className="hidden md:flex gap-6 text-sm font-semibold muted">
            <a href="#projetos">Projetos</a><a href="#demo">Demo</a><a href="#conceitos">Conceitos</a><a href="#servicos">Serviços</a><a href="#como-funciona">Como funciona</a>
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
              className="glass rounded-full w-10 h-10 grid place-items-center">{theme === 'dark' ? '☀️' : '🌙'}</button>
            <a href="#orcamento" className="grad-btn liquid-btn rounded-full px-4 py-2 text-sm">Pedir orçamento</a>
          </div>
        </div>
      </header>

      <main id="topo">
        {/* ===== Abertura: scroll monta a cena ===== */}
        <section ref={heroRef} style={{ height: '320vh' }} aria-label="Abertura">
          <div className="sticky top-0 h-screen flex flex-col items-center justify-center px-5 text-center overflow-hidden">
            <p className="glass liquid-glass rounded-full px-4 py-1.5 text-sm font-bold muted mb-5">
              {config.role} · {config.city}
            </p>
            <h1 key={stage} className="mask-title mask-title-hero text-4xl sm:text-6xl lg:text-7xl font-black max-w-4xl leading-tight"
              aria-label={titles[stage]}>
              {titles[stage].split(' ').map((word, i, arr) => (
                <span key={i} className="mask-word" aria-hidden="true">
                  <span className={i === arr.length - 1 ? 'grad-text' : undefined}
                    style={{ ['--wi' as string]: i }}>{word}</span>
                </span>
              ))}
            </h1>
            <p className="muted max-w-xl mt-5 text-base sm:text-lg">
              Role a página e veja as peças se montarem — é assim que eu construo para a sua empresa:
              bonito por fora, organizado por dentro, pensando no seu crescimento.
            </p>

            <div ref={heroSceneRef} className="hero-scene relative w-full max-w-3xl h-56 sm:h-64 mt-10" aria-hidden="true">
              <div className="absolute left-0 top-6 w-44 sm:w-56 text-left" style={piece(-160, 60, -14, 0)}>
                <div className="hero-float" style={{ ['--depth' as string]: '10px', ['--float-delay' as string]: '0s' }}>
                  <div className="glass liquid-glass rounded-3xl p-4">
                    <div className="h-16 rounded-2xl mb-3" style={{ background: 'linear-gradient(135deg,#ff7a18,#ffd21f)' }} />
                    <div className="h-2.5 rounded-full mb-2" style={{ background: 'rgba(94,180,255,.6)', width: '80%' }} />
                    <div className="h-2.5 rounded-full" style={{ background: 'rgba(94,180,255,.35)', width: '55%' }} />
                    <p className="text-xs font-bold mt-3 muted">Site da sua empresa</p>
                  </div>
                </div>
              </div>
              <div className="absolute right-0 top-0 w-28 sm:w-32" style={piece(160, -50, 12, 0.12)}>
                <div className="hero-float" style={{ ['--depth' as string]: '18px', ['--float-delay' as string]: '-1.6s' }}>
                  <div className="glass liquid-glass rounded-[2rem] p-3">
                    <p className="text-xs font-black">Lead quente 🔥</p>
                    <p className="grad-text text-3xl font-black">97</p>
                    <p className="text-[11px] muted">score de calor</p>
                  </div>
                </div>
              </div>
              <div className="absolute left-[38%] bottom-0" style={piece(0, 130, 6, 0.24)}>
                <div className="hero-float" style={{ ['--depth' as string]: '14px', ['--float-delay' as string]: '-3.1s' }}>
                  <div className="glass liquid-glass rounded-3xl px-4 py-3">
                    <p className="text-sm font-bold">💬 “Quero um orçamento!”</p>
                    <p className="text-[11px] muted">chegando no seu WhatsApp</p>
                  </div>
                </div>
              </div>
              <div className="absolute right-[16%] bottom-8 hidden sm:block" style={piece(90, 110, -8, 0.32)}>
                <div className="hero-float" style={{ ['--depth' as string]: '7px', ['--float-delay' as string]: '-4.4s' }}>
                  <div className="glass liquid-glass rounded-3xl p-4">
                    <div className="flex items-end gap-1.5 h-14">
                      {[40, 65, 52, 85, 100].map((h, i) => (
                        <div key={i} className="w-4 rounded-t-md" style={{ height: `${h}%`, background: i === 4 ? 'linear-gradient(180deg,#ffd21f,#ff7a18)' : 'linear-gradient(180deg,#22d3ee,#2f8bff)' }} />
                      ))}
                    </div>
                    <p className="text-[11px] muted mt-2">sua empresa crescendo</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-center mt-6">
              <a href="#orcamento" className="grad-btn liquid-btn rounded-full px-6 py-3">Quero isso para minha empresa</a>
              <a href="#projetos" className="glass liquid-glass rounded-full px-6 py-3 font-bold">Ver projetos reais ↓</a>
            </div>
          </div>
        </section>

        {/* ===== O que eu faço / não faço ===== */}
        <section className="max-w-6xl mx-auto px-5 py-16 reveal">
          <div className="glass rounded-[2rem] p-6 sm:p-10 grid md:grid-cols-2 gap-8">
            <div>
              <MaskedTitle className="text-2xl sm:text-3xl font-black" segments={[{ text: 'Eu construo a' }, { text: 'casa', grad: true }, { text: 'da sua empresa na internet' }]} />
              <p className="muted mt-3">Site e sistema sob medida, com visual que passa confiança e organização que economiza seu tempo.</p>
              <ul className="mt-4 space-y-2 font-semibold">
                <li>✅ Criação de sites</li>
                <li>✅ Sistemas e painéis sob medida</li>
                <li>✅ Automação e manutenção mensal</li>
              </ul>
            </div>
            <div>
              <MaskedTitle as="h3" className="text-xl font-black" segments={[{ text: 'Sendo direto com você' }]} />
              <p className="muted mt-3">
                Eu <strong>não</strong> vendo marketing, SEO, tráfego pago nem gestão de redes sociais —
                e não prometo venda nem número de clientes. Meu trabalho é a estrutura:
                a casa bem construída, rápida e pronta para receber quem chegar.
              </p>
              <p className="muted mt-3">Quem cuida da divulgação é você ou um profissional de marketing. Eu garanto que, quando o cliente chegar, ele encontre uma empresa séria.</p>
            </div>
          </div>
        </section>

        {/* ===== Projetos como cenas ===== */}
        <section id="projetos" className="max-w-6xl mx-auto px-5 py-10">
          <MaskedTitle className="text-3xl sm:text-5xl font-black reveal" segments={[{ text: 'Projetos reais,' }, { text: 'cena por cena', grad: true }]} />
          <p className="muted mt-3 max-w-2xl reveal">Tudo abaixo foi construído de verdade. As telas de demonstração usam dados fictícios para proteger os clientes.</p>
          <div className="mt-14 space-y-24">
            {projects.map((proj, i) => (
              <article key={proj.id} className="relative reveal">
                <span className="scene-num absolute -top-10 select-none" style={{ [i % 2 ? 'right' : 'left']: 0 }} aria-hidden="true">{proj.num}</span>
                <div className={`relative grid md:grid-cols-2 gap-8 items-center ${i % 2 ? 'md:[direction:rtl]' : ''}`}>
                  <div className="[direction:ltr]">
                    <p className="cool-text font-black text-sm uppercase tracking-widest">{proj.tag}</p>
                    <MaskedTitle as="h3" className="text-3xl sm:text-4xl font-black mt-2" segments={[{ text: proj.headline }]} />
                    <p className="muted mt-3">{proj.text}</p>
                    <ul className="mt-4 space-y-1.5 font-semibold">
                      {proj.points.map((pt) => <li key={pt}>▸ {pt}</li>)}
                    </ul>
                    <p className="faint text-sm mt-4 font-bold">{proj.title}</p>
                  </div>
                  <div className="[direction:ltr]"><Mock kind={proj.mock} /></div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ===== Demo em vídeo ===== */}
        <section id="demo" className="max-w-6xl mx-auto px-5 py-20 reveal">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <p className="cool-text font-black text-sm uppercase tracking-widest">Demo viva · 24 segundos</p>
              <MaskedTitle className="text-3xl sm:text-5xl font-black mt-2" segments={[{ text: 'Veja a Central de Leads' }, { text: 'funcionando', grad: true }]} />
              <p className="muted mt-4">
                Login, visão geral, score de calor e funil — gravado com uma empresa fictícia criada só para a demonstração.
                Nenhum dado de cliente real aparece no vídeo.
              </p>
              <ul className="mt-5 space-y-2 font-semibold">
                <li>▸ Leads classificados por chance de resposta</li>
                <li>▸ Cada frente da empresa com seu nicho e mensagem</li>
                <li>▸ Pronto para abordar no WhatsApp</li>
              </ul>
            </div>
            <div className="mx-auto w-full max-w-[320px]">
              <div className="glass rounded-[2.6rem] p-2.5" style={{ transform: 'rotate(-2deg)' }}>
                <div className="rounded-[2.1rem] overflow-hidden relative bg-black aspect-[9/16]">
                  {playing ? (
                    <video src={`${import.meta.env.BASE_URL}video-demo-prospeccao.mp4`} poster={`${import.meta.env.BASE_URL}Poster.jpeg`}
                      controls autoPlay playsInline className="w-full h-full object-cover" />
                  ) : (
                    <button type="button" onClick={() => setPlaying(true)} className="w-full h-full relative block"
                      aria-label="Assistir ao vídeo demo da Central de Leads">
                      <img src={`${import.meta.env.BASE_URL}Poster.jpeg`} alt="Tela da Central de Leads com funil e leads fictícios"
                        className="w-full h-full object-cover" loading="lazy" />
                      <span className="absolute inset-0 grid place-items-center">
                        <span className="grad-btn rounded-full w-16 h-16 grid place-items-center text-2xl" aria-hidden="true">▶</span>
                      </span>
                    </button>
                  )}
                </div>
              </div>
              <p className="faint text-xs text-center mt-3">Vídeo sob demanda: só carrega quando você aperta o play.</p>
            </div>
          </div>
        </section>

        {/* ===== Conceitos demonstrativos (separados dos produtos reais) ===== */}
        <section id="conceitos" className="max-w-7xl mx-auto px-5 py-14">
          <p className="cool-text font-black text-sm uppercase tracking-widest reveal">Conceitos demonstrativos</p>
          <MaskedTitle className="text-3xl sm:text-5xl font-black mt-2 reveal" segments={[{ text: 'O que podemos' }, { text: 'construir', grad: true }]} />
          <p className="muted mt-3 max-w-2xl reveal">
            Além dos produtos reais acima, aqui ficam conceitos criados para mostrar possibilidades —
            marca e dados fictícios, sem cliente por trás. É a vitrine do que o seu site ou sistema pode virar.
          </p>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 mt-10 items-stretch">
            {concepts.map((concept) => (
              <article key={concept.id} className="glass liquid-glass rounded-[2rem] p-5 sm:p-6 reveal flex flex-col">
                <ConceptMock kind={concept.mock} />
                <div className="flex flex-col flex-1 pt-7">
                  <p className="self-start glass rounded-full px-3 py-1 text-xs font-black uppercase tracking-wide cool-text">
                    {concept.tag}
                  </p>
                  <p className="grad-text font-black text-sm uppercase tracking-widest mt-5">{concept.title}</p>
                  <MaskedTitle as="h3" className="text-2xl sm:text-3xl font-black mt-2" segments={[{ text: concept.headline }]} />
                  <p className="muted mt-3">{concept.text}</p>
                  <ul className="mt-4 space-y-1.5 font-semibold">
                    {concept.points.map((pt) => <li key={pt}>▸ {pt}</li>)}
                  </ul>
                  <div className="mt-auto pt-7">
                    <a href={concept.demoUrl} target="_blank" rel="noreferrer"
                      className="grad-btn liquid-btn rounded-full px-6 py-3 inline-flex w-full sm:w-auto items-center justify-center text-center">
                      Abrir demonstração ao vivo ↗
                    </a>
                    <p className="faint text-sm font-bold mt-3">Conceito demonstrativo — não é cliente real.</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ===== Serviços ===== */}
        <section id="servicos" className="max-w-6xl mx-auto px-5 py-14">
          <MaskedTitle className="text-3xl sm:text-5xl font-black reveal" segments={[{ text: 'O que eu' }, { text: 'crio', grad: true }, { text: 'para você' }]} />
          <div className="grid md:grid-cols-3 gap-5 mt-10">
            {services.map((s) => (
              <article key={s.id} className="glass rounded-[1.8rem] p-6 reveal flex flex-col">
                <span className="text-4xl" aria-hidden="true">{s.icon}</span>
                <MaskedTitle as="h3" className="text-2xl font-black mt-4" segments={[{ text: s.title }]} />
                <p className="muted mt-2 flex-1">{s.text}</p>
                <p className="grad-text font-black text-lg mt-5">{s.price ?? 'Pedir orçamento'}</p>
                <a href="#orcamento" onClick={() => setService(s.id)} className="glass rounded-full px-5 py-2.5 font-bold text-center mt-4">Quero este</a>
              </article>
            ))}
          </div>
          {(config.prices.site || config.prices.sistema || config.prices.manutencao) && (
            <p className="faint text-sm mt-4">* Valores estimados de partida. O preço final é fechado na conversa, com escopo definido antes de começar.</p>
          )}
        </section>

        {/* ===== Efeito x velocidade ===== */}
        <section className="max-w-6xl mx-auto px-5 py-14 reveal">
          <div className="glass rounded-[2rem] p-6 sm:p-10">
            <MaskedTitle className="text-3xl sm:text-4xl font-black" segments={[{ text: 'Efeito' }, { text: '×', cool: true }, { text: 'velocidade:' }, { text: 'você escolhe', grad: true }]} />
            <p className="muted mt-3 max-w-3xl">
              Esta página é a vitrine — ela mostra o máximo que dá para fazer. No site da sua empresa, a gente equilibra:
              animação pesada pode deixar a página mais lenta em celular fraco, e cliente não espera.
              A escolha é feita pensando no seu crescimento, não só no efeito bonito.
            </p>
            <div className="flex flex-wrap gap-3 mt-7" role="radiogroup" aria-label="Nível de efeito do site">
              {levels.map((l) => (
                <button key={l.id} type="button" role="radio" aria-checked={level === l.id}
                  onClick={() => changeLevel(l.id)}
                  className={`rounded-full px-5 py-2.5 font-black ${level === l.id ? 'grad-btn' : 'glass'}`}>
                  {l.label}
                </button>
              ))}
            </div>
            <p className="mt-5 text-lg font-semibold max-w-3xl">{levels.find((l) => l.id === level)!.text}</p>
            <p className="faint text-sm mt-2">O nível escolhido já vai junto na sua mensagem de orçamento.</p>
          </div>
        </section>

        {/* ===== Como funciona ===== */}
        <section id="como-funciona" className="max-w-6xl mx-auto px-5 py-14">
          <MaskedTitle className="text-3xl sm:text-5xl font-black reveal" segments={[{ text: 'Como' }, { text: 'funciona', grad: true }]} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
            {[
              ['1', 'Conversa', 'Você me conta da sua empresa e do que precisa. Sem compromisso e sem linguagem técnica.'],
              ['2', 'Protótipo', 'Eu monto uma prévia visual para você ver e tocar antes de qualquer construção.'],
              ['3', 'Sua aprovação', 'Você aprova o modelo, a gente fecha escopo e preço. Nada anda sem o seu sim.'],
              ['4', 'Entrega + cuidado', 'Site/sistema no ar, você aprende a usar e eu sigo cuidando na manutenção mensal.'],
            ].map(([n, t, d]) => (
              <article key={n} className="glass rounded-[1.8rem] p-6 reveal">
                <span className="grad-text text-5xl font-black">{n}</span>
                <MaskedTitle as="h3" className="text-xl font-black mt-3" segments={[{ text: t }]} />
                <p className="muted mt-2">{d}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ===== Orçamento ===== */}
        <section id="orcamento" className="max-w-6xl mx-auto px-5 py-16 reveal">
          <div className="glass liquid-glass rounded-[2rem] p-6 sm:p-10 grid lg:grid-cols-2 gap-10">
            <div>
              <MaskedTitle className="text-3xl sm:text-5xl font-black" segments={[{ text: 'Vamos construir a' }, { text: 'sua casa?', grad: true }]} />
              <p className="muted mt-4">
                Preencha ao lado e a mensagem já sai pronta. Você revisa antes de enviar —
                nada é enviado sem você apertar o botão.
              </p>
              <div className="glass glass-strong rounded-3xl p-5 mt-6 whitespace-pre-wrap text-sm font-semibold" aria-live="polite">
                {message}
              </div>
              {waLink ? (
                <a href={waLink} target="_blank" rel="noreferrer" className="grad-btn liquid-btn rounded-full px-7 py-3.5 inline-block mt-6">
                  Enviar no WhatsApp 💬
                </a>
              ) : (
                <button type="button" onClick={copyMessage} className="grad-btn liquid-btn rounded-full px-7 py-3.5 mt-6">
                  {copied ? 'Mensagem copiada ✓' : 'Copiar mensagem pronta'}
                </button>
              )}
            </div>
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div>
                <label htmlFor="nome">Seu nome</label>
                <input id="nome" value={name} onChange={(e) => setName(e.target.value)} placeholder="Como posso te chamar?" autoComplete="name" />
              </div>
              <div>
                <label htmlFor="empresa">Sua empresa</label>
                <input id="empresa" value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="Nome e ramo da empresa" autoComplete="organization" />
              </div>
              <div>
                <label htmlFor="servico">O que você precisa?</label>
                <select id="servico" value={service} onChange={(e) => setService(e.target.value as typeof service)}>
                  {services.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="detalhes">Detalhes (opcional)</label>
                <textarea id="detalhes" value={details} onChange={(e) => setDetails(e.target.value)} rows={4}
                  placeholder="Ex.: tenho uma loja de roupas e quero um site com catálogo e botão de WhatsApp." />
              </div>
              <p className="faint text-sm">Nível de efeito escolhido: <strong>{levelLabel}</strong> (mude na seção acima).</p>
            </form>
          </div>
        </section>
      </main>

      <footer className="max-w-6xl mx-auto px-5 pb-12">
        <div className="glass rounded-[2rem] p-6 flex flex-col sm:flex-row gap-3 items-center justify-between text-sm muted">
          <p><strong style={{ color: 'var(--text)' }}>{config.displayName}</strong> — {config.role}. {config.city}.</p>
          <p>Criação de sites e sistemas. Sem promessa de tráfego ou vendas.</p>
        </div>
      </footer>
    </>
  )
}
