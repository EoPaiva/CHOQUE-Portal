import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Award, CalendarDays, Check, ChevronRight, CircleCheck, Clock3, FileText,
  Headphones, Mail, MessageSquare, Shield, Target, UserRound, Users,
} from 'lucide-react'

export type PublicSection = 'sobre' | 'requisitos' | 'processo' | 'contato'
type Props = { section: PublicSection; notify?: (message: string) => void }

function PublicBrand() {
  return <Link className="public-brand" to="/landing"><span><img src="/choque-crest.svg" alt="" aria-hidden="true" /></span><strong>CHOQUE</strong></Link>
}

function PublicNav() {
  return <header className="public-section-nav"><PublicBrand /><nav aria-label="Navegação pública"><Link to="/landing">INÍCIO</Link><Link to="/sobre">SOBRE</Link><Link to="/requisitos">REQUISITOS</Link><Link to="/processo">PROCESSO</Link><Link to="/contato">CONTATO</Link></nav><Link className="outline-button" to="/login">ENTRAR</Link></header>
}

export function PublicSectionSurface({ section, notify }: Props) {
  return <div className={`public-section public-section--${section}`}><PublicNav />{section === 'sobre' && <AboutSurface notify={notify} />}{section === 'requisitos' && <RequirementsSurface notify={notify} />}{section === 'processo' && <ProcessSurface notify={notify} />}{section === 'contato' && <ContactSurface notify={notify} />}</div>
}

function AboutSurface({ notify }: Pick<Props, 'notify'>) {
  const [value, setValue] = useState('Disciplina')
  const values = [
    { title: 'Disciplina', copy: 'Procedimento, preparo e constância em cada decisão.', icon: <Target size={19} /> },
    { title: 'Honra', copy: 'Responsabilidade pelo que fazemos e pelo que registramos.', icon: <Award size={19} /> },
    { title: 'Lealdade', copy: 'Confiança construída pela equipe, missão após missão.', icon: <Shield size={19} /> },
  ]
  const active = values.find((candidate) => candidate.title === value) ?? values[0]
  return <main className="about-surface"><section className="about-hero"><div><span className="eyebrow green-text">SOBRE A CHOQUE</span><h1>Uma estrutura forte.<br /><em>Uma equipe preparada.</em></h1><p>Formação contínua, responsabilidade e serviço organizados para transformar pessoas determinadas em uma corporação coesa.</p><Link className="button button--primary" to="/recrutamento">CONHECER O PROCESSO <ArrowRight size={15} /></Link></div><div className="about-seal"><img src="/choque-crest.svg" alt="Brasão CHOQUE" /><span>DISCIPLINA</span><span>HONRA</span><span>LEALDADE</span></div></section><section className="about-values"><div className="about-values-copy"><span className="eyebrow">NOSSOS PILARES</span><h2>{active.title}</h2><p>{active.copy}</p><div className="about-value-selector">{values.map((candidate, index) => <button type="button" className={candidate.title === value ? 'selected' : ''} onClick={() => { setValue(candidate.title); notify?.(`${candidate.title}: pilar selecionado`) }} key={candidate.title}><span>0{index + 1}</span>{candidate.icon}<strong>{candidate.title}</strong><ChevronRight size={13} /></button>)}</div></div><div className="about-stats"><span><strong>12.482</strong><small>horas de atividade</small></span><span><strong>312</strong><small>membros formados</small></span><span><strong>1.284</strong><small>cursos concluídos</small></span><span><strong>96%</strong><small>prontidão média</small></span></div></section></main>
}

