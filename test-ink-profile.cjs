const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{createCanvas,Path2D,Image}=require('@napi-rs/canvas');
const elements=new Map(),placeholder=()=>({style:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},insertAdjacentHTML(){},addEventListener(){},querySelectorAll(){return []},querySelector(){return placeholder()}});
const doc={querySelector(s){if(!elements.has(s))elements.set(s,s==='#stage'?createCanvas(960,540):placeholder());return elements.get(s)},querySelectorAll(){return []},createElement(t){return t==='canvas'?createCanvas(1,1):placeholder()},addEventListener(){}};
const context=vm.createContext({document:doc,window:{addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},Path2D,Image,console,setTimeout,clearTimeout,performance,requestAnimationFrame(){return 0},cancelAnimationFrame(){}});
vm.runInContext(fs.readFileSync('ink-profile.js','utf8'),context);
let js=fs.readFileSync('index.html','utf8').split("<script>\n'use strict';")[1].split('</script>')[0].replace(/refresh\(\);persist\(\);\s*$/,'');
vm.runInContext(js,context);
function compile(s){context.src=s;return vm.runInContext('compileKathai(src,[])',context)}
const base='scene "legacy":\n  background "Forest"\n  duration 5s\n  fps 24\n  character person = "Pebble" at (120, 310)\n  at 0s:\n    person.walk(to=(450, 310), duration=2s)\n  at 2s:\n    person.emotion = "Proud" over .4s';
const old=compile(base);
assert.equal(old[0].entities[0].design.style,'minimal-pebble');assert.equal(old[0].entities[0].keys.at(-1).pose.x,450);assert.ok(!('inkPhase' in old[0].entities[0].keys[0].pose));
const src='scene "Ink study":\n  background "Alien planet"\n  duration 6s\n  fps 24\n  character niko = "Niko Vale (Ink)" at (100, 310)\n  at 0s:\n    niko.stride(to=(700, 310), duration=4s)\n  at 4s:\n    niko.emotion = "Panic" over .6s\n  at 4.7s:\n    niko.wave(duration=1s)';
const scenes=compile(src),e0=scenes[0].entities[0];context.inkScenes=scenes;
assert.equal(e0.design.style,'ink-profile');
assert.equal(e0.keys[0].pose.inkWeight,0);
let at=vm.runInContext('sample(inkScenes[0].entities[0],48)',context);
assert.ok(at.inkPhase>0);assert.equal(at.inkWeight,1);assert.equal(at.x,400);
let end=vm.runInContext('sample(inkScenes[0].entities[0],100)',context);assert.equal(end.inkWeight,0);assert.equal(end.x,700);
const exact=vm.runInContext('exportKathai(inkScenes)',context);
const rt=compile(exact);assert.equal(rt[0].entities[0].keys.length,e0.keys.length);assert.equal(JSON.stringify(rt[0].entities[0].keys),JSON.stringify(e0.keys));
assert.throws(()=>compile(src.replace('stride(to=(700, 310)','stride(to=(700, 400)')),/horizontally/);
assert.throws(()=>compile(base.replace('person.walk','person.stride')),/profile actor/);
const left=compile(src.replace('at (100, 310)','at (700, 310)').replace('to=(700, 310)','to=(100, 310)'));assert.equal(left[0].entities[0].keys.at(-1).pose.flip,-1);
const inPlace=compile(src.replace('stride(to=(700, 310), duration=4s)','walk(duration=4s)'));assert.equal(inPlace[0].entities[0].keys.at(-1).pose.x,100);
const c=createCanvas(960,540);context.ctx2=c.getContext('2d');context.old=old;
for(const f of [0,12,24,48,72,96,112]){context.f=f;vm.runInContext('renderAt(ctx2,inkScenes[0],f)',context);fs.writeFileSync('/tmp/kathai-ink-'+f+'.png',c.toBuffer('image/png'))}
vm.runInContext('renderAt(ctx2,old[0],20)',context);fs.writeFileSync('/tmp/kathai-legacy.png',c.toBuffer('image/png'));
console.log('PASS: legacy compile/render, new profile stride, animation, exact round-trip, left/in-place, invalid inputs, panic/gesture, frame renders');
