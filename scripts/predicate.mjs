import { $, $$, esc, link, load, select } from './ui.mjs';
import { entry } from './practice.mjs';

const atom = (predicate, ...variables) => ({predicate, variables});
const quantifier = (op, variable, body) => ({op, variable, body});
const binary = (op, left, right) => ({op, left, right});
const not = body => ({op:'not', body});
const all = (v, body) => quantifier('all', v, body);
const some = (v, body) => quantifier('some', v, body);
const P = atom('P','x');
const Q = atom('Q','x');
const R = atom('R','x','y');

const cases = [
  {
    id:'order', title:'Quantifier order',
    setup:'Use the diagonal model, in which each object is related only to itself. Predict each truth value, then make one change that preserves the premise and makes the conclusion true.',
    initial:['R:a:a','R:b:b'],
    premises:[['∀x ∃y R(x,y)', 'Every row has a marked cell.', all('x',some('y',R))]],
    conclusion:['∃y ∀x R(x,y)', 'At least one entire column is marked.', some('y',all('x',R))],
    why:'The first sentence lets each row use its own witness. The second requires one common column for every row.',
  },
  {
    id:'existence', title:'Existential import',
    setup:'First leave P empty. Then put a in both P and Q and compare the results. P and Q are sets of objects.',
    initial:[],
    premises:[['∀x (P(x) → Q(x))', 'Every member of P belongs to Q.', all('x',binary('implies',P,Q))]],
    conclusion:['∃x P(x)', 'P contains at least one object.', some('x',P)],
    why:'An inclusion can hold with an empty left-hand set. The universal conditional is false only if something belongs to P and fails to belong to Q.',
  },
  {
    id:'witness', title:'Sharing an existential witness',
    setup:'Start with a in P and b in Q. Then put the same object in both sets. Identify which statement changes.',
    initial:['P:a','Q:b'],
    premises:[['∃x P(x)', 'Something belongs to P.', some('x',P)], ['∃x Q(x)', 'Something belongs to Q.', some('x',Q)]],
    conclusion:['∃x (P(x) ∧ Q(x))', 'A single object belongs to both sets.', some('x',binary('and',P,Q))],
    why:'The two premises can have separate witnesses. The conclusion requires a witness in the intersection.',
  },
  {
    id:'denial', title:'Negating a universal',
    setup:'Start with just a in P. Then put both objects in P. Compare the two sentences in each model.',
    initial:['P:a'],
    premises:[['¬∀x P(x)', 'It is false that everything belongs to P.', not(all('x',P))]],
    conclusion:['∃x ¬P(x)', 'At least one object is outside P.', some('x',not(P))],
    why:'Under ordinary classical semantics, failure of the universal means at least one object violates it. The sentences agree in every interpretation, including models with larger domains.',
  },
];

export function evaluatePredicate(formula, model, assignment = {}) {
  if (formula.predicate) {
    const values = formula.variables.map(variable => {
      if (!Object.hasOwn(assignment,variable)) throw new Error('Unassigned variable: '+variable);
      return assignment[variable];
    });
    return model.members.has([formula.predicate,...values].join(':'));
  }
  const evaluate = node => evaluatePredicate(node,model,assignment);
  switch (formula.op) {
    case 'not': return !evaluate(formula.body);
    case 'and': return evaluate(formula.left) && evaluate(formula.right);
    case 'implies': return !evaluate(formula.left) || evaluate(formula.right);
    case 'all': case 'some': {
      const test = object => evaluatePredicate(formula.body,model,{...assignment,[formula.variable]:object});
      return formula.op==='all' ? model.domain.every(test) : model.domain.some(test);
    }
    default: throw new Error('Unsupported formula operator: '+formula.op);
  }
}

export function inspectPredicateCase(id, members) {
  const example = cases.find(item=>item.id===id);
  if (!example) throw new Error('Unknown experiment: '+id);
  const model = {domain:['a','b'],members:new Set(members)};
  const premises = example.premises.map(([, ,formula])=>evaluatePredicate(formula,model));
  const conclusion = evaluatePredicate(example.conclusion[2],model);
  return {premises,conclusion,countermodel:premises.every(Boolean)&&!conclusion};
}

export const predicateProofs = () => load('data/predicate-derivations.json');

