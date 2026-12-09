// Touch-friendly symbol entry; never changes exercise IDs or storage.
const selector='#lab-formula,#lab-proof-formula,#lab-premises,#lab-conclusion,input[name="left"],input[name="right"]';
const symbols=['¬','∧','∨','→','↔','(',')','P','Q','R','A','B','C','F'];
export function initMobileSymbols(root=document) {
  function attach(field) {
    if(field.dataset.symbolToolbar)return;
    field.dataset.symbolToolbar='true';
    const existing=[...document.querySelectorAll('[data-lab-target]')].filter(b=>b.dataset.labTarget===field.id);
    // Extend existing controls rather than displaying a duplicate toolbar.
    const previous=existing[0]?.parentElement;
    if(previous)previous.style.display='none';
    field.autocomplete='off'; field.spellcheck=false;
    const toolbar=document.createElement('div');
    toolbar.className='symbol-toolbar';toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','Logic symbols for '+(field.labels?.[0]?.textContent.trim()||field.id||field.name));
    for(const symbol of [...symbols,...(field.tagName==='TEXTAREA'?['\n']:[])]) {
      const button=document.createElement('button');button.type='button';button.textContent=symbol==='\n'?'New line':symbol;button.setAttribute('aria-label',symbol==='\n'?'Insert new line':'Insert '+symbol);
      button.addEventListener('pointerdown',e=>e.preventDefault());
      button.addEventListener('click',()=>{
        const start=field.selectionStart??field.value.length,end=field.selectionEnd??start;
        if(field.maxLength>=0&&field.value.length-(end-start)+symbol.length>field.maxLength)return;
        field.setRangeText(symbol,start,end,'end');
        field.dispatchEvent(new Event('input',{bubbles:true}));
      });
      toolbar.append(button);
    }
    (field.closest('label')||field).after(toolbar);
  }
  const scan=()=>root.querySelectorAll(selector).forEach(attach);
  scan();new MutationObserver(scan).observe(root.body||root,{childList:true,subtree:true});
}
