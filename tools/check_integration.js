// Migration, tab isolation, and custom profile regression tests.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');
const store={quizAnswers:JSON.stringify({nation:[{value:'egoism',agree:0.6}],authority:[{value:'representative_democracy',agree:1}],philosophy:[{value:'utilitarianism',agree:0.4}],economics:[{value:'corporatism',agree:0.7}]}),customQuizAnswers:JSON.stringify({territorial_organization:[{value:'regionalism',agree:1}]})};
const classic={...store};
const storage=o=>({getItem:k=>Object.hasOwn(o,k)?o[k]:null,setItem:(k,v)=>{o[k]=String(v)}});
function tab(session={}){
  const ctx={localStorage:storage(store),sessionStorage:storage(session),console};
  vm.createContext(ctx);
  for(const f of ['data.js','scoring.js','ideology_matrix.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(/^const /gm,'var '),ctx);
  return ctx;
}
const a=tab(), b=tab(), quiz=a.HV.loadAnswers();
assert.strictEqual(quiz.philosophy[0].value,'egoism'); assert.strictEqual(quiz.economics[0].agree,0.7);assert.strictEqual(quiz.authority,undefined);
assert.strictEqual(quiz.ethical_values[0].value,'utilitarianism'); assert.strictEqual(quiz.ethical_values[0].agree,0.4);
b.HV.setMode('custom');assert.strictEqual(b.HV.loadAnswers().territorial_organization[0].value,'regionalism');assert.strictEqual(a.HV.getMode(),'quiz');
assert.strictEqual(b.HV.saveAnswers({}),true);assert.strictEqual(Object.keys(b.HV.loadAnswers()).length,0);
assert.strictEqual(a.HV.loadAnswers().economics[0].agree,0.7);assert.strictEqual(a.HV.getMode(),'quiz');store.hv5_mode='custom';assert.strictEqual(a.HV.getMode(),'quiz');
for(const k of Object.keys(classic))assert.strictEqual(store[k],classic[k]);
const custom=Object.fromEntries(a.ideologyScores.Legionarism.split('|').map(p=>p.split(':')));
assert.strictEqual(custom.regionalism,'Matches');assert.strictEqual(custom.centralism,undefined);assert.strictEqual(custom.disciplinarianism,undefined);
const migratedTheocracy=a.HV.cleanAnswers({authority:[{value:'theocracy',agree:0.67}]});
assert.strictEqual(migratedTheocracy.church_state_relations[0].agree,0.67);
assert.strictEqual(migratedTheocracy.authority,undefined);
const matrix=a.IDEOLOGY_MATRIX;const row=matrix.ideologies.Legionarism;
assert.strictEqual(row.s[matrix.values.indexOf('regionalism')],1);
for(const id of ['centralism','disciplinarianism']){const i=matrix.values.indexOf(id);assert.strictEqual(row.b[i],'N');assert.strictEqual(row.s[i],0);}
for(const id of Object.keys(a.resultsMapping.church_state_relations)){
  const i=matrix.values.indexOf(id);
  assert(i>=0);
  assert(Object.values(matrix.ideologies).every(profile=>['S','N'].includes(profile.b[i])));
}
assert.strictEqual(matrix.ideologies.Hoxhaism.b[matrix.values.indexOf('state_atheism')],'S');
for (const [id, label] of Object.entries({
  fichtean_instrumental_state: null,
  marxist_transitional_state: 'Marxism-Leninism',
  liberal_constitutional_state: 'Classical Liberalism',
  nazi_racial_state: 'National-Socialism'
})) {
  const index = matrix.values.indexOf(id);
  assert(index >= 0);
  assert(Object.values(matrix.ideologies).every(profile => ['S', 'N'].includes(profile.b[index])));
  if (label) assert.strictEqual(matrix.ideologies[label].b[index], 'S');
  else assert(Object.values(matrix.ideologies).every(profile => profile.b[index] === 'N'));
}
const revised=a.HV.cleanAnswers({authority:[{value:'ethical_statism',agree:0.67},{value:'organic_statism',agree:1},{value:'minarchism',agree:-0.33},{value:'anarchism',agree:-1},{value:'polycentrism',agree:0},{value:'meritocracy',agree:0.33},{value:'constitutional',agree:1}],nation:[{value:'individualism',agree:0},{value:'communitarianism',agree:0.67}],ethical_values:[{value:'collectivism',agree:-0.67}]});
assert.strictEqual(revised.state_theory.length,5);
assert.strictEqual(revised.governance_principles.length,1);
for(const id of ["meritocracy","syndicracy","technocracy","scientocracy","noocracy","epistocracy","aristocracy","stratocracy","oligarchy","kratocracy","kritarchy","demarchy"]) assert.strictEqual(a.HV.categoryOf[id],'governance_principles');
assert.strictEqual(a.HV.cleanAnswers({societal_values:[{value:'meritocracy',agree:0.67}],authority:[{value:'technocracy',agree:-0.33}]}).governance_principles.length,2);
assert.strictEqual(revised.constitutional_values.length,1);
assert.strictEqual(revised.ethical_values.find(x=>x.value==='collectivism').agree,-0.67);
assert.strictEqual(revised.state_theory.find(x=>x.value==='polycentrism').agree,0);
assert.strictEqual(a.HV.categoryOf.political_meritocracy,undefined);
assert.strictEqual(a.HV.categoryOf.individualism,'nation');
assert.strictEqual(a.HV.categoryOf.communitarianism,'nation');
assert.strictEqual(a.HV.categoryOf.collectivism,'ethical_values');
assert.strictEqual(revised.nation.length,2);
assert.strictEqual(a.HV.categoryOf.contractualism,'ethical_values');
assert.strictEqual(a.HV.categoryOf.social_contract_theory,undefined);
assert.strictEqual(a.HV.stancesByCategory('Combinationism').state_theory.some(x=>x.value==='organic_statism'),true);
assert.strictEqual(a.HV.categoryOf.organic_individualism,undefined);
const migratedPrinciples=a.HV.cleanAnswers({authority:['partocracy','neocameralism','ochlocracy','herrenvolk_democracy'].map(value=>({value,agree:0.33}))});
assert.strictEqual(migratedPrinciples.governance_principles.length,4);
assert.strictEqual(migratedPrinciples.authority,undefined);
assert(migratedPrinciples.governance_principles.some(({ value, agree }) => value === 'ethnocracy' && agree === 0.33));
const duplicateEthnocracy = a.HV.cleanAnswers({ authority: [{ value: 'herrenvolk_democracy', agree: 1 }], governance_principles: [{ value: 'ethnocracy', agree: -1 }] });
assert.deepStrictEqual(JSON.parse(JSON.stringify(duplicateEthnocracy)), { governance_principles: [{ value: 'ethnocracy', agree: -1 }] });
const dictatorships = ['constitutional_dictatorship', 'royal_dictatorship', 'sovereign_dictatorship'];
const migratedDictatorships = a.HV.cleanAnswers({ constitutional_values: dictatorships.map(value => ({ value, agree: 0.33 })) });
assert.deepStrictEqual(Array.from(migratedDictatorships.authority, ({ value }) => value), dictatorships);
assert.strictEqual(migratedDictatorships.constitutional_values, undefined);
console.log('Migration, independent tabs and custom profile passed.');

const justiceMigration=a.HV.cleanAnswers({social_control:[{value:'retributivism',agree:0.67},{value:'rehabilitationism',agree:-0.33},{value:'zero_tolerance',agree:0}]});
assert.strictEqual(justiceMigration.justice_system.length,3);
assert.strictEqual(justiceMigration.justice_system.find(x=>x.value==='rehabilitationism').agree,-0.33);
assert.strictEqual(a.HV.categoryOf.sufficientarianism,'theories_of_justice');
assert.strictEqual(a.HV.categoryOf.restorative_justice,'justice_system');

const philosophyAliases = {stirnerism:'egoism',hegelianism:'absolute_idealism',german_idealism:'idealism'};
const allPhilosophy = Object.keys(a.resultsMapping.philosophy);
assert.strictEqual(allPhilosophy.length,61);
assert.strictEqual(Object.keys(a.philosophySubcategories).length,4);
const partition = Object.values(a.philosophySubcategories).flatMap(g=>g.values);
assert.strictEqual(new Set(partition).size,61);
assert.deepStrictEqual(Array.from(partition).sort(),allPhilosophy.sort());
for (const [old,current] of Object.entries(philosophyAliases)) {
  assert.strictEqual(a.HV.canonicalValueId(old),current);
  assert(!Object.hasOwn(a.HV.categoryOf,old));
  assert.strictEqual(a.HV.cleanAnswers({philosophy:[{value:old,agree:-0.67}]}).philosophy[0].agree,-0.67);
  const merged=a.HV.cleanAnswers({philosophy:[{value:old,agree:1},{value:current,agree:0}]});
  assert.strictEqual(merged.philosophy.length,1);
  assert.strictEqual(merged.philosophy[0].value,current);
  assert.strictEqual(merged.philosophy[0].agree,0);
}
assert.strictEqual(a.HV.cleanAnswers({philosophy:[{value:'historical_materialism',agree:1},{value:'dialectical_materialism',agree:-1}]}).philosophy.length,2);
for(const [label,profile] of Object.entries(a.ideologyScores)) {
  const ids=profile.split('|').map(p=>p.split(':')[0]);
  assert.strictEqual(new Set(ids).size,ids.length,label+' repeated stance');
  assert(!ids.some(id=>Object.hasOwn(philosophyAliases,id)),label+' retired philosophy');
}
console.log('Philosophy: 61 unique values, 4 subcategories, all retired IDs migrate without duplicate scoring.');

assert.deepStrictEqual(Array.from(Object.keys(a.philosophySubcategories)),['school','epistemology','metaphysics','social_political']);
for(const [id,group] of Object.entries({aleatory_materialism:'metaphysics',palamism:'school',post_structuralism:'social_political',sophiology:'school'})){
 assert(a.philosophySubcategories[group].values.includes(id),id+' wrong subgroup');
 assert.strictEqual(a.HV.categoryOf[id],'philosophy');
 const answer=a.HV.cleanAnswers({philosophy:[{value:id,agree:0.67}]});
 assert.strictEqual(answer.philosophy[0].value,id);
 assert.strictEqual(answer.philosophy[0].agree,0.67);
}
assert(a.ideologyScores['Post-Anarchism'].includes('post_structuralism:Matches'));
for(const id of ['aleatory_materialism','palamism','sophiology']){
 assert(!Object.values(a.ideologyScores).some(s=>s.split('|').some(p=>p.startsWith(id+':'))),id+' unexpectedly assigned');
 const ranked=a.HV.rankIdeologies({philosophy:[{value:id,agree:1}]});
 assert(ranked.every(row=>Math.abs(row.probability-1/412)<1e-10),id+' should be unprofiled');
}
