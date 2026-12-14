const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const storage = new Map();
const context = vm.createContext({
    structuredClone,
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    btoa: text => Buffer.from(text, 'latin1').toString('base64'),
    atob: text => Buffer.from(text, 'base64').toString('latin1')
});
for (const name of ['data', 'scoring', 'share', 'profiles', 'nation']) {
    vm.runInContext(fs.readFileSync(path.join(root, name + '.js'), 'utf8'), context, { filename: name + '.js' });
}
const { HV, HVNation, HVShare, HVProfiles, catalog } = vm.runInContext(
    '({HV, HVNation, HVShare, HVProfiles, catalog: resultsMapping.nation})', context);
const nodes = JSON.parse(fs.readFileSync(path.join(root, 'questions_tree.json'))).nation;
const tree = new Map(nodes.map(node => [node.id, node]));
const expectedValues = ['Cosmopolitanism', 'anationalism', 'civic_nationalism', 'cultural_nationalism',
    'religious_nationalism', 'ethnic_nationalism', 'pan_nationalism', 'racial_nationalism', 'Tribalism',
    'communitarianism', 'romantic_nationalism', 'civilizationism', 'multiculturalism', 'individualism',
    'dynastic_loyalty', 'constitutional_patriotism', 'localism', 'assimilationism', 'ethnopluralism'];
assert.deepEqual(Object.keys(catalog).sort(), expectedValues.sort());
assert.equal(tree.size, nodes.length);
assert.equal(nodes[0].id, 'q1');
const primaryCandidates = new Set();
const secondaryCandidates = new Set();
for (const node of nodes) {
    assert(node.text.trim());
    assert.equal(new Set(node.options.map(option => option.id)).size, node.options.length);
    for (const option of node.options) {
        assert(option.id.startsWith(node.id + '_'));
        assert(option.text.trim());
        for (const target of [option.next, option.ifRetains, option.ifPositive].filter(Boolean)) assert(tree.has(target));
        if (option.value) assert(Object.hasOwn(catalog, option.value));
        if (option.role === 'primary') primaryCandidates.add(option.value);
        if (option.role === 'secondary') secondaryCandidates.add(option.value);
    }
    if (node.subject) {
        assert(Object.hasOwn(catalog, node.subject));
        assert(tree.has(node.whenAssessed) && tree.has(node.otherwise));
    }
}
assert.deepEqual([...primaryCandidates].sort(), expectedValues);
assert.deepEqual([...secondaryCandidates].sort(), expectedValues);

const transitions = new Map(nodes.map(node => {
    const next = new Set(node.options.flatMap(option => [option.next, option.ifRetains, option.ifPositive].filter(Boolean)));
    for (const id of [node.whenAssessed, node.otherwise].filter(Boolean)) next.add(id);
    if (node.id === 'q33') for (const id of ['q33a','q33b','q33c','q33d','q33e','q33f','q33g','q34']) next.add(id);
    if (node.id === 'q34') next.add('q35');
    return [node.id, next];
}));
function reachable(start) {
    const visited = new Set();
    function visit(id) {
        if (visited.has(id)) return;
        visited.add(id);
        for (const next of transitions.get(id)) visit(next);
    }
    visit(start);
    return visited;
}
assert.equal(reachable('q1').size, nodes.length);
for (const node of nodes) assert(reachable(node.id).has('q35'), node.id + ' cannot reach confirmation');


function step(state, question, letter, rating) {
    assert.equal(state.node, question);
    const option = tree.get(question).options.find(entry => entry.id === question + '_' + letter);
    assert(option, question + '_' + letter);
    HVNation.choose(state, option);
    if (rating !== undefined) {
        assert.equal(state.node, 'rate');
        HVNation.rate(state, rating);
    }
    HVNation.resolve(state, tree);
}
function traversal(steps) {
    const state = HVNation.start();
    for (const args of steps) step(state, ...args);
    return state;
}
const classify = state => HV.cleanAnswers({ nation: state.rows, nationContext: state.context });
function featured(state, primary, secondary) {
    const answers = classify(state);
    assert.equal(HV.primaryOf(answers.nation), primary);
    assert.deepEqual(Array.from(answers.nation.filter(item => item.role === 'secondary'), item => item.value).sort(), secondary.sort());
}
const affirm = ['q1', 'a'];
const supplementary = ['q9', 'a'];
const civicReligious = traversal([affirm, ['q2','a',0.67], supplementary, ['q11','d'], ['q12','a',1],
    ['q13','d'], ['q14','c'], ['q15','c'], ['q16','d'], ['q18','b'], ['q28','a'],
    ['q29','a',0.33], ['q29a','a'], ['q30','e'], ['q31','e']]);
assert.equal(civicReligious.node, 'q33a');
step(civicReligious, 'q33a','a');
assert.equal(civicReligious.node,'q34');
featured(civicReligious, 'civic_nationalism', ['religious_nationalism','assimilationism']);

const reverse = traversal([affirm, ['q2','c',0.33], supplementary, ['q10','a',1], ['q11','d'],
    ['q13','d'], ['q14','c'], ['q15','c'], ['q16','d'], ['q18','b'], ['q28','a'],
    ['q29','a',0.67], ['q29a','a'], ['q30','e'], ['q31','e']]);
featured(reverse, 'religious_nationalism', ['civic_nationalism','assimilationism']);

