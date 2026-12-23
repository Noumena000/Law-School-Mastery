export const $ = (selector, parent=document) => parent.querySelector(selector);
export const $$ = (selector, parent=document) => [...parent.querySelectorAll(selector)];
export const esc = value => String(value ?? '').replace(/[&<>"']/g, letter => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[letter]);
export const link = (id, title) => '<a href="#'+esc(id)+'">'+esc(title)+'</a>';
export const option = (value, label=value) => '<option value="'+esc(value)+'">'+esc(label)+'</option>';
export const paragraph = text => '<p>'+esc(text)+'</p>';
export const list = items => '<ul class="course-list">'+items.map(item=>'<li>'+item+'</li>').join('')+'</ul>';
export const panel = body => '<div class="course-panel">'+body+'</div>';
export const field = (name,label,value='',type='text') => '<label>'+esc(label)+'<input name="'+esc(name)+'" type="'+type+'" value="'+esc(value)+'"></label>';
export const textarea = (name,label,value='',rows=4) => '<label>'+esc(label)+'<textarea name="'+esc(name)+'" rows="'+rows+'">'+esc(value)+'</textarea></label>';
export const select = (name,label,items) => '<label>'+esc(label)+'<select name="'+esc(name)+'">'+items.map(item=>Array.isArray(item)?option(...item):option(item)).join('')+'</select></label>';
export const disclosure = (label,body) => '<details><summary>'+esc(label)+'</summary><div class="detailbody">'+body+'</div></details>';
export const letter = index => Number.isInteger(index) ? 'ABCDE'[index] ?? '—' : '—';

export const inDevelopment = chapter => chapter?.status==='in-development';
export const statusTag = chapter => inDevelopment(chapter) ? ' <span class="status-tag">In development</span>' : '';
export const developmentNotice = chapter => inDevelopment(chapter) ? '<p class="development-notice"><strong>In development.</strong> This chapter is still being expanded. It has fewer practice questions than Chapters 1–44.</p>' : '';

const cache = new Map();
export function load(path, type='json') {
  if (!cache.has(path)) {
    cache.set(path,fetch(new URL('../'+path,import.meta.url)).then(response=>{
      if (!response.ok) throw new Error('Course material could not be loaded ('+response.status+').');
      return response[type]();
    }).catch(error=>{cache.delete(path);throw error}));
  }
  return cache.get(path);
}
export function download(name,text,type='text/plain') {
  const url=URL.createObjectURL(new Blob([text],{type}));
  const a=document.createElement('a');
  a.href=url;
  a.download=name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function formatTime(ms) {
  const seconds=Math.max(0,Math.ceil(ms/1000));
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
export function toggle(values,id) {
  return values.includes(id) ? values.filter(value=>value!==id) : [...values,id];
}
