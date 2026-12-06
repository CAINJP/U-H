if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(...nodes){this.textContent="";this.append(...nodes)}
export const root = new URL('./', document.baseURI);
export const urlFor = path => new URL(path.split('/').map(encodeURIComponent).join('/'), root).href;
export const parent = path => path.split('/').slice(0,-1).join('/');
export const basename = path => path.split('/').slice(-1)[0];
export const ext = path => basename(path).split('.').slice(-1)[0].toLowerCase();
const formats={txt:'TXT',md:'DOC',pdf:'PDF',png:'IMG',jpg:'IMG',jpeg:'IMG',webp:'IMG',gif:'IMG',mp3:'AUD',wav:'AUD',ogg:'AUD',mp4:'VID',webm:'VID',json:'DAT',csv:'DAT'};
export const fileType = item => item.type==='dir'?'DIR':formats[ext(item.path)]||'FILE';
export async function getJSON(path){const res=await fetch(urlFor(path),{cache:'no-store'});if(!res.ok)throw Error(`${path}: HTTP ${res.status}`);return res.json()}
export function resolvePath(base,input){const s=input.split('\\').join('/');let parts=s.startsWith('/')?[]:base.split('/').filter(Boolean);for(const p of s.split('/')){if(!p||p==='.')continue;if(p==='..')parts.pop();else parts.push(p)}return parts.join('/')||'archivo'}
export function safeName(s){return s.replace(/^(["'])(.*)\1$/,'$2')}
export function sizeLabel(bytes){if(bytes<1024)return `${bytes} B`;if(bytes<1048576)return `${Math.round(bytes/1024)} KB`;return `${(bytes/1048576).toFixed(1)} MB`}
