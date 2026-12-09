import { $, esc, link, list, paragraph, select, load } from './ui.mjs';
import { entry } from './practice.mjs';

export const reviewLibrary = () => load('data/cumulative-review.json');
const reviewRoute = id => 'cumulative/'+id;

export async function cumulativeReview(c,id) {
  const groups=await reviewLibrary();
  if (!c.current()) return;
  const group=groups.find(item=>item.id===id);
  if (!group) {
    c.body.innerHTML='<p>Choose a review after learning the related topics, or use one to decide where to begin. Every set is untimed. The questions use fresh examples and provide explanations after you answer.</p>'+
      list(groups.map(item=>link(reviewRoute(item.id),item.title)+' · '+item.questions.length+' questions. '+esc(item.description)));
    return;
  }

  const ids=new Set(group.questions.map(q=>q.id));
  const attempted=new Set(c.state.attempts.filter(a=>a.area==='lesson'&&ids.has(a.id)).map(a=>a.id));
  c.body.innerHTML='<p>'+link('cumulative','All cumulative reviews')+'</p><h2>'+esc(group.title)+'</h2>'+
    paragraph(group.description)+
    '<p role="status" data-review-count></p>'+
    select('review-item','Choose a question',group.questions.map((q,i)=>[q.id,'Question '+(i+1)]))+
    '<div data-review-question></div><button type="button" data-review-next>Next question</button>';
  const choice=$('[name="review-item"]',c.body);
  const status=$('[data-review-count]',c.body);
  const next=$('[data-review-next]',c.body);
  const question=$('[data-review-question]',c.body);
  const updateCount=()=>{status.textContent=attempted.size+' of '+group.questions.length+' different questions attempted.';};
  const render=(focus=false)=>{
    const current=group.questions[choice.selectedIndex];
    question.replaceChildren(entry(c,current,'lesson',()=>{attempted.add(current.id);updateCount();}));
    next.disabled=choice.selectedIndex===group.questions.length-1;
    if(focus){
      const legend=$('legend',question);
      legend.tabIndex=-1;
      legend.focus();
    }
  };
  choice.value=(group.questions.find(q=>!attempted.has(q.id))||group.questions[0]).id;
  choice.onchange=()=>render(true);
  next.onclick=()=>{choice.selectedIndex++;render(true);};
  updateCount();
  render();
}
