export const key = 'lawschoolmastery:state:v1';
export const preferencesPrefix = 'lawschoolmastery:textbook:';
export const migrationKey = 'lawschoolmastery:migration:lsat-v4:v1';
export const backupFormat = 'law-school-mastery-backup';
export const legacyKeys = ['marks', 'journal', 'last', 'theme', 'size', 'readingfont'];
export const families = ['Main conclusion','Argument role','Method of reasoning','Necessary assumption','Sufficient assumption','Strengthen','Weaken','Must be true','Most strongly supported','Flaw','Parallel reasoning','Parallel flaw','Principle application','Principle justification','Resolve or explain','Evaluate the argument','Point of agreement or disagreement'];
export const errorTypes = ['Misread question stem','Misidentified conclusion','Confused necessary and sufficient conditions','Invalid inference','Unsupported assumption','Scope shift','Quantifier confusion','Causal reasoning error','Extreme answer choice','Confused author viewpoints','Relied on outside knowledge','Time pressure','Careless reading','Other'];
export const confidenceOptions = [
  ['unsure', 'Unsure'],
  ['somewhat', 'Somewhat confident'],
  ['confident', 'Confident'],
];
const safeId = /^[a-z0-9][a-z0-9-]{0,100}$/i;
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const isText = value => typeof value === 'string' && value.length <= 200_000;
const isId = value => typeof value === 'string' && safeId.test(value);
const date = value => Number.isSafeInteger(value) && value >= 0 && value < 9e15;
const choice = value => Number.isInteger(value) && value >= 0 && value <= 4;
const record = (value, check) => object(value) && Object.entries(value).every(([id, item]) => isId(id) && check(item));
const array = (value, check) => Array.isArray(value) && value.length <= 20000 && value.every(check);
const textFields = (value, keys) => object(value) && keys.every(k => isText(value[k]));
const checks = {
  viewed: value => record(value, date),
  attempts: value => array(value, a => object(a) && isId(a.id) && ['LR','RC','lesson','JD'].includes(a.area) && choice(a.selected) && typeof a.correct === 'boolean' && date(a.at) &&
    (a.confidence === undefined || confidenceOptions.some(([rating]) => rating === a.confidence))),
  marks: value => array(value, isId),
  notes: value => record(value, isText),
  highlights: value => record(value, values => array(values, n => Number.isInteger(n) && n > 0 && n <= 100)),
  flags: value => array(value, isId),
  drafts: value => record(value, d => textFields(d, ['essay','plan']) && date(d.at) && array(d.revisions, r => textFields(r, ['essay','plan']) && date(r.at))),
  cards: value => record(value, c => object(c) && date(c.due) && Number.isInteger(c.box) && c.box >= 0 && c.box <= 4 && typeof c.suspended === 'boolean'),
  errors: value => array(value, e => textFields(e,['id','question','selected','correct','type','reflection','revision','chapter','confidence','status']) && isId(e.id)),
  plan: value => value === null || (textFields(value,['preset','minutes','days','subject','weakness','end']) && typeof value.timed === 'boolean'),
  settings: value => object(value) && typeof value.hideScores === 'boolean' && typeof value.hideTimers === 'boolean' && typeof value.deferFeedback === 'boolean' && Number.isInteger(value.reviewDays) && value.reviewDays >= 1 && value.reviewDays <= 30,
  session: value => value === null || validSession(value),
  jdSession: value => value === null || validSession(value),
  jdBriefs: value => record(value, brief => textFields(brief,['facts','issue','rule','analysis','holding','posture','disposition','authority']) &&
    date(brief.at) && record(brief.annotations, isText) && array(brief.materialFacts, isId))
};

function validSession(s) {
  const section = t => object(t) && ['LR','RC','mixed','JD'].includes(t.type) && Number.isFinite(t.minutes) && t.minutes >= 0 && t.minutes <= 240 &&
    Number.isFinite(t.breakAfter) && t.breakAfter >= 0 && t.breakAfter <= 30 && array(t.ids, isId) && t.ids.length > 0 &&
    new Set(t.ids).size === t.ids.length && array(t.scored, id => t.ids.includes(id));
  return textFields(s,['title','id']) && isId(s.id) && array(s.sections, section) && s.sections.length > 0 &&
    Number.isInteger(s.index) && s.index >= 0 && s.index < s.sections.length && Number.isInteger(s.cursor) &&
    s.cursor >= 0 && s.cursor < s.sections[s.index].ids.length && ['active','break','done'].includes(s.phase) &&
    date(s.started) && (s.deadline === null || date(s.deadline)) &&
    record(s.answers, choice) && array(s.flags,isId) && array(s.elapsed, date) &&
    s.sections.flatMap(t=>t.ids).length === new Set(s.sections.flatMap(t=>t.ids)).size;
}

