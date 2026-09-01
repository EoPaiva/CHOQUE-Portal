import type { FunctionArea } from '../data/functionMap'

/**
 * Inventário estático do Command Center real.
 *
 * Esta lista é um contrato de planejamento, não um cliente HTTP. Ela permite
 * que o portal exponha a cobertura e que a futura integração seja revisada
 * endpoint por endpoint, sem chamadas acidentais ao ambiente oficial.
 */
export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export type ApiOperation = 'read' | 'preview' | 'write' | 'destructive'
export type ApiAuth = 'public' | 'actor' | 'candidate' | 'internal' | 'permissioned'

export type ApiContract = {
  id: string
  method: ApiMethod
  path: string
  area: FunctionArea
  surface: string
  auth: ApiAuth
  operation: ApiOperation
  permission?: string
  request: 'none' | 'query' | 'path' | 'json'
  response: 'json' | 'stream' | 'empty'
  notes?: string
}

type ContractSeed = Omit<ApiContract, 'id'> & { id?: string }

function endpoint(seed: ContractSeed): ApiContract {
  return { ...seed, id: seed.id ?? `${seed.method.toLowerCase()}-${seed.path.replace(/^\//, '').replace(/[^a-zA-Z0-9]+/g, '-')}`.replace(/-$/, '') }
}

function group(
  base: Omit<ContractSeed, 'path' | 'method' | 'operation' | 'request' | 'response'> & Partial<Pick<ContractSeed, 'operation' | 'request' | 'response'>>,
  entries: Array<[ApiMethod, string, ApiOperation?, ContractSeed['request']?, string?]>,
) {
  return entries.map(([method, path, operation, request, notes]) => endpoint({
    ...base,
    method,
    path,
    operation: operation ?? (method === 'GET' ? 'read' : 'write'),
    request: request ?? (method === 'GET' ? 'query' : 'json'),
    response: 'json',
    notes,
  }))
}