function RequirementsSurface({ notify }: Pick<Props, 'notify'>) {
  const [checked, setChecked] = useState<boolean[]>([false, false, false, false, false])
  const requirements = [
    ['Identificação válida', 'Dados básicos e Discord ID verificáveis.'],
    ['Idade mínima', 'Critério demonstrativo informado na campanha.'],
    ['Disponibilidade', 'Participação em treinamento e atividade semanal.'],
    ['Conduta compatível', 'Compromisso com disciplina, respeito e protocolos.'],
    ['Avaliação teórica', 'Questionário concluído antes do envio final.'],
  ]
  const completed = checked.filter(Boolean).length
  const toggle = (index: number) => setChecked((current) => current.map((value, candidate) => candidate === index ? !value : value))
  return <main className="requirements-surface"><section className="requirements-intro"><span className="eyebrow green-text">ANTES DE COMEÇAR</span><h1>Requisitos de ingresso</h1><p>Use o checklist para entender o que será solicitado. A validação aqui é apenas visual e não representa elegibilidade real.</p><div className="requirements-progress"><span><strong>{completed}</strong> de {requirements.length} revisados</span><div><i style={{ width: `${completed / requirements.length * 100}%` }} /></div></div></section><section className="requirements-grid"><div className="requirements-checklist">{requirements.map(([title, copy], index) => <button type="button" key={title} className={checked[index] ? 'checked' : ''} aria-pressed={checked[index]} onClick={() => toggle(index)}><span>{checked[index] ? <Check size={16} /> : index + 1}</span><div><strong>{title}</strong><small>{copy}</small></div><ChevronRight size={14} /></button>)}</div><aside className="requirements-summary"><Shield size={28} /><span className="eyebrow">SUA REVISÃO</span><h2>{completed === requirements.length ? 'Checklist concluído' : 'Revise todos os critérios'}</h2><p id="requirements-gate-copy">{completed === requirements.length ? 'Você pode abrir o formulário demonstrativo e explorar as próximas etapas.' : `Ainda faltam ${requirements.length - completed} requisito(s) para revisar.`}</p><ul><li><CircleCheck size={13} /> Processo em 5 etapas</li><li><Clock3 size={13} /> Rascunho salvo na sessão</li><li><FileText size={13} /> 30 questões demonstrativas</li></ul>{completed === requirements.length ? <Link className="button button--primary" to="/recrutamento" onClick={() => notify?.('Checklist concluído; formulário aberto')}>INICIAR CANDIDATURA <ArrowRight size={14} /></Link> : <button type="button" className="button button--ghost" disabled aria-describedby="requirements-gate-copy" title="Revise os cinco requisitos para continuar">INICIAR CANDIDATURA <ArrowRight size={14} /></button>}</aside></section></main>
}

function ProcessSurface({ notify }: Pick<Props, 'notify'>) {
  const [step, setStep] = useState(0)
  const steps = [
    { title: 'Identificação', copy: 'Dados básicos, contato e Discord ID.', detail: 'Preencha os campos e valide mensagens de erro antes de avançar.', icon: <UserRound size={18} /> },
    { title: 'Requisitos', copy: 'Critérios e compromissos de ingresso.', detail: 'Confirme disponibilidade, idade mínima e conduta esperada.', icon: <Shield size={18} /> },
    { title: 'Avaliação', copy: 'Questionário teórico com 30 itens.', detail: 'Respostas, progresso, navegação e revisão ficam salvos na sessão.', icon: <FileText size={18} /> },
    { title: 'Revisão', copy: 'Conferência antes do envio.', detail: 'Revise identificação, requisitos e resultado da avaliação.', icon: <Check size={18} /> },
    { title: 'Análise', copy: 'Triagem, entrevista e decisão humana.', detail: 'A equipe acompanha o dossiê e registra cada próximo passo.', icon: <Users size={18} /> },
  ]
  const active = steps[step]
  return <main className="process-surface"><section className="process-heading"><span className="eyebrow green-text">JORNADA DE RECRUTAMENTO</span><h1>Do primeiro contato<br />à decisão final.</h1><p>Cada etapa tem objetivo, validação e próximo passo claros.</p></section><section className="process-map"><div className="process-steps">{steps.map((candidate, index) => <button type="button" className={step === index ? 'active' : step > index ? 'done' : ''} key={candidate.title} onClick={() => { setStep(index); notify?.(`${candidate.title}: etapa aberta`) }}><span>{step > index ? <Check size={14} /> : String(index + 1).padStart(2, '0')}</span><div>{candidate.icon}<strong>{candidate.title}</strong><small>{candidate.copy}</small></div><ChevronRight size={14} /></button>)}</div><aside className="process-detail"><span className="process-detail-number">0{step + 1}</span><span className="eyebrow">ETAPA SELECIONADA</span><h2>{active.title}</h2><p>{active.detail}</p><div className="process-detail-facts"><span><Clock3 size={14} /><strong>{step < 2 ? '5–10 min' : step === 2 ? '20–30 min' : 'Acompanhamento'}</strong><small>tempo estimado</small></span><span><Shield size={14} /><strong>{step === 4 ? 'Decisão humana' : 'Estado local'}</strong><small>controle da etapa</small></span></div><div className="process-detail-actions"><button type="button" disabled={step === 0} className="button button--ghost" onClick={() => setStep((value) => Math.max(0, value - 1))}>Anterior</button>{step < steps.length - 1 ? <button type="button" className="button button--primary" onClick={() => setStep((value) => Math.min(steps.length - 1, value + 1))}>Próxima etapa <ArrowRight size={13} /></button> : <Link className="button button--primary" to="/recrutamento">Abrir formulário <ArrowRight size={13} /></Link>}</div></aside></section></main>
}

