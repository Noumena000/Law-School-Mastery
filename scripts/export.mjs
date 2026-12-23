import { $, $$, esc, link, load, download, paragraph, disclosure, list, letter, statusTag, developmentNotice } from './ui.mjs';

const liveCourse='https://noumena000.github.io/Law-School-Mastery/';
const title='LSAT & Legal Reasoning Mastery: Preparation for Law School';
const strip=element=>{
  const clone=element.cloneNode(true);
  clone.removeAttribute('hidden');
  $$('[data-assessment],button,input,textarea,select,fieldset,.practice-confidence,.demo .result,.lab-output,.chapter-jump,.symbol-toolbar',clone).forEach(node=>node.remove());
  $$('.section-check label, .section-check [role=status]',clone).forEach(node=>node.remove());
  $$('.practice-item',clone).forEach((item,i)=>{
    const original=$$('.practice-item',element)[i];
    const options=$$('fieldset label',original).map(label=>'<li>'+esc(label.textContent.trim())+'</li>');
    const legend=$('fieldset legend',original)?.textContent.trim();
    item.insertAdjacentHTML('afterbegin',(legend&&legend!=='Choose an answer (optional)'?paragraph(legend):'')+'<ol class="export-choices">'+options.join('')+'</ol>');
    const feedback=$('.practice-feedback',item);
    if(feedback){feedback.removeAttribute('hidden');const details=document.createElement('details');details.innerHTML='<summary>Show answer and reasoning</summary>';feedback.before(details);details.append(feedback);}
  });
  return clone;
};

export async function exportTextbook(references) {
  const [index,css,courseCss,checks,examples]=await Promise.all([load('content/index.json'),load('styles/textbook.css','text'),load('styles/course.css','text'),load('data/assessments.json'),load('data/lesson-practice.json')]);
  const original=$$('.chapter, #glossary, #bibliography, #official').map(strip);
  const checkMarkup=(check,title)=>{
    if(!check)return '';
    return '<section class="export-assessment"'+(check.id?' id="'+esc(check.id)+'"':'')+'><h2>'+esc(title)+'</h2>'+(check.stimulus?paragraph(check.stimulus):'')+paragraph(check.stem)+
      list(check.choices.map((label,i)=>esc(letter(i)+'. '+label)))+
      (check.hint?disclosure('Hint',paragraph(check.hint)):'')+
      disclosure('Show answer and reasoning',paragraph('Best answer '+letter(check.answer))+list(check.explanations.map((text,i)=>esc(letter(i)+'. '+text))))+'</section>';
  };
  for(const chapter of original.filter(el=>el.classList.contains('chapter'))){
    const navigation=$('.nextprev',chapter);
    if(navigation)navigation.insertAdjacentHTML('beforebegin',checkMarkup(checks.find(item=>item.chapter===chapter.id),'Mastery check'));
    else chapter.insertAdjacentHTML('beforeend',checkMarkup(checks.find(item=>item.chapter===chapter.id),'Mastery check'));
  }
  const next=await Promise.all(index.map(async ch=>{
    const raw=await load('content/chapters/'+ch.id.slice(2)+'.txt','text');
    return {ch,raw};
  }));
  const navigation=original.filter(el=>el.classList.contains('chapter')).map(el=>link(el.id,$('h1',el).textContent.trim().replace(/\s+/g,' ')))
    .concat(index.map(ch=>link(ch.id,ch.id.slice(2)+'. '+ch.title)+statusTag(ch)),[link('glossary','Glossary'),link('bibliography','Bibliography')])
    .map(a=>'<li>'+a+'</li>').join('');
  const articles=next.map(({ch,raw})=>{
    const [metadata,...sections]=raw.trim().split(/\n## /);
    const [,,prerequisites,refs]=metadata.split(' | ');
    return '<article id="'+ch.id+'"><h1>'+esc(ch.title)+'</h1>'+developmentNotice(ch)+'<p>Related chapters · '+prerequisites.split(',').map(n=>link('ch'+n,n)).join(' · ')+'</p>'+
      sections.map(part=>{
        const [heading,...rows]=part.split('\n');
        return '<section><h2>'+esc(heading)+'</h2>'+rows.filter(Boolean).map(row=>row.startsWith(':: ')?disclosure('Show model response',paragraph(row.slice(3))):paragraph(row)).join('')+'</section>';
      }).join('')+(ch.readingPractice?'<p><a href="'+liveCourse+'#reading/'+esc(ch.readingPractice)+'">Open the original reading practice online</a></p>':'')+
      (ch.officialPractice?'<section><h2>Official LSAT practice</h2><p>'+esc(ch.officialPractice)+'</p><p><a href="https://www.lsac.org/lsat/taking-lsat/test-format/reading-comprehension/reading-comprehension-sample-questions">Open authentic LSAC questions and official explanations</a>. Answer before opening the explanation. Repeated assignments count as review.</p></section>':'')+
      (ch.writingPractice?.length?'<h2>Further model essays</h2>'+
        list(ch.writingPractice.map(item=>'<a href="'+liveCourse+'#writing/'+esc(item.id)+'">'+esc(item.title)+'</a>')):'')+
      examples.filter(item=>item.chapter===ch.id).map(item=>checkMarkup(item,'Apply the method')).join('')+
      checkMarkup(checks.find(item=>item.chapter===ch.id),'Mastery check')+'<p>References · '+refs.split(',').map(id=>link('export-ref-'+id,id)).join(' · ')+'</p></article>';
  });
  const commonSources='<article><h1>References for Parts VI–VIII</h1><ul>'+Object.entries(references).map(([id,[name,url]])=>'<li id="export-ref-'+id+'"><a href="'+esc(url)+'">'+esc(name)+'</a></li>').join('')+'</ul></article>';
  const offline='<style>'+css+'\n'+courseCss+'\nbody main{margin:0 auto;padding:1.2rem;max-width:880px}article{margin:2rem auto}article a{overflow-wrap:anywhere}.printonly{display:block}@media print{details{break-inside:avoid}}</style>';
  const home='<article id="home" class="home"><h1>'+esc(title)+'</h1><p>Independent educational textbook. Course practice is original and unofficial.</p>'+$('#site-notice').innerHTML+'<h2>Contents</h2><ul>'+navigation+'</ul></article>';
  const book=document.createElement('template');
  book.innerHTML=home+original.filter(el=>el.classList.contains('chapter')).map(el=>el.outerHTML).join('')+
    articles.join('')+original.filter(el=>!el.classList.contains('chapter')).map(el=>el.outerHTML).join('')+commonSources;
  const targets=new Set($$('[id]',book.content).map(element=>element.id));
  for(const anchor of $$('a[href^="#"]',book.content)){
    const fragment=anchor.getAttribute('href');
    if(!targets.has(fragment.slice(1)))anchor.href=liveCourse+fragment;
  }
  download('LSAT-Mastery-Textbook.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+
    esc(title)+'</title>'+offline+'</head><body><main>'+book.innerHTML+'</main></body></html>','text/html');
}

export function exportGlossary(cards) {
  const original=$$('.glossentry').map(el=>el.textContent.trim());
  const extra=cards.map(card=>card.prompt+'\n'+card.answer+'\nExample: '+card.example);
  download('LSAT-Mastery-Glossary.txt',[...original,...extra].join('\n\n'));
}
