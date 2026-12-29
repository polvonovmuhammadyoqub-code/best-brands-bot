/* Manekenni alohida oqimda hisoblaydi, sahifa qotmasin */
import {odam} from './odam.js?v=2';
onmessage=e=>{const o=odam(e.data.sifat),buf=[];
  const walk=v=>Array.isArray(v)?v.forEach(walk):buf.push(v.pos.buffer,v.ind.buffer);for(const v of Object.values(o))walk(v);
  postMessage(o,buf)};