function ContactSurface({ notify }: Pick<Props, 'notify'>) {
  const [channel, setChannel] = useState('Central de atendimento')
  const [sent, setSent] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const navigate = useNavigate()
  const channels = [
    { title: 'Central de atendimento', copy: 'Solicitações e orientações gerais.', detail: 'Resposta demonstrativa imediata', icon: <Headphones size={20} /> },
    { title: 'Dúvidas de recrutamento', copy: 'Etapas, requisitos e candidatura.', detail: 'Equipe de seleção', icon: <Users size={20} /> },
    { title: 'Suporte ao candidato', copy: 'Acesso, rascunho e avaliação.', detail: 'Atendimento privado', icon: <MessageSquare size={20} /> },
  ]
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const next: Record<string, string> = {}
    if (!String(data.get('name') ?? '').trim()) next.name = 'Informe seu nome.'
    if (!String(data.get('email') ?? '').includes('@')) next.email = 'Informe um e-mail válido.'
    if (!String(data.get('message') ?? '').trim()) next.message = 'Escreva sua mensagem.'
    setErrors(next)
    if (Object.keys(next).length) { notify?.('Revise os campos do contato'); return }
    setSent(true)
    notify?.('Mensagem criada somente no mock')
  }
  return <main className="contact-surface"><section className="contact-heading"><span className="eyebrow green-text">FALE COM A CHOQUE</span><h1>Escolha o canal certo.</h1><p>Fluxos demonstrativos para validar atendimento, feedback e estados do formulário.</p><div className="contact-channel-grid">{channels.map((candidate) => <button type="button" className={channel === candidate.title ? 'selected' : ''} key={candidate.title} onClick={() => { setChannel(candidate.title); setSent(false) }}><span>{candidate.icon}</span><strong>{candidate.title}</strong><p>{candidate.copy}</p><small>{candidate.detail}</small><Check size={13} /></button>)}</div></section><section className="contact-form-panel"><div><span className="eyebrow">{channel.toUpperCase()}</span><h2>{sent ? 'Mensagem recebida' : 'Criar atendimento'}</h2><p>{sent ? 'O protocolo demonstrativo foi criado com sucesso.' : 'Preencha os dados para testar validação e envio local.'}</p></div>{sent ? <div className="contact-success"><CircleCheck size={34} /><strong>TCK-DEMO-0441</strong><span>Seu protocolo existe apenas nesta sessão.</span><button type="button" className="button button--ghost" onClick={() => setSent(false)}>Criar outra mensagem</button><button type="button" className="button button--primary" onClick={() => navigate('/lab/inbox-tickets')}>Ver inbox simulada <ArrowRight size={13} /></button></div> : <form noValidate onSubmit={submit}><label>Nome<input name="name" aria-invalid={Boolean(errors.name)} placeholder="Seu nome" />{errors.name && <em>{errors.name}</em>}</label><label>E-mail<input name="email" type="email" aria-invalid={Boolean(errors.email)} placeholder="voce@exemplo.com" />{errors.email && <em>{errors.email}</em>}</label><label className="contact-form-wide">Assunto<input value={channel} readOnly /></label><label className="contact-form-wide">Mensagem<textarea name="message" aria-invalid={Boolean(errors.message)} placeholder="Como podemos orientar?" />{errors.message && <em>{errors.message}</em>}</label><button type="submit" className="button button--primary"><Mail size={14} /> ENVIAR MENSAGEM</button></form>}</section></main>
}

export default PublicSectionSurface
