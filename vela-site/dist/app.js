const root = document.documentElement;
const menu = document.querySelector('.menu');
const theme = document.querySelector('.theme');
function updateThemeLabel(){
  const night = root.dataset.theme === 'night';
  theme.setAttribute('aria-label', night ? 'Switch to day mode' : 'Switch to night mode');
  document.querySelector('meta[name=theme-color]').content = night ? '#0e1c49' : '#95d3ff';
}
updateThemeLabel();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night';
  try { localStorage.setItem('vela-theme', root.dataset.theme); } catch {}
  updateThemeLabel();
});
const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
menu.addEventListener('click',event=>{
  const open=menu.getAttribute('aria-expanded')!=='true';
  menu.setAttribute('aria-expanded',String(open));
  if(open&&event.detail===0)document.querySelector('#nav a').focus();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}
});
document.addEventListener('focusin',event=>{if(!event.target.closest('.top'))closeMenu()});
document.addEventListener('click',e=>{
  if (!menu.contains(e.target)) closeMenu();
  const opener=e.target.closest('[data-show]');
  if(opener) document.getElementById(opener.dataset.show).showModal();
  if(e.target.matches('dialog')||e.target.closest('.close')) e.target.closest('dialog').close();
});
document.querySelectorAll('dialog').forEach(el => el.addEventListener('close',()=>{
  const text=el.querySelector('.feedback');
  if(text)text.textContent='';
}));
async function copyText(value){
  try {await navigator.clipboard.writeText(value);return true;}
  catch {
    const field=document.createElement('textarea');
    field.value=value;
    field.setAttribute('readonly','');
    field.style.cssText='position:fixed;opacity:0;top:0;left:0';
    (document.querySelector('dialog[open]')||document.body).append(field);
    field.select();
    let ok=false;
    try{ok=document.execCommand('copy')}catch{}
    field.remove();
    return ok;
  }
}
document.querySelector('[data-copy]').addEventListener('click',async e=>{
  const address=e.currentTarget.dataset.copy;
  document.querySelector('#install .feedback').textContent=await copyText(address)?
    'Address copied. Paste it into the Chrome address bar.' : 'Enter '+address+' in the Chrome address bar.';
});
const share=document.querySelector('[data-share]');
if(share) {
  const local=['localhost','127.0.0.1'].includes(location.hostname)||location.protocol==='file:';
  if(local) share.textContent='Copy a message about VELA';
  share.addEventListener('click',async ()=>{
    const text=local?'VELA lets you hide Reels, Shorts, and suggested posts while keeping messages and Stories. It’s free forever and doesn’t collect your data.':new URL('./',location.href).href;
    share.nextElementSibling.textContent=await copyText(text)?(local?'Message copied.':'Project link copied. Only people with site access can open it.'):text;
  });
}