for (const [letter, value] of [['a','civic_nationalism'], ['b','cultural_nationalism'], ['c','religious_nationalism'],
    ['d','ethnic_nationalism'], ['f','romantic_nationalism']]) {
    const state = traversal([affirm, ['q2',letter,0.67], supplementary]);
    while (state.node !== 'q16') {
        const node = tree.get(state.node);
        const choice = ['cultural_nationalism', 'religious_nationalism', 'romantic_nationalism'].includes(node.subject);
        step(state, node.id, choice ? 'a' : node.options.at(-1).id.at(-1), choice ? 1 : undefined);
    }
    step(state, 'q16','a',0.33);
    assert.equal(state.node,'q17');
    assert.equal(HV.primaryOf(classify(state).nation), value);
    assert(state.rows.some(item => item.value === 'pan_nationalism' && item.role === 'secondary'));
}
const pan = traversal([affirm, ['q2','g',1], ['q9','b'], ['q15','c']]);
assert.equal(pan.node, 'q17');
assert.equal(pan.rows.length, 1);

const anational = traversal([['q1','d'], ['q4','a'], ['q3','a'], ['q6','b',1], ['q9','d'],
    ['q18','a'], ['q19','a',0.67], ['q21','a',0.33]]);
featured(anational, 'anationalism', ['Cosmopolitanism','individualism']);
const individual = traversal([['q1','c'], ['q4','d'], ['q3','b'], ['q7','a',0.33], ['q9','e'],
    ['q18','a'], ['q19','a',1], ['q20','a',0.67]]);
featured(individual, 'individualism', ['Cosmopolitanism','anationalism']);
const civilization = traversal([['q1','b'], ['q3','c'], ['q8','a',0.33], ['q9','e'], ['q18','a'],
    ['q19','c'], ['q20','d'], ['q21','d'], ['q22','a',0.67], ['q23','d'], ['q24','d'],
    ['q25','a',1], ['q26','d'], ['q28','a'], ['q29','e'], ['q30','e'], ['q31','a',0.67]]);
featured(civilization, 'civilizationism', ['communitarianism','localism','ethnopluralism']);
const rejection = traversal([['q1','c'], ['q4','c'], ['q3','c'], ['q8','c',1]]);
assert.equal(rejection.context.records.q4, 'q4_c');
featured(rejection, 'dynastic_loyalty', []);
const constitutional = traversal([['q1','b'], ['q3','c'], ['q8','d',0.33], ['q9','c'], ['q10','a',1]]);
featured(constitutional, 'constitutional_patriotism', ['civic_nationalism']);
const ethnic = traversal([affirm, ['q2','d',1], ['q9','e'], ['q18','b'], ['q28','a'],
    ['q29','a',0.67], ['q29a','c'], ['q30','e'], ['q31','e']]);
assert.equal(ethnic.node,'q33c');
step(ethnic,'q33c','b');
assert.equal(ethnic.context.records.q33c,'q33c_b');
featured(ethnic,'ethnic_nationalism',['assimilationism']);

const neutral = traversal([affirm, ['q2','a',1], supplementary, ['q11','c',0], ['q12','c',-1]]);
featured(neutral, 'civic_nationalism', []);
assert.deepEqual(Array.from(neutral.rows, item => item.agree), [1,0,-1]);
HVNation.clearPrimary(neutral);
featured(neutral, null, ['civic_nationalism']);

const heritage = traversal([affirm, ['q2','h'], supplementary, ['q10','b'], ['q11','b'], ['q12','b'],
    ['q13','b'], ['q14','c'], ['q15','c'], ['q16','d'], ['q18','c'], ['q28','a'], ['q29','e'], ['q30','e'], ['q31','b']]);
assert.equal(heritage.rows.length,0);
assert.equal(heritage.context.records.q12,'q12_b');
assert.equal(heritage.context.records.q31,'q31_b');
assert.equal(heritage.node,'q34');
const declined = traversal([affirm, ['q2','a',-0.33]]);
assert.equal(declined.node,'retry');
assert.equal(declined.retry,'q2');
assert.equal(declined.rows[0].role,'assessed');

const saved = classify(civicReligious);
assert.deepEqual(HVShare.decode(HVShare.encode(saved)), saved);
const legacy = { nation: [{ value: 'civic_nationalism', agree: 0.33 }, { value: 'religious_nationalism', agree: 1 }] };
assert.equal(HV.primaryOf(HVShare.decode(HVShare.encode(legacy)).nation), 'religious_nationalism');
assert.equal(HV.primaryOf(HV.cleanAnswers({ nation: legacy.nation.map(item => ({ ...item, role: 'primary' })) }).nation), null);
const withoutPrimary = classify(neutral);
assert.equal(HV.primaryOf(HVShare.decode(HVShare.encode(withoutPrimary)).nation), null);
assert(HV.saveAnswers(saved, 'quiz'));
assert(HV.saveAnswers(withoutPrimary, 'custom'));
assert.deepEqual(HV.loadAnswers('quiz'), saved);
assert.deepEqual(HV.loadAnswers('custom'), withoutPrimary);
assert(HVProfiles.save('Composition', saved, 'quiz'));
assert.deepEqual(HV.cleanAnswers(HVProfiles.load()[0].answers), saved);
assert.deepEqual(HV.rankIdeologies(saved), HV.rankIdeologies({ nation: saved.nation.map(({ value, agree }) => ({ value, agree })) }));

const edit = HVNation.start(saved, true);
HVNation.revise(edit, 'religious_nationalism', 1, 'primary');
featured(edit,'religious_nationalism',['civic_nationalism','assimilationism']);
HVNation.revise(edit, 'religious_nationalism', 0);
featured(edit,null,['civic_nationalism','assimilationism']);
assert.equal(edit.context.records.q33a, undefined);
HVNation.revise(edit, 'civic_nationalism', null);
assert(!edit.rows.some(item => item.value === 'civic_nationalism'));

console.log('Nation tree, independent ratings and hierarchy, contextual branches, normalization, profiles, sharing and scoring parity passed.');
