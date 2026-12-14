const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'), ctx={};vm.createContext(ctx);
for(const f of ['data.js','locale-data.js']) vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(/^const /gm,'var '),ctx);
const json=JSON.parse(fs.readFileSync(path.join(root,'ideology_scores.json'),'utf8'));
for(const [name,score] of Object.entries(ctx.ideologyScores)){assert.strictEqual(json[name]?.s,score,'Score export diverged: '+name);assert.strictEqual(json[name]?.d,ctx.descriptions[name],'Description export diverged: '+name);}
for(const code of ['uk','ru','de','es']){
 const lang=ctx.HV_LOCALE_DATA[code];assert(lang);
 for(const [cat,values] of Object.entries(ctx.resultsMapping)){assert(lang.categories[cat]);for(const id of Object.keys(values))assert(typeof lang.values[id]==='string'&&lang.values[id].trim(),code+' '+id);}
 for(const key of ['Start','Language','Custom results','Stated','Estimated','Unassigned'])assert(lang.ui[key]);
}
for(const code of ['uk','ru','de','es','fi','sq']){
 const lang=ctx.HV_LOCALE_DATA[code];
 for(const cat of ['state_theory','constitutional_values','governance_principles','justice_system','theories_of_justice']){assert(lang.categories[cat]);for(const id of Object.keys(ctx.resultsMapping[cat]))assert(lang.values[id],code+' '+id);}
 for(const id of ["constitutional_republicanism","classical_republicanism","neo_republicanism","crowned_republicanism","constitutional_dictatorship","sovereign_dictatorship","caesarism"]) assert(lang.values[id]&&lang.descriptions[id],code+' '+id);
}
console.log('Display language coverage, stable IDs and JSON export parity passed.');

const philosophyTree=JSON.parse(fs.readFileSync(path.join(root,'questions_tree.json'),'utf8')).philosophy;
for(const code of ['uk','ru','de','es','fi','sq']){
 const lang=ctx.HV_LOCALE_DATA[code];
 for(const group of Object.values(ctx.philosophySubcategories)) {
  assert(lang.ui[group.title],code+' '+group.title);
  assert(lang.questions[group.question],code+' '+group.question);
  for(const id of group.values)assert(lang.values[id],code+' '+id);
 }
 for(const node of philosophyTree)if(node.options){
  assert(lang.questions[node.text],code+' '+node.id);
  for(const o of node.options)assert(lang.questions[o.text],code+' '+o.next);
 }
}
console.log('Philosophy subgroup labels, all 61 values and questionnaire options have translations in all six non-English languages.');
