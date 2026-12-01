const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('../engine.js');
const { resolve, setPayload, description } = require('../stop-data.js');
const app = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
function harness(rows) {
  setPayload(null);
  const elements = {
    '#embedded-data': {textContent: JSON.stringify({rows})},
    '#side': {value:'all'}, '#order': {value:'1,2,3'}, '#contracts': {value:'1'},
    '#cost': {value:'0'}, '#year': {value:'2026'}, '#from': {value:''}, '#to': {value:''},
    '#last': {value:'30'}, '#slEnabled': {checked:false}, '#slCut': {value:'550'},
    '#slValue': {}, '#slApply': {}, '#slPending': {}, '#slInfo': {}, '#criticalInfo': {}
  };
  const ctx = vm.createContext({PuloEngine:E, window:{PuloComparisonStops:{resolve,description}},
    document:{querySelector:s=>elements[s]}, Intl, console});
  vm.runInContext(app.slice(0,app.indexOf('function table(')),ctx);
  vm.runInContext(app.split('\n').find(line=>line.startsWith('function transformedForMoney(')),ctx);
  // The production handlers exercise staging; render observes the production filter.
  vm.runInContext('let renders=0; function render(){renders++;baseFilter();}',ctx);
  const start=app.indexOf("$('#slCut').oninput=updateSLControls");
  vm.runInContext(app.slice(start,app.indexOf("$('#search').oninput=renderOperations",start)),ctx);
  const run=s=>vm.runInContext(s,ctx);
  return {elements,run,ids:()=>Array.from(run('baseFilter()'),r=>r.id)};
}
const row=(day,order,sl,original=-100,protectedValue=-50)=>({id:`OP_${day}-01-2026__${order}`,date:`2026-01-${day}`,side:'COMPRA',original,protected:protectedValue,tamanhoStop:sl});
test('SL source uses GIO API first, validates metadata identity, and never imputes missing values',()=>{
  const r=E.normalize([row('02',1,'500,0')])[0];
  const metadata={stops:{[r.id]:{date:r.date,side:r.side,sl:550}}};
  assert.equal(resolve(r,metadata),500);
  assert.equal(resolve({...r,initialStop:null},metadata),550);
  assert.equal(resolve({...r,initialStop:null,side:'VENDA'},metadata),null);
  assert.equal(resolve({...r,initialStop:null,date:'2026-01-03'},metadata),null);
  for(const raw of ['',null,undefined,0,-10])assert.equal(resolve(E.normalize([row('02',1,raw)])[0],{stops:{}}),null);
});
test('Apply stages activation, slider edits and deactivation across automatic recomputations',()=>{
  const rows=[row('02',1,499),row('02',2,500),row('02',3,550),row('05',1,null)];
  const h=harness(rows), e=h.elements, all=rows.map(r=>r.id);
  assert.deepEqual(h.ids(),all);
  e['#slEnabled'].checked=true;e['#slEnabled'].onchange();
  e['#slCut'].value='500';e['#slCut'].oninput();e['#slCut'].onchange();
  assert.equal(h.run('renders'),0);assert.deepEqual(h.ids(),all);
  e['#slApply'].onclick();assert.deepEqual(h.ids(),[all[0],all[3]]);
  assert.equal(h.run('renders'),1);assert(e['#slApply'].disabled);
  e['#slCut'].value='450';e['#slCut'].oninput();
  // Recalculate for an unrelated global control: pending 450 must not leak.
  e['#order'].value='1,2';assert.deepEqual(h.ids(),[all[0],all[3]]);
  assert.match(e['#slPending'].textContent,/pendente/);assert.match(e['#slInfo'].textContent,/≥ 500/);
  e['#slApply'].onclick();assert.deepEqual(h.ids(),[all[3]]);
  e['#slEnabled'].checked=false;e['#slEnabled'].onchange();assert.deepEqual(h.ids(),[all[3]]);
  e['#slApply'].onclick();assert.deepEqual(h.ids(),[all[0],all[1],all[3]]);
  assert(e['#slInfo'].hidden);
});
test('all seven combinations preserve order IDs; paired zeros and pending coverage survive the cut',()=>{
  const rows=[row('02',1,450,10,0),row('02',2,550,20,null),row('02',3,500,30,40)];
  const h=harness(rows);
  for(const combination of ['1','2','3','1,2','1,3','2,3','1,2,3']){
    h.elements['#order'].value=combination;
    assert.deepEqual(h.ids(),rows.filter(r=>combination.split(',').includes(r.id.at(-1))).map(r=>r.id));
  }
  h.elements['#slEnabled'].checked=true;h.elements['#slApply'].onclick();
  assert.deepEqual(h.ids(),[rows[0].id,rows[2].id]);
  assert.equal(h.run("E.paired(baseFilter().filter(r=>r.protected!==null),'operations').b.total"),40);
});
test('critical selection uses a common full-day interval before SL filtering',()=>{
  const h=harness([row('02',1,550,100,100),row('02',2,450,-300,-100),row('05',1,450,400,100)]);
  h.run("period='critical'");
  assert.equal(h.ids().length,3);
  assert.match(h.elements['#criticalInfo'].innerHTML,/02\/01\/2026/);
  h.elements['#slEnabled'].checked=true;h.elements['#slApply'].onclick();
  assert.equal(h.ids().length,2);
  assert.match(h.elements['#criticalInfo'].innerHTML,/02\/01\/2026/);
  assert.match(h.elements['#criticalInfo'].innerHTML,/pregões completos/);
});

test('shared API stops require an exact reconciliation and refresh without stale values',()=>{
  const r=E.normalize([row('02',1,null)])[0];
  const op={id:r.id,dataHoraIso:r.date+'T12:00:00-03:00',lado:r.side,pontos:r.original,tamanhoStop:500};
  setPayload({operacoes:[op]});assert.equal(resolve(r,{stops:{}}),500);
  setPayload({operacoes:[{...op,tamanhoStop:550}]});assert.equal(resolve(r,{stops:{}}),550);
  for(const variant of [{...op,lado:'VENDA'},{...op,pontos:op.pontos+1},{...op,dataHoraIso:'2026-01-03T12:00:00'},{...op,tamanhoStop:null}]){
    setPayload({operacoes:[variant]});assert.equal(resolve(r,{stops:{}}),null);
  }
  setPayload({operacoes:[op,op]});assert.equal(resolve(r,{stops:{}}),null);
  setPayload(null);assert.equal(resolve(r,{stops:{}}),null);
});
