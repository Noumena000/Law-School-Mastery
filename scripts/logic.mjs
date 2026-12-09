function logicParse(raw){
 const s=String(raw).replace(/\s+/g,"").replace(/<->/g,"↔").replace(/->/g,"→").replace(/[~!]/g,"¬").replace(/&/g,"∧").replace(/\|/g,"∨");
 if(!s||s.length>160)throw Error("Enter a formula of 1–160 characters.");
 let i=0;
 function unary(){let c=s[i++];if(c==="¬")return ["¬",unary()];if(c==="("){let a=iff();if(s[i++]!==")")throw Error("Missing closing parenthesis.");return a}if(c&&/^[A-Z]$/.test(c))return ["atom",c];throw Error("Expected an uppercase atom, negation, or parenthesized formula.")}
 function and(){let a=unary();while(s[i]==="∧"){i++;a=["∧",a,unary()]}return a}
 function or(){let a=and();while(s[i]==="∨"){i++;a=["∨",a,and()]}return a}
 function imp(){let a=or();if(s[i]==="→"){i++;a=["→",a,imp()]}return a}
 function iff(){let a=imp();if(s[i]==="↔"){i++;a=["↔",a,imp()];if(s[i]==="↔")throw Error("Parenthesize chained biconditionals.")}return a}
 let a=iff();if(i!==s.length)throw Error("Unexpected character or unmatched parenthesis near "+s.slice(i));return a
}
function logicEval(a,v){switch(a[0]){case"atom":return v[a[1]];case"¬":return !logicEval(a[1],v);case"∧":return logicEval(a[1],v)&&logicEval(a[2],v);case"∨":return logicEval(a[1],v)||logicEval(a[2],v);case"→":return !logicEval(a[1],v)||logicEval(a[2],v);case"↔":return logicEval(a[1],v)===logicEval(a[2],v);default:throw Error("Unknown connective")}}
function logicFormat(a){return a[0]==="atom"?a[1]:a[0]==="¬"?"¬"+logicFormat(a[1]):"("+logicFormat(a[1])+" "+a[0]+" "+logicFormat(a[2])+")"}
function logicAtoms(trees){let set=new Set();function walk(a){if(a[0]==="atom")set.add(a[1]);else{walk(a[1]);if(a[2])walk(a[2])}}trees.forEach(walk);let a=[...set].sort();if(a.length>5)throw Error("Use at most five distinct atoms (32 valuations).");return a}
function logicRows(atoms){return Array.from({length:2**atoms.length},(_,i)=>Object.fromEntries(atoms.map((a,j)=>[a,!(i&(1<<(atoms.length-j-1)))])))}
function logicSame(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function logicRule(rule,out,refs){
 const neg=a=>["¬",a], eq=logicSame, pair=(fn)=>refs.length===2&&(fn(refs[0],refs[1])||fn(refs[1],refs[0]));
 switch(rule){
 case"MP":return pair((a,b)=>a[0]==="→"&&eq(a[1],b)&&eq(a[2],out));
 case"MT":return pair((a,b)=>a[0]==="→"&&eq(neg(a[2]),b)&&eq(neg(a[1]),out));
 case"HS":return pair((a,b)=>a[0]==="→"&&b[0]==="→"&&eq(a[2],b[1])&&eq(["→",a[1],b[2]],out));
 case"ANDI":return pair((a,b)=>eq(["∧",a,b],out));
 case"ANDE":return refs.length===1&&refs[0][0]==="∧"&&(eq(refs[0][1],out)||eq(refs[0][2],out));
 case"ORI":return refs.length===1&&out[0]==="∨"&&(eq(out[1],refs[0])||eq(out[2],refs[0]));
 case"DS":return pair((a,b)=>a[0]==="∨"&&((eq(neg(a[1]),b)&&eq(a[2],out))||(eq(neg(a[2]),b)&&eq(a[1],out))));
 case"DN":return refs.length===1&&(eq(["¬",["¬",refs[0]]],out)||eq(refs[0],["¬",["¬",out]]));
 default:return false
 }
}

export { logicParse, logicEval, logicFormat, logicAtoms, logicRows, logicSame, logicRule };

export function compareFormulas(left, right) {
  const trees = [left, right].map(logicParse);
  const witness = logicRows(logicAtoms(trees)).find(row => logicEval(trees[0], row) !== logicEval(trees[1], row));
  return { equivalent: !witness, witness };
}

export function countermodel(premises, conclusion) {
  const trees = premises.map(logicParse);
  const goal = logicParse(conclusion);
  return logicRows(logicAtoms([...trees, goal])).find(row => trees.every(tree => logicEval(tree, row)) && !logicEval(goal, row));
}

// Scope paths contain the 1-based line numbers of currently open assumptions.
// A line may only cite earlier lines in its own scope or an enclosing scope.
export function proofStep(lines, formula, rule, refs=[]) {
  const a=logicParse(formula), scope=[...(lines.at(-1)?.scope||[])];
  if(!Array.isArray(refs)||refs.some(n=>!Number.isInteger(n)||n<1||n>lines.length))throw Error('Cite only earlier lines.');
  if(rule==='AS'){
    if(refs.length)throw Error('A temporary assumption does not cite earlier lines.');
    return {a,scope:[...scope,lines.length+1],why:'Temporary assumption'};
  }
  if(rule==='CP'){
    if(!scope.length)throw Error('Open a temporary assumption before using conditional proof.');
    const start=scope.at(-1),end=lines.length;
    if(refs.length!==2||refs[0]!==start||refs[1]!==end)throw Error('Cite the current assumption and the final line of its subproof.');
    if(!logicSame(a,['→',lines[start-1].a,lines[end-1].a]))throw Error('The conditional must have the assumption as antecedent and the final line as consequent.');
    return {a,scope:scope.slice(0,-1),why:'Conditional proof · '+start+', '+end};
  }
  if(!refs.length)throw Error('Cite earlier line numbers separated by commas.');
  const accessible=line=>{const p=line.scope||[];return p.length<=scope.length&&p.every((id,i)=>scope[i]===id)};
  if(refs.some(n=>!accessible(lines[n-1])))throw Error('A line inside a closed subproof is not available here.');
  if(!logicRule(rule,a,refs.map(n=>lines[n-1].a)))throw Error('That conclusion does not follow from the cited lines by the selected rule.');
  return {a,scope,why:rule+' · '+refs.join(', ')};
}
