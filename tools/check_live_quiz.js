const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'), ctx={};vm.createContext(ctx);
for(const f of ['data.js','locale-data.js','value-icons.js']) vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(/^const /gm,'var '),ctx);
const tree=JSON.parse(fs.readFileSync(path.join(root,'questions_tree.json'),'utf8'));
const src=JSON.parse(fs.readFileSync(path.join(root,'upstream/neovalues-live-2026-12-12/questions_tree.json'),'utf8'));
const langs=['en','uk','ru','de','es','fi','sq']; const upstreamDir=path.join(root,'upstream/neovalues-live-2026-12-12/locales');
const dicts=Object.fromEntries(langs.map(l=>[l,JSON.parse(fs.readFileSync(path.join(upstreamDir,'tree_'+l+'.json'),'utf8'))]));
for(const [cat,nodes] of Object.entries(src))for(const n of nodes)if(n.options)for(const key of [n.id,...n.options.map(o=>o.key)])for(const l of langs)assert(dicts[l][key]?.trim(),l+' '+key);
for(const [cat,values] of Object.entries(ctx.resultsMapping)){
 const nodes=tree[cat], map=new Map(nodes.map(n=>[n.id,n])),seen=new Set(),active=new Set(),terminal=new Set();
 assert.strictEqual(map.size,nodes.length,cat+' duplicate node');
 function visit(id){assert(!active.has(id),'cycle '+id);if(seen.has(id))return;const n=map.get(id);assert(n,cat+' '+id);seen.add(id);active.add(id);if(n.options){assert(n.text?.trim());for(const o of n.options){assert(o.text?.trim());assert(o.text !== 'Explore other HyperValues positions in this category', 'retired catch-all option');assert(!o.key?.startsWith('fork_more_'),'generic shortcut');visit(o.next)}}else{assert(Object.hasOwn(values,id),cat+' invalid terminal '+id);terminal.add(id)}active.delete(id)}
 if (cat === 'nation') {
  require('./check_nation.js');
 } else {
  visit(nodes[0].id);assert.strictEqual(seen.size,nodes.length,cat+' unreachable nodes');assert.deepStrictEqual([...terminal].sort(),Object.keys(values).sort(),cat+' terminal coverage');
 }
 for(const id of Object.keys(values)){
 const exists=fs.existsSync(path.join(root,ctx.getValueIconPath(cat,id).split('?')[0]));
 assert(ctx.isValueArtworkPending(id)?!exists:exists,cat+' unexpected artwork state '+id);
 }
}
for(const id of Object.keys(ctx.resultsMapping.church_state_relations)){
 const icon=ctx.getValueIconPath('church_state_relations',id).split('?')[0];
 if(!icon.endsWith('.png'))continue;
 const buffer=fs.readFileSync(path.join(root,icon));
 assert.strictEqual(buffer.toString('ascii',12,16),'IHDR',id+' PNG header');
 assert.deepStrictEqual([buffer.readUInt32BE(16),buffer.readUInt32BE(20)],[320,320],id+' badge dimensions');
}
for(const lang of langs.slice(1)){const l=ctx.HV_LOCALE_DATA[lang];assert(l);for(const nodes of Object.values(tree))for(const n of nodes){if(!n.options)continue;if(dicts.en[n.id])assert(l.questions[n.text],lang+' missing '+n.id);for(const o of n.options)if(o.key)assert(l.questions[o.text],lang+' missing '+o.key);}}
for(const lang of langs.slice(1))for(const cat of ['state_theory','constitutional_values','governance_principles','justice_system','theories_of_justice']){
 const l=ctx.HV_LOCALE_DATA[lang];assert(l.categories[cat],lang+' '+cat);
 for(const n of tree[cat])if(n.options){assert(l.questions[n.text],lang+' '+n.id);for(const o of n.options)assert(l.questions[o.text],lang+' '+o.next);}
}
assert.strictEqual(ctx.categories.length,18);
assert.strictEqual(Object.values(ctx.resultsMapping).reduce((n,v)=>n+Object.keys(v).length,0),379);
for(const [cat,values] of Object.entries({justice_system:{retributivism:'social_control',rehabilitationism:'social_control',zero_tolerance:'social_control'},constitutional_values:{anarcho_monarchism:'state_theory',absolute:'authority',constitutional:'authority',semi_constitutional:'authority',elective_monarchy:'authority'},state_theory:{ethical_statism:'authority',organic_statism:'authority',minarchism:'authority',anarchism:'authority',polycentrism:'authority'},governance_principles:{"meritocracy":"authority","syndicracy":"authority","technocracy":"authority","scientocracy":"authority","noocracy":"authority","epistocracy":"authority","aristocracy":"authority","stratocracy":"authority","oligarchy":"authority","kratocracy":"authority","kritarchy":"authority","demarchy":"authority"}}))for(const [id,old] of Object.entries(values)){
 const newPath=ctx.getValueIconPath(cat,id).split('?')[0];const oldPath=ctx.getValueIconPath(old,id).split('?')[0];
 assert(fs.readFileSync(path.join(root,newPath)).equals(fs.readFileSync(path.join(root,oldPath))),id+' original artwork changed');
}

for(const [id,cat,old] of [['corporatocracy','governance_principles','economics'],['countereconomics','praxis_ideologies','economics']]){
 const newPath=ctx.getValueIconPath(cat,id).split('?')[0];const oldPath=ctx.getValueIconPath(old,id).split('?')[0];
 assert(fs.readFileSync(path.join(root,newPath)).equals(fs.readFileSync(path.join(root,oldPath))),id+' original artwork changed');
}
for(const id of ['partocracy','neocameralism','ochlocracy']){
 const old=ctx.getValueIconPath('authority',id).split('?')[0];
 const current=ctx.getValueIconPath('governance_principles',id).split('?')[0];
 assert(fs.readFileSync(path.join(root,current)).equals(fs.readFileSync(path.join(root,old))),id+' original artwork changed');
}
for (const id of ['constitutional_dictatorship', 'royal_dictatorship', 'sovereign_dictatorship']) {
 const legacy = ctx.getValueIconPath('constitutional_values',id).split('?')[0];
 const current = ctx.getValueIconPath('authority',id).split('?')[0];
 assert(fs.readFileSync(path.join(root,current)).equals(fs.readFileSync(path.join(root,legacy))),id+' original artwork changed');
}
console.log('Live quiz: all catalog values reachable; no generic shortcuts; original dictionaries complete; translated upstream strings and icon paths validated.');