async function derivations(c,requested) {
  const items=await predicateProofs();
  if(!c.current())return;
  c.body.innerHTML='<p>'+link('predicate/order','Return to finite models')+' · '+link('ch10','Review quantifiers')+'</p>'+
    '<h2>Quantified derivations</h2>'+
    '<p>Use universal elimination to instantiate a universal formula and existential introduction to record a witness. Universal introduction requires an arbitrary parameter without an undischarged assumption about it. Existential elimination uses a fresh temporary witness whose name does not occur in the conclusion or unrelated open assumptions. These exercises isolate decisions about rule use and scope.</p>'+
    select('derivation','Choose a derivation',items.map((q,i)=>[q.id,'Exercise '+(i+1)]))+'<div data-derivation></div>';
  const finder=$('[name=derivation]',c.body);
  if(items.some(q=>q.id===requested))finder.value=requested;
  const display=()=>$('[data-derivation]',c.body).replaceChildren(entry(c,items.find(q=>q.id===finder.value),'lesson'));
  finder.onchange=display;
  display();
}

export function predicateLab(c, id) {
  const [experiment,exercise]=(id||'').split('/');
  if(experiment==='proofs')return derivations(c,exercise);
  const example = cases.find(item=>item.id===id)||cases[0];
  const input = (value,label) => '<label><input type="checkbox" name="member" value="'+value+
    '"'+(example.initial.includes(value)?' checked':'')+'> '+label+'</label>';
  const related = ['a','b'].flatMap(x=>['a','b'].map(y=>input('R:'+x+':'+y,'R('+x+','+y+')'))).join('');
  const membership = predicate => ['a','b'].map(x=>input(predicate+':'+x,predicate+'('+x+')')).join('');
  c.body.innerHTML = '<p>Choose a model and predict what the sentences say. The domain contains two objects, a and b. Marked entries belong to a predicate or relation. Unmarked entries do not.</p>'+
    '<p>'+link('ch10','Read Chapter 10 on quantifiers')+' · '+link('ch12','Read Chapter 12 on countermodels')+' · '+link('predicate/proofs','Practise quantified derivations')+'</p>'+
    '<label>Experiment <select name="experiment">'+cases.map(item=>'<option value="'+item.id+'"'+
    (item===example?' selected':'')+'>'+item.title+'</option>').join('')+'</select></label>'+
    '<h2>'+example.title+'</h2><p>'+example.setup+'</p>'+
    '<form class="course-panel predicate-editor">'+(example.id==='order'?'<fieldset><legend>Relation R</legend>'+related+'</fieldset>':
    '<fieldset><legend>Membership in P</legend>'+membership('P')+'</fieldset>'+
    (['existence','witness'].includes(example.id)?'<fieldset><legend>Membership in Q</legend>'+membership('Q')+'</fieldset>':''))+
    '<dl>'+[...example.premises,example.conclusion].map(([formula,meaning],i)=>'<dt>'+
    (i===example.premises.length?'Conclusion: ':'Premise '+(i+1)+': ')+esc(formula)+'</dt><dd>'+esc(meaning)+'</dd>').join('')+
    '</dl><div class="course-actions"><button>Evaluate model</button><button type="reset">Reset model</button></div></form>'+
    '<div data-model-result role="status"></div>'+
    '<p>A model with true premises and a false conclusion proves invalidity. A model where the conclusion is true leaves validity unsettled. This laboratory evaluates selected formulas on a two-object domain.</p>';
  const editor = $('form',c.body);
  const status = $('[data-model-result]',c.body);
  $('[name=experiment]',c.body).onchange = event => { location.hash='predicate/'+event.target.value; };
  editor.oninput = editor.onreset = () => { status.textContent=''; };
  editor.onsubmit = event => {
    event.preventDefault();
    const result = inspectPredicateCase(example.id,$$('input:checked',editor).map(field=>field.value));
    const report = result.countermodel?'This is a countermodel.':
      result.premises.every(Boolean)?'The premises and conclusion are true in this model.':
      'At least one premise is false in this model.';
    status.textContent = result.premises.map((value,i)=>'Premise '+(i+1)+': '+(value?'true':'false')+'. ').join('')+
      'Conclusion: '+(result.conclusion?'true':'false')+'. '+report+' '+example.why;
  };
}