export function freshState() {
  return {version:1, viewed:{}, attempts:[], marks:[], notes:{}, highlights:{}, flags:[], drafts:{}, cards:{}, errors:[], plan:null, settings:{hideScores:false,hideTimers:false,deferFeedback:false,reviewDays:1}, session:null, jdSession:null, jdBriefs:{}};
}
export function validateState(value) {
  if (object(value)) {
    value = {jdSession:null,jdBriefs:{},...value};
    if (object(value.settings)) value.settings = {hideTimers:false,...value.settings};
  }
  if (!object(value) || value.version !== 1 || !Object.entries(checks).every(([k, validate]) => validate(value[k]))) {
    throw new Error('This file does not contain a valid version 1 study record.');
  }
  return Object.fromEntries(['version', ...Object.keys(checks)].map(k => [k, value[k]]));
}
export function readState(storage) {
  const raw = storage.getItem(key);
  return raw === null ? freshState() : validateState(JSON.parse(raw));
}
export function readLegacy(storage, prefix=preferencesPrefix) {
  return Object.fromEntries(legacyKeys.flatMap(k => {
    try {
      const raw = storage.getItem(prefix+k);
      const value = JSON.parse(raw);
      return validLegacy(k,value) ? [[k,value]] : [];
    } catch { return []; }
  }));
}
function validLegacy(k,value) {
  return ({marks: v => array(v,x => Number.isInteger(x) && x >= 1 && x <= 60), journal:isText,
    last:isId, theme:v => ['light','dark'].includes(v), size:v => Number.isFinite(v) && v >= 14 && v <= 26,
    readingfont:v => ['serif','sans'].includes(v)})[k]?.(value);
}
export function parseBackup(raw) {
  const value = JSON.parse(raw);
  if (!object(value) || ![backupFormat,'lsat-mastery-backup'].includes(value.format) || !object(value.legacy) ||
      !Object.entries(value.legacy).every(([k,v])=>legacyKeys.includes(k)&&validLegacy(k,v))) throw new Error('Choose an exported Law School Mastery or LSAT Mastery backup.');
  return {state:validateState(value.state), legacy:value.legacy};
}
export function migrateLegacy(storage) {
  const previous=storage.getItem(migrationKey);
  if(previous!==null)return previous;
  const writes=[];
  let invalid=false;
  const source=storage.getItem('lsatmastery:v1');
  if(source!==null&&storage.getItem(key)===null){
    try {writes.push([key,JSON.stringify(validateState(JSON.parse(source)))]);}
    catch {invalid=true;}
  }
  const preferences=readLegacy(storage,'lsatlogic:');
  for(const [name,value] of Object.entries(preferences)){
    const destination=preferencesPrefix+name;
    if(storage.getItem(destination)===null)writes.push([destination,JSON.stringify(value)]);
  }
  if(!writes.length&&!invalid)return 'none';
  const result=invalid?'partial':'copied';
  const written=[];
  try {
    for(const [name,value] of writes){
      storage.setItem(name,value);
      written.push(name);
    }
    storage.setItem(migrationKey,result);
    return result;
  }catch(error){
    for(const name of written)storage.removeItem(name);
    throw error;
  }
}

export function scheduleCard(previous, rating, now, unitDays=1) {
  const box = rating === 'Again' ? 0 : Math.min(4,Math.max(1,(previous?.box ?? 0)+(rating==='Easy'?2:1)));
  const milliseconds = [10 / 1440,1,3,7,21][box] * unitDays * 86400000;
  return {box,due:now+Math.round(milliseconds),suspended:false};
}

export function beginExam(title, sections, now) {
  return {title,id:'exam-'+now,sections,index:0,cursor:0,phase:'active',started:now,
    deadline:sections[0].minutes ? now+sections[0].minutes*60000 : null,answers:{},flags:[],elapsed:[]};
}
export function advanceExam(s, now, skipBreak=false) {
  const section = s.sections[s.index];
  if (s.phase === 'done') return;
  if (s.phase === 'active') {
    s.elapsed.push(Math.max(0,Math.min(now,s.deadline ?? now)-s.started));
    if (s.index === s.sections.length-1) {
      s.phase='done';
      s.deadline=null;
      return;
    }
    if (section.breakAfter && !skipBreak) {
      s.phase='break';
      s.deadline=now+section.breakAfter*60000;
      return;
    }
  }
  s.index++;
  s.cursor=0;
  s.phase='active';
  s.started=now;
  s.deadline=s.sections[s.index].minutes ? now+s.sections[s.index].minutes*60000 : null;
}
export function examMetrics(session, lookup) {
  const ids = session.sections.flatMap(section=>section.scored);
  const rows = ids.map(id => {
    const question=lookup.get(id);
    const answer=session.answers[id];
    return {id,family:question.family,difficulty:question.difficulty,answered:choice(answer),correct:answer===question.answer};
  });
  return {rows,total:rows.length,correct:rows.filter(r=>r.correct).length,unanswered:rows.filter(r=>!r.answered).length};
}