const contracts: ApiContract[] = [
  endpoint({ method: 'GET', path: '/health', area: 'Sistema', surface: 'system-status', auth: 'public', operation: 'read', request: 'none', response: 'json', notes: 'Healthcheck do serviço; nunca usado como prova de autorização.' }),
  ...group({ area: 'Público', surface: 'access', auth: 'actor', request: 'none', response: 'json' }, [
    ['GET', '/v1/me'],
    ['GET', '/v1/context'],
  ]),
  ...group({ area: 'Público', surface: 'recruitment', auth: 'internal', request: 'none', response: 'json' }, [
    ['GET', '/v1/recruitment/current'],
  ]),
  ...group({ area: 'Público', surface: 'recruitment', auth: 'candidate', request: 'none', response: 'json' }, [
    ['GET', '/v1/recruitment/eligibility'],
    ['POST', '/v1/recruitment/applications/start', 'write'],
    ['GET', '/v1/me/recruitment/application'],
    ['GET', '/v1/recruitment/applications/{application_id}/next-question', 'read', 'path'],
    ['POST', '/v1/recruitment/applications/{application_id}/questions/{question_id}/start', 'write', 'path'],
    ['PATCH', '/v1/recruitment/applications/{application_id}/questions/{question_id}/autosave', 'write', 'path'],
    ['POST', '/v1/recruitment/applications/{application_id}/questions/{question_id}/submit', 'write', 'path'],
    ['POST', '/v1/recruitment/applications/{application_id}/questions/{question_id}/integrity', 'preview', 'path', 'Resultado de integridade; validar sem persistência antes de habilitar.' ],
    ['POST', '/v1/recruitment/applications/{application_id}/submit', 'write', 'path'],
    ['POST', '/v1/recruitment/applications/{application_id}/withdraw', 'destructive', 'path'],
  ]),
  ...group({ area: 'Operação', surface: 'dashboard', auth: 'permissioned', permission: 'patrol.view.self', request: 'query', response: 'json' }, [
    ['GET', '/v1/dashboard', 'read', 'query', 'operations.view amplia o escopo para visão operacional completa.'],
  ]),
  ...group({ area: 'Operação', surface: 'readiness', auth: 'permissioned', permission: 'operations.view', request: 'query', response: 'json' }, [
    ['GET', '/v1/readiness'],
  ]),
  ...group({ area: 'Operação', surface: 'patrols', auth: 'permissioned', permission: 'patrol.view.all', request: 'query', response: 'json' }, [
    ['GET', '/v1/patrols'],
  ]),
  ...group({ area: 'Operação', surface: 'shifts', auth: 'permissioned', permission: 'shift.view.all', request: 'query', response: 'json' }, [
    ['GET', '/v1/shifts'],
  ]),
  ...group({ area: 'Efetivo', surface: 'members', auth: 'permissioned', permission: 'member.view', request: 'query', response: 'json' }, [
    ['GET', '/v1/members'],
  ]),
  ...group({ area: 'Efetivo', surface: 'members', auth: 'permissioned', permission: 'dossier.view', request: 'path', response: 'json' }, [
    ['GET', '/v1/members/{discord_id}'],
  ]),
  ...group({ area: 'Efetivo', surface: 'career', auth: 'permissioned', permission: 'career.manage', request: 'none', response: 'json' }, [
    ['GET', '/v1/career'],
    ['POST', '/v1/members/{discord_id}/rank', 'write', 'path'],
  ]),
  ...group({ area: 'Efetivo', surface: 'qualifications', auth: 'permissioned', permission: 'qualification.view.all', request: 'query', response: 'json' }, [
    ['GET', '/v1/qualifications'],
  ]),
  ...group({ area: 'Efetivo', surface: 'qualifications', auth: 'permissioned', permission: 'qualification.manage', request: 'json', response: 'json' }, [
    ['POST', '/v1/qualifications/manage', 'write'],
  ]),
  ...group({ area: 'Administração', surface: 'recruits-admin', auth: 'permissioned', permission: 'recruitment.review', request: 'query', response: 'json' }, [
    ['GET', '/v1/recruits'],
    ['POST', '/v1/recruits/{discord_id}/evaluations', 'write', 'path'],
    ['POST', '/v1/recruits/{discord_id}/experience-decision', 'write', 'path'],
  ]),
  ...group({ area: 'Efetivo', surface: 'training', auth: 'permissioned', permission: 'training.view.self', request: 'query', response: 'json' }, [
    ['GET', '/v1/trainings'],
    ['GET', '/v1/course-system'],
    ['GET', '/v1/course-system/promotion-rules'],
    ['GET', '/v1/course-system/classes/{class_id}/roster', 'read', 'path'],
    ['GET', '/v1/course-system/members/{discord_id}/history', 'read', 'path'],
    ['GET', '/v1/course-system/instructors/{discord_id}/history', 'read', 'path'],
    ['GET', '/v1/course-system/classes/{class_id}/substitutes', 'read', 'path'],
    ['GET', '/v1/course-system/booster'],
  ]),
  ...group({ area: 'Efetivo', surface: 'course-system', auth: 'permissioned', permission: 'training.manage', request: 'json', response: 'json' }, [
    ['POST', '/v1/course-system/categories', 'write'],
    ['POST', '/v1/course-system/courses', 'write'],
    ['POST', '/v1/course-system/courses/{course_id}/duplicate', 'write', 'path'],
    ['POST', '/v1/course-system/instructors', 'write'],
    ['PUT', '/v1/course-system/courses/{course_id}', 'write', 'path'],
    ['DELETE', '/v1/course-system/courses/{course_id}', 'destructive', 'path'],
    ['POST', '/v1/course-system/courses/{course_id}/instructors', 'write', 'path'],
    ['POST', '/v1/course-system/schedule', 'write'],
    ['POST', '/v1/course-system/blackouts', 'write'],
    ['POST', '/v1/course-system/suspensions', 'write'],
    ['POST', '/v1/course-system/classes/generate', 'write'],
    ['POST', '/v1/course-system/classes/{class_id}/duplicate', 'write', 'path'],
    ['POST', '/v1/course-system/weeks/duplicate', 'write'],
    ['POST', '/v1/course-system/promotion-rules', 'write'],
    ['POST', '/v1/course-system/classes/{class_id}/enroll', 'write', 'path'],
    ['POST', '/v1/course-system/classes/{class_id}/confirm', 'write', 'path'],
    ['POST', '/v1/course-system/classes/{class_id}/finish', 'write', 'path'],
    ['POST', '/v1/course-system/classes/{class_id}/attendance', 'write', 'path'],
    ['POST', '/v1/course-system/classes/{class_id}/attendance/override', 'write', 'path'],
    ['POST', '/v1/course-system/classes/{class_id}/instructor-confirmation', 'write', 'path'],
    ['POST', '/v1/course-system/classes/{class_id}/substitute', 'write', 'path'],
    ['POST', '/v1/course-system/classes/{class_id}/reschedule', 'write', 'path'],
    ['POST', '/v1/course-system/classes/{class_id}/cancel', 'destructive', 'path'],
    ['PUT', '/v1/course-system/booster', 'write'],
    ['POST', '/v1/course-system/booster/reconcile', 'preview'],
  ]),
  ...group({ area: 'Administração', surface: 'inbox-tickets', auth: 'permissioned', permission: 'admin.inbox.view', request: 'query', response: 'json' }, [
    ['GET', '/v1/inbox'],
  ]),
  ...group({ area: 'Administração', surface: 'registration', auth: 'permissioned', permission: 'registration.view', request: 'query', response: 'json' }, [
    ['GET', '/v1/registration-gate'],
  ]),
  ...group({ area: 'Administração', surface: 'registration', auth: 'permissioned', permission: 'registration.review', request: 'path', response: 'json' }, [
    ['POST', '/v1/registration-gate/{registration_id}/decision', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'registration', auth: 'permissioned', permission: 'registration.directory.manage', request: 'json', response: 'json' }, [
    ['POST', '/v1/registration-gate/reactivate', 'write'],
  ]),
  ...group({ area: 'Administração', surface: 'registration', auth: 'permissioned', permission: 'registration.bypass.manage + registration.settings', request: 'json', response: 'json' }, [
    ['PATCH', '/v1/registration-gate/configuration', 'write'],
  ]),
  ...group({ area: 'Administração', surface: 'tickets-operations', auth: 'permissioned', permission: 'ticket.view', request: 'query', response: 'json' }, [
    ['GET', '/v1/tickets/operations'],
  ]),
  ...group({ area: 'Administração', surface: 'tickets-operations', auth: 'permissioned', permission: 'ticket.manage', request: 'json', response: 'json' }, [
    ['PATCH', '/v1/tickets/configuration', 'write'],
  ]),
  ...group({ area: 'Administração', surface: 'requests', auth: 'permissioned', permission: 'request.review', request: 'path', response: 'json' }, [
    ['POST', '/v1/requests/{request_id}/decision', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'inbox-tickets', auth: 'permissioned', permission: 'varia por tipo de item', request: 'path', response: 'json' }, [
    ['POST', '/v1/inbox/{item_type}/{item_id}/decision', 'write', 'path', 'A permissão é resolvida pelo tipo do item; revisar matriz antes de integrar.'],
  ]),
  ...group({ area: 'Administração', surface: 'discipline', auth: 'permissioned', permission: 'discipline.manage', request: 'query', response: 'json' }, [
    ['GET', '/v1/discipline'],
  ]),
  ...group({ area: 'Inteligência', surface: 'changes-audit', auth: 'permissioned', permission: 'changes.view', request: 'query', response: 'json' }, [
    ['GET', '/v1/changes'],
  ]),
  ...group({ area: 'Inteligência', surface: 'reports', auth: 'permissioned', permission: 'reports.view', request: 'query', response: 'json' }, [
    ['GET', '/v1/reports'],
  ]),
  ...group({ area: 'Inteligência', surface: 'audit-log', auth: 'permissioned', permission: 'decisions.view', request: 'query', response: 'json' }, [
    ['GET', '/v1/audit'],
  ]),
  ...group({ area: 'Sistema', surface: 'integrity', auth: 'permissioned', permission: 'integrity.view', request: 'query', response: 'json' }, [
    ['GET', '/v1/integrity'],
  ]),
  ...group({ area: 'Sistema', surface: 'security', auth: 'permissioned', permission: 'security.manage', request: 'query', response: 'json' }, [
    ['GET', '/v1/security'],
  ]),
  ...group({ area: 'Sistema', surface: 'security', auth: 'permissioned', permission: 'security.manage', request: 'json', response: 'json' }, [
    ['POST', '/v1/security/lockdown', 'destructive'],
    ['POST', '/v1/security/sessions/revoke', 'destructive'],
  ]),
  ...group({ area: 'Sistema', surface: 'settings', auth: 'permissioned', permission: 'settings.manage', request: 'query', response: 'json' }, [
    ['GET', '/v1/settings'],
  ]),
  ...group({ area: 'Sistema', surface: 'settings', auth: 'permissioned', permission: 'settings.manage', request: 'json', response: 'json' }, [
    ['PUT', '/v1/settings/voice-channels', 'write'],
    ['DELETE', '/v1/settings/voice-channels/{channel_id}', 'destructive', 'path'],
    ['PUT', '/v1/settings/rbac-bindings', 'write'],
    ['DELETE', '/v1/settings/rbac-bindings/{role_id}', 'destructive', 'path'],
    ['PATCH', '/v1/settings/general', 'write'],
    ['PATCH', '/v1/settings/channel', 'write'],
    ['PATCH', '/v1/settings/ranks/{rank_id}', 'write', 'path'],
  ]),
  ...group({ area: 'Sistema', surface: 'maintenance', auth: 'permissioned', permission: 'maintenance.manage', request: 'path', response: 'json' }, [
    ['POST', '/v1/maintenance/{module_key}', 'destructive', 'path'],
  ]),
  ...group({ area: 'Público', surface: 'officer-candidacies', auth: 'candidate', request: 'none', response: 'json' }, [
    ['GET', '/v1/officer-candidacy/questionnaire'],
    ['GET', '/v1/officer-candidacy/eligibility'],
    ['GET', '/v1/officer-candidacy/application'],
    ['POST', '/v1/officer-candidacy/application', 'write'],
    ['PUT', '/v1/officer-candidacy/applications/{application_id}/answers/{question_id}', 'write', 'path'],
    ['POST', '/v1/officer-candidacy/applications/{application_id}/submit', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'officer-candidacies', auth: 'permissioned', permission: 'officer.review', request: 'query', response: 'json' }, [
    ['GET', '/v1/officer-applications'],
    ['GET', '/v1/officer-applications/{application_id}', 'read', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'officer-candidacies', auth: 'permissioned', permission: 'officer.assign', request: 'path', response: 'json' }, [
    ['POST', '/v1/officer-applications/{application_id}/claim', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'officer-candidacies', auth: 'permissioned', permission: 'officer.evaluate', request: 'path', response: 'json' }, [
    ['POST', '/v1/officer-applications/{application_id}/scores', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'officer-candidacies', auth: 'permissioned', permission: 'officer.interview', request: 'path', response: 'json' }, [
    ['POST', '/v1/officer-applications/{application_id}/interviews', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'officer-candidacies', auth: 'permissioned', permission: 'officer.decide', request: 'path', response: 'json' }, [
    ['POST', '/v1/officer-applications/{application_id}/decision', 'write', 'path'],
  ]),
  ...group({ area: 'Sistema', surface: 'identity-discord', auth: 'permissioned', permission: 'identity.configure', request: 'query', response: 'json' }, [
    ['GET', '/v1/discord/permissions'],
    ['GET', '/v1/discord/role-mappings'],
  ]),
  ...group({ area: 'Sistema', surface: 'identity-discord', auth: 'permissioned', permission: 'identity.configure', request: 'json', response: 'json' }, [
    ['PUT', '/v1/discord/permissions', 'write'],
    ['DELETE', '/v1/discord/permissions/{subject_type}/{subject_id}/{permission}', 'destructive', 'path'],
    ['PUT', '/v1/discord/role-mappings', 'write'],
    ['DELETE', '/v1/discord/role-mappings/{mapping_id}', 'destructive', 'path'],
  ]),
  ...group({ area: 'Sistema', surface: 'identity-discord', auth: 'permissioned', permission: 'identity.reconcile', request: 'query', response: 'json' }, [
    ['GET', '/v1/discord/identity/status'],
    ['GET', '/v1/discord/reconciliations/{job_id}', 'read', 'path'],
    ['GET', '/v1/discord/identity/reconciliations/{job_id}', 'read', 'path'],
  ]),
  ...group({ area: 'Sistema', surface: 'discord-sync', auth: 'permissioned', permission: 'identity.reconcile', request: 'path', response: 'json' }, [
    ['POST', '/v1/discord/identity/sync/{discord_id}', 'write', 'path'],
    ['POST', '/v1/discord/reconciliation/preview', 'preview'],
    ['POST', '/v1/discord/identity/reconciliation/preview', 'preview'],
    ['POST', '/v1/discord/reconciliation/apply', 'destructive'],
    ['POST', '/v1/discord/identity/reconciliation/apply', 'destructive'],
  ]),
  ...group({ area: 'Administração', surface: 'recruits-admin', auth: 'permissioned', permission: 'recruitment.view', request: 'query', response: 'json' }, [
    ['GET', '/v1/admin/recruitment/applications'],
  ]),
  ...group({ area: 'Administração', surface: 'recruits-admin', auth: 'permissioned', permission: 'recruitment.read', request: 'path', response: 'json' }, [
    ['GET', '/v1/admin/recruitment/applications/{application_id}', 'read', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruits-admin', auth: 'permissioned', permission: 'recruitment.assign', request: 'path', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/applications/{application_id}/assign', 'write', 'path'],
    ['POST', '/v1/admin/recruitment/applications/{application_id}/assignment-change', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruits-admin', auth: 'permissioned', permission: 'recruitment.interview', request: 'path', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/applications/{application_id}/interview', 'write', 'path'],
    ['POST', '/v1/admin/recruitment/applications/{application_id}/interview-questions/{question_id}', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruits-admin', auth: 'permissioned', permission: 'recruitment.evaluate', request: 'path', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/applications/{application_id}/evaluate', 'write', 'path'],
    ['POST', '/v1/admin/recruitment/applications/{application_id}/theory-evaluation', 'write', 'path'],
    ['POST', '/v1/admin/recruitment/applications/{application_id}/practical', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruits-admin', auth: 'permissioned', permission: 'recruitment.approve', request: 'path', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/applications/{application_id}/approve', 'write', 'path'],
    ['POST', '/v1/admin/recruitment/applications/{application_id}/recommend', 'write', 'path'],
    ['POST', '/v1/admin/recruitment/applications/{application_id}/confirm', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruits-admin', auth: 'permissioned', permission: 'recruitment.reject', request: 'path', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/applications/{application_id}/reject', 'destructive', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruits-admin', auth: 'permissioned', permission: 'recruitment.notes.create', request: 'path', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/applications/{application_id}/notes', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruits-admin', auth: 'permissioned', permission: 'recruitment.review', request: 'path', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/applications/{application_id}/identity', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruits-admin', auth: 'permissioned', permission: 'recruitment.adaptation.manage', request: 'path', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/applications/{application_id}/adaptations', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruitment-blocks', auth: 'permissioned', permission: 'recruitment.block.manage', request: 'query', response: 'json' }, [
    ['GET', '/v1/admin/recruitment/blocks'],
  ]),
  ...group({ area: 'Administração', surface: 'recruitment-blocks', auth: 'permissioned', permission: 'recruitment.block.manage', request: 'json', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/blocks', 'write'],
    ['DELETE', '/v1/admin/recruitment/blocks/{block_id}', 'destructive', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruitment-campaign', auth: 'permissioned', permission: 'recruitment.campaign.manage', request: 'query', response: 'json' }, [
    ['GET', '/v1/admin/recruitment/campaign'],
    ['GET', '/v1/admin/recruitment/resources'],
  ]),
  ...group({ area: 'Administração', surface: 'recruitment-campaign', auth: 'permissioned', permission: 'recruitment.campaign.manage', request: 'path', response: 'json' }, [
    ['PUT', '/v1/admin/recruitment/campaign/{campaign_id}', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruitment-form', auth: 'permissioned', permission: 'recruitment.form.manage', request: 'query', response: 'json' }, [
    ['GET', '/v1/admin/recruitment/questions'],
    ['GET', '/v1/admin/recruitment/question-groups'],
    ['GET', '/v1/admin/recruitment/interview-questions'],
  ]),
  ...group({ area: 'Administração', surface: 'recruitment-form', auth: 'permissioned', permission: 'recruitment.form.manage', request: 'json', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/interview-questions', 'write'],
    ['PUT', '/v1/admin/recruitment/interview-questions/{question_id}', 'write', 'path'],
    ['POST', '/v1/admin/recruitment/questions', 'write'],
    ['PUT', '/v1/admin/recruitment/questions/{question_id}', 'write', 'path'],
    ['PUT', '/v1/admin/recruitment/question-groups/{group_id}', 'write', 'path'],
    ['POST', '/v1/admin/recruitment/form/publish', 'write'],
  ]),
  ...group({ area: 'Administração', surface: 'recruitment-ai', auth: 'permissioned', permission: 'recruitment.ai.config', request: 'query', response: 'json' }, [
    ['GET', '/v1/admin/recruitment/ai/config'],
    ['GET', '/v1/admin/recruitment/ai/rubric'],
    ['GET', '/v1/admin/recruitment/ai/quality'],
    ['GET', '/v1/admin/recruitment/ai/context'],
  ]),
  ...group({ area: 'Administração', surface: 'recruitment-ai', auth: 'permissioned', permission: 'recruitment.ai.config', request: 'json', response: 'json' }, [
    ['PUT', '/v1/admin/recruitment/ai/config', 'write'],
    ['POST', '/v1/admin/recruitment/ai/rubric/draft', 'write'],
    ['PUT', '/v1/admin/recruitment/ai/rubric/{rubric_id}', 'write', 'path'],
    ['POST', '/v1/admin/recruitment/ai/rubric/{rubric_id}/publish', 'write', 'path'],
    ['POST', '/v1/admin/recruitment/ai/rubric/preview', 'preview'],
    ['POST', '/v1/admin/recruitment/ai/context/draft', 'write'],
    ['PUT', '/v1/admin/recruitment/ai/context/{context_id}', 'write', 'path'],
    ['POST', '/v1/admin/recruitment/ai/context/{context_id}/publish', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruitment-ai', auth: 'permissioned', permission: 'recruitment.ai.reanalyze', request: 'path', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/applications/{application_id}/analysis/reanalyze', 'write', 'path'],
  ]),
  ...group({ area: 'Administração', surface: 'recruitment-ai', auth: 'permissioned', permission: 'recruitment.ai.read', request: 'path', response: 'json' }, [
    ['POST', '/v1/admin/recruitment/analysis/{result_id}/feedback', 'write', 'path'],
  ]),
  endpoint({ method: 'GET', path: '/v1/sync/{correlation_id}', area: 'Sistema', surface: 'discord-sync', auth: 'actor', operation: 'read', request: 'path', response: 'json', notes: 'Consulta de correlação; não dispara job.' }),
]

export const apiContracts: readonly ApiContract[] = contracts

export const readOnlyApiContracts = apiContracts.filter((contract) => contract.operation === 'read')

export type SurfaceLink = {
  surface: string
  status: 'shared' | 'pending'
  relatedSurface?: string
  note: string
}

/**
 * Algumas telas são compostas por mais de um domínio ou ainda dependem de uma
 * ponte que não existe no Command Center HTTP. Mantemos isso explícito para
 * não contar uma rota compartilhada como se fosse um endpoint novo.
 */
export const surfaceLinks: readonly SurfaceLink[] = [
  { surface: 'landing', status: 'shared', relatedSurface: 'recruitment', note: 'Usa campanha e elegibilidade de recrutamento.' },
  { surface: 'evaluation', status: 'shared', relatedSurface: 'recruitment', note: 'Usa next-question, autosave, submit e integrity.' },
  { surface: 'application', status: 'shared', relatedSurface: 'recruitment', note: 'Usa consulta, envio e retirada de candidatura.' },
  { surface: 'live-personnel', status: 'shared', relatedSurface: 'shifts', note: 'Presença deriva de sessões e membros ativos.' },
  { surface: 'activity', status: 'shared', relatedSurface: 'reports', note: 'Indicadores são compostos a partir de reports e dashboard.' },
  { surface: 'analytics-reports', status: 'shared', relatedSurface: 'dashboard', note: 'Analytics agrega dashboard, changes e reports.' },
  { surface: 'visitor-access', status: 'shared', relatedSurface: 'access', note: 'Fluxo público usa contexto e estado de autorização.' },
  { surface: 'hierarchy', status: 'shared', relatedSurface: 'career', note: 'Progressão usa career e sincronização de patentes.' },
  { surface: 'profile', status: 'shared', relatedSurface: 'access', note: 'Perfil pessoal inicia em /v1/me e /v1/context.' },
  { surface: 'tags-identity', status: 'shared', relatedSurface: 'identity-discord', note: 'Fila de tags depende do contrato de identidade Discord.' },
  { surface: 'special-units', status: 'pending', note: 'Ponte HTTP ainda não identificada; manter a superfície em mock.' },
  { surface: 'financial', status: 'pending', note: 'Ledger e Pix não devem ser conectados sem contrato financeiro e revisão de segurança.' },
  { surface: 'medals', status: 'pending', note: 'Condecorações ainda expostas apenas pelos comandos do bot.' },
  { surface: 'backups', status: 'pending', note: 'Snapshots exigem canal operacional próprio e autorização explícita.' },
]

export function getSurfaceLink(surface: string) {
  return surfaceLinks.find((link) => link.surface === surface)
}

export function getContractsForSurface(surface: string) {
  return apiContracts.filter((contract) => contract.surface === surface)
}

export function getContractsForArea(area: FunctionArea) {
  return apiContracts.filter((contract) => contract.area === area)
}

export function isReadOnlyContract(contract: ApiContract) {
  return contract.method === 'GET' && contract.operation === 'read'
}

export function operationLabel(operation: ApiOperation) {
  return {
    read: 'Leitura',
    preview: 'Prévia',
    write: 'Escrita',
    destructive: 'Sensível',
  }[operation]
}
