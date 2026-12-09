import { $, esc, link, list, paragraph, disclosure, download, load } from './ui.mjs';
import { entry } from './practice.mjs';

export const foundationsLibrary = () => load('data/law-foundations/lessons.json');
const route = id => 'law-foundations/'+id;
const liveCourse = 'https://noumena000.github.io/Law-School-Mastery/';
const scope = 'Work through fictional U.S. legal examples. Check the governing jurisdiction, date, and authority before applying a rule to a real dispute.';

function sourcesFor(chapter,sources) {
  return '<h3>Authorities and further reading</h3>'+list(chapter.references.map(id=>{
    const [title,url] = sources[id];
    return '<a href="'+esc(url)+'">'+esc(title)+'</a>';
  }));
}

function lessonBody(chapter,sources) {
  return '<h2>'+esc(chapter.title)+'</h2><h3>Learning objective</h3>'+paragraph(chapter.objective)+
    chapter.sections.map(section=>'<section><h3>'+esc(section.title)+'</h3>'+
      section.paragraphs.map(paragraph).join('')+'</section>').join('')+
    sourcesFor(chapter,sources);
}

function practiceInExport(question) {
  return '<section>'+paragraph(question.stem)+'<ol>'+
    question.choices.map(choice=>'<li>'+esc(choice)+'</li>').join('')+'</ol>'+
    disclosure('Show answer and reasoning',paragraph('Best answer '+String.fromCharCode(65+question.answer))+
      '<ol>'+question.explanations.map(why=>'<li>'+esc(why)+'</li>').join('')+'</ol>')+'</section>';
}

export async function lawFoundations(c,id) {
  const {chapters,sources}=await foundationsLibrary();
  if(!c.current())return;
  const chapter=chapters.find(item=>item.id===id);
  if(!chapter){
    c.body.innerHTML=paragraph(scope)+'<h2>Study sequence</h2>'+list(chapters.map(item=>link(route(item.id),item.title)))+
      '<p>'+link('jd-next','Continue into the JD-Next contract reasoning track')+'</p>'+
      '<button type="button" data-foundations-export>Download Law School Foundations</button>';
    $('[data-foundations-export]',c.body).onclick=()=>{
      const contents='<nav aria-label="Contents">'+list(chapters.map(item=>link(item.id,item.title)))+'</nav>';
      const chaptersHtml=chapters.map(item=>'<article id="'+esc(item.id)+'">'+lessonBody(item,sources)+
        (item.related?'<p><a href="'+liveCourse+'#jd-lesson/'+esc(item.related)+'">Related JD-Next lesson</a></p>':'')+
        '<h3>Apply the method</h3>'+item.questions.map(practiceInExport).join('')+'</article>').join('');
      download('Law-School-Foundations.html','<!doctype html><html lang="en"><meta charset="utf-8">'+
        '<meta name="viewport" content="width=device-width"><title>Law School Foundations</title>'+
        '<style>body{font:1rem/1.65 system-ui;max-width:72ch;margin:auto;padding:1rem}a{overflow-wrap:anywhere}article{margin-block:2rem}</style>'+
        '<main><h1>Law School Foundations</h1>'+paragraph(scope)+contents+chaptersHtml+'</main></html>','text/html');
    };
    return;
  }
  c.state.viewed[chapter.id]=Date.now();
  c.save();
  const next=chapters[chapters.indexOf(chapter)+1];
  c.body.innerHTML='<p>'+link('law-foundations','All foundation lessons')+'</p>'+lessonBody(chapter,sources)+
    '<h3>Apply the method</h3><div data-foundations-practice></div>'+
    '<nav class="nextprev" aria-label="Related lessons">'+
    (chapter.related?link('jd-lesson/'+chapter.related,'Related JD-Next lesson'):'')+
    (next?link(route(next.id),'Next: '+next.title):link('jd-next','Continue with JD-Next'))+'</nav>';
  const practice=$('[data-foundations-practice]',c.body);
  practice.append(...chapter.questions.map(question=>entry(c,question,'lesson')));
}
