import {THREE,material} from './engine';
import {colors} from './decorations';
export const isHex=value=>/^#[0-9a-f]{6}$/i.test(value||'');
const lightPalette={warm:'#ffe1af',yellow:'#ffcf6b',blue:'#bfdbe4',pink:'#ecc3ca',purple:'#d9c9e8',mixed:'#ffe1af'};
export const colorHex=(value,key)=>(key==='lights'&&lightPalette[value])||(isHex(value)?value:colors.find(c=>c[0]===value)?.[2]||lightPalette[value]||'#741e32');
const textiles=new Map();
export function textile(value){const key=colorHex(value);if(!textiles.has(key))textiles.set(key,new THREE.MeshPhysicalMaterial({color:key,roughness:.73,sheen:1,sheenColor:key,sheenRoughness:.38}));return textiles.get(key);}
export function fur(value){return material(colorHex(value),.97);}
export function bindColors(root,change){root.querySelectorAll('[data-palette]').forEach(b=>b.onclick=()=>change(b.dataset.palette,b.dataset.value));root.querySelectorAll('[data-picker]').forEach(input=>input.addEventListener('input',()=>{const key=input.dataset.picker;root.querySelectorAll(`[data-hex="${key}"]`).forEach(e=>e.value=input.value.toUpperCase());change(key,input.value);}));root.querySelectorAll('[data-hex]').forEach(input=>input.addEventListener('change',()=>{const hex=input.value.trim();if(isHex(hex)){root.querySelectorAll(`[data-picker="${input.dataset.hex}"]`).forEach(e=>e.value=hex);change(input.dataset.hex,hex);}}));}
export function syncColors(root,key,value){root.querySelectorAll(`[data-picker="${key}"]`).forEach(input=>input.value=colorHex(value,key));root.querySelectorAll(`[data-hex="${key}"]`).forEach(input=>input.value=colorHex(value,key).toUpperCase());root.querySelectorAll(`[data-palette="${key}"]`).forEach(b=>{const active=key==='lights'?b.dataset.value===value:colorHex(b.dataset.value,key)===colorHex(value,key);b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);});}
