// Verify v5 answer migration, independent custom storage, and the maintainer's custom data.
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const store = {
    quizAnswers: JSON.stringify({ nation: [{value:'egoism',agree:0.6}], authority:[{value:'representative_democracy',agree:1}], economics:[{value:'corporatism',agree:0.7}] }),
    customQuizAnswers: JSON.stringify({ territorial_organization: [{value:'regionalism',agree:1}] })
};
const classic = {...store};
const ctx = { localStorage: {getItem: k => Object.prototype.hasOwnProperty.call(store,k) ? store[k] : null, setItem: (k,v) => {store[k]=String(v)}}, console };
vm.createContext(ctx);
for(const f of ['data.js','scoring.js','ideology_matrix.js']) vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(/^const /gm,'var '),ctx);
const HV=ctx.HV;
const quiz=HV.loadAnswers();
assert.strictEqual(quiz.philosophy[0].value,'egoism');
assert.strictEqual(quiz.economics[0].agree,0.7);
assert.strictEqual(quiz.authority,undefined);
store.hv5_mode='custom';
assert.strictEqual(HV.loadAnswers().territorial_organization[0].value,'regionalism');
HV.saveAnswers({});
assert.strictEqual(Object.keys(HV.loadAnswers()).length,0);
store.hv5_mode='quiz';
assert.strictEqual(HV.loadAnswers().economics[0].agree,0.7);
for(const k of Object.keys(classic)) assert.strictEqual(store[k],classic[k]);
const custom=Object.fromEntries(ctx.ideologyScores.Legionarism.split('|').map(p=>p.split(':')));
assert.strictEqual(custom.regionalism,'1');
assert.strictEqual(custom.centralism,undefined);
assert.strictEqual(custom.disciplinarianism,undefined);
assert.strictEqual(ctx.IDEOLOGY_MATRIX.ideologies.Legionarism.s[ctx.IDEOLOGY_MATRIX.values.indexOf('regionalism')],1);
console.log('Integration migration, separate storage and profile checks passed.');
