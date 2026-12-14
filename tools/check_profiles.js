const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const store={},ctx={localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=String(v)}}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','profiles.js'),'utf8').replace(/^const /gm,'var '),ctx);
const p=ctx.HVProfiles;
assert.strictEqual(p.load().length,0);
assert.strictEqual(p.save('empty',{}),false);
const answers={economics:[{value:'corporatism',agree:0.7}]};
assert.strictEqual(p.save('Sample',answers),true);
answers.economics[0].agree=1;
assert.strictEqual(p.load()[0].answers.economics[0].agree,0.7);
assert.strictEqual(p.save('Custom',answers,'custom'),true);
assert.strictEqual(p.load()[0].mode,'custom');
assert.strictEqual(p.remove(p.load()[0].id),true);
assert.strictEqual(p.load().length,1);
for(let i=1;i<100;i++)assert.strictEqual(p.save('Profile '+i,answers),true);
assert.strictEqual(p.load().length,100);assert.strictEqual(p.save('Overflow',answers),false);assert.strictEqual(p.load().length,100);
store.hv5_savedProfiles='not json';
assert.strictEqual(p.load().length,0);

const legacy = (id, mode, name = 'Before clearing 12/14/2026, 1:00:00 PM') => ({id, name, mode, answers});
store.hv5_savedProfiles=JSON.stringify([
  legacy('q-new','quiz'), legacy('c-new','custom'),
  legacy('q-old','quiz'), legacy('manual','quiz','My profile'), legacy('c-old','custom')
]);
assert.deepStrictEqual(Array.from(p.load(),r=>r.id),['q-new','c-new','manual']);
assert.deepStrictEqual(JSON.parse(store.hv5_savedProfiles).map(r=>r.id),['q-new','c-new','manual']);
assert.strictEqual(p.save('Before clearing 12/14/2026, manual name',answers,'quiz'),true);
assert.strictEqual(p.backup(answers,'quiz'),true);
assert.strictEqual(p.backup(answers,'quiz'),true);
assert.strictEqual(p.backup(answers,'custom'),true);
assert.strictEqual(p.load().length,4);
assert.strictEqual(p.load().filter(r=>r.automatic===true).length,2);
assert(p.load().some(r=>r.automatic===false && r.name.includes('manual name')));
assert(p.load().some(r=>r.id==='manual'));
const latest=p.load().find(r=>r.automatic && r.mode==='quiz');
assert.strictEqual(p.backup({},'quiz'),false);
assert.strictEqual(p.load().find(r=>r.automatic && r.mode==='quiz').id,latest.id);
store.hv5_savedProfiles=JSON.stringify([legacy('last-auto','quiz'),...Array.from({length:99},(_,i)=>legacy('m'+i,'quiz','Manual '+i))]);
assert.strictEqual(p.backup(answers,'quiz'),true);
assert.strictEqual(p.load().length,100);
assert.strictEqual(p.backup(answers,'custom'),false);
assert.strictEqual(p.load().filter(r=>r.automatic===true).length,1);
assert.strictEqual(p.load().filter(r=>r.name.startsWith('Manual ')).length,99);

console.log('Saved profile checks passed.');
