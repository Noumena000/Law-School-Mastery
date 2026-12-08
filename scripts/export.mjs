import { $, $$, esc, link, load, download, paragraph, disclosure, list, letter } from './ui.mjs';

const title='LSAT Mastery: A Philosophy-Informed Approach to Logic, Reading, and Argumentation';
const strip=element=>{
  const clone=element.cloneNode(true);
  $$('a[href="#journal"]',clone).forEach(anchor=>{anchor.href='https://noumena000.github.io/courses/lsat-logic/#journal'});
  clone.removeAttribute('hidden');
  $$('[data-assessment],button,input,textarea,select,fieldset,.demo .result,.lab-output,.chapter-jump',clone).forEach(node=>node.remove());
  $$('.practice-feedback[hidden]',clone).forEach(node=>node.removeAttribute('hidden'));
  $$('.practice-item',clone).forEach((item,i)=>{
    const original=$$('.practice-item',element)[i];
    const options=$$('fieldset label',original).map(label=>'<li>'+esc(label.textContent.trim())+'</li>');
    item.insertAdjacentHTML('afterbegin','<ol class="export-choices">'+options.join('')+'</ol>');
  });
  return clone;
};

export async function exportTextbook(references) {
  const [index,css,checks]=await Promise.all([load('content/index.json'),load('styles/textbook.css','text'),load('data/assessments.json')]);
  const original=$$('.chapter, #glossary, #bibliography, #official').map(strip);
  const checkMarkup=id=>{
    const check=checks.find(item=>item.chapter===id);
    if(!check)return '';
    return '<section class="export-assessment"><h2>Mastery check</h2>'+paragraph(check.stem)+
      list(check.choices.map((label,i)=>esc(letter(i)+'. '+label)))+
      disclosure('Show answer and reasoning',paragraph('Best answer '+letter(check.answer))+list(check.explanations.map((text,i)=>esc(letter(i)+'. '+text))))+'</section>';
  };
  for(const chapter of original.filter(el=>el.classList.contains('chapter'))){
    const navigation=$('.nextprev',chapter);
    if(navigation)navigation.insertAdjacentHTML('beforebegin',checkMarkup(chapter.id));
    else chapter.insertAdjacentHTML('beforeend',checkMarkup(chapter.id));
  }
  const next=await Promise.all(index.map(async ch=>{
    const raw=await load('content/chapters/'+ch.id.slice(2)+'.txt','text');
    return {ch,raw};
  }));
  const navigation=original.filter(el=>el.classList.contains('chapter')).map(el=>link(el.id,$('h1',el).textContent.trim().replace(/\s+/g,' ')))
    .concat(index.map(ch=>link(ch.id,ch.id.slice(2)+'. '+ch.title)),[link('glossary','Glossary'),link('bibliography','Bibliography')])
    .map(a=>'<li>'+a+'</li>').join('');
  const articles=next.map(({ch,raw})=>{
    const [metadata,...sections]=raw.trim().split(/\n## /);
    const [,,prerequisites,refs]=metadata.split(' | ');
    return '<article id="'+ch.id+'"><h1>'+esc(ch.title)+'</h1><p>Related chapters · '+prerequisites.split(',').map(n=>link('ch'+n,n)).join(' · ')+'</p>'+
      sections.map(part=>{
        const [heading,...rows]=part.split('\n');
        return '<section><h2>'+esc(heading)+'</h2>'+rows.filter(Boolean).map(row=>paragraph(row.replace(/^:: /,'Answer. '))).join('')+'</section>';
      }).join('')+checkMarkup(ch.id)+'<p>References · '+refs.split(',').map(id=>link('export-ref-'+id,id)).join(' · ')+'</p></article>';
  });
  const commonSources='<article><h1>References for Parts VI–VIII</h1><ul>'+Object.entries(references).map(([id,[name,url]])=>'<li id="export-ref-'+id+'"><a href="'+esc(url)+'">'+esc(name)+'</a></li>').join('')+'</ul></article>';
  const offline='<style>'+css+'body main{margin:0 auto;padding:1.2rem;max-width:880px}article{margin:2rem auto}article a{overflow-wrap:anywhere}.printonly{display:block}@media print{details{break-inside:avoid}}</style>';
  const home='<article id="home" class="home"><h1>'+esc(title)+'</h1><p>Independent educational textbook. Course practice is original and unofficial.</p><h2>Contents</h2><ul>'+navigation+'</ul></article>';
  download('LSAT-Mastery-Textbook.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+
    esc(title)+'</title>'+offline+'</head><body><main>'+home+original.filter(el=>el.classList.contains('chapter')).map(el=>el.outerHTML).join('')+
    articles.join('')+original.filter(el=>!el.classList.contains('chapter')).map(el=>el.outerHTML).join('')+commonSources+
    '</main></body></html>','text/html');
}

export function exportGlossary(cards) {
  const original=$$('.glossentry').map(el=>el.textContent.trim());
  const extra=cards.map(card=>card.prompt+'\n'+card.answer+'\nExample: '+card.example);
  download('LSAT-Mastery-Glossary.txt',[...original,...extra].join('\n\n'));
}
