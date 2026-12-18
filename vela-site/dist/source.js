const files=window.velaSource;
const panel=document.querySelector('#files');
const output=document.querySelector('pre code');
const copy=document.getElementById('copy-code');
const entries=Object.keys(files);
let timer;
for (const name of entries){
  const a=document.createElement('a');
  a.textContent=name;
  a.href='#'+name;
  panel.append(a);
}
function displayFile(){
  const id=location.hash.slice(1);
  const name=entries.includes(id)?id:entries[0];
  document.getElementById('filename').textContent=name;
  for(const a of panel.children){
    if (a.textContent===name)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  output.textContent=files[name];
  output.parentElement.scrollTo(0,0);
  copy.textContent='Copy code';
}
copy.addEventListener('click',async ()=>{
  clearTimeout(timer);
  if(await copyText(output.textContent))copy.textContent='Copied!';
  else{
    const range=document.createRange();range.selectNodeContents(output);
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    copy.textContent='Code selected';
  }
  timer=setTimeout(()=>copy.textContent='Copy code',2200);
});
window.addEventListener('hashchange',displayFile);
displayFile();
