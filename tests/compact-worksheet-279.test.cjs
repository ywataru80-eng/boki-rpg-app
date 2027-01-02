'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const visualViewport = { width:320, height:568, offsetTop:0 };
let scrolls, rowY, anchors, ctrl;
const window = { visualViewport, scrollBy({ top, behavior }) {
  assert.equal(behavior, 'instant');
  assert(Number.isFinite(top));
  assert.equal(++scrolls, 1, 'single adjustment on width change');
  rowY -= Math.round(top);
}};
vm.runInNewContext(fs.readFileSync('js/controller.js','utf8'), { window });
const table = {
  closest:s=>s==='#question-form' ? table : null,
  getBoundingClientRect:()=>({left:16, right:304, width:288}),
  querySelectorAll:s=>s==='.table-input' ? anchors : []
};
const panel = {
  open:true, style:{}, dataset:{}, classList:{ contains:()=>true, toggle(){}, remove(){} },
  getBoundingClientRect(){
    const top = parseFloat(this.style.top)||0, height = Math.min(371,parseFloat(this.style.maxHeight)||380);
    return {top,bottom:top+height,height,left:8,right:312,width:304};
  }
};
const scenario = ({ y, count=3, index=2, changed=true, offset=0, height=568, fits=true, move=0 }) => {
  scrolls=0; rowY=y+offset;
  Object.assign(visualViewport,{offsetTop:offset,height});
  ctrl=Object.assign(Object.create(window.AppController.prototype), {
    document:{documentElement:{}}, expression:'147000÷3', calculator:{value:'147000'}, draft:{amount:'49,000'}
  });
  anchors=Array.from({length:count},(_,i)=>({
    closest:s=>s==='td[data-column-key="あなたの記入"]'||s==='.table-question-wrap'?table:null,
    value:String(i), getBoundingClientRect() {
      const top=rowY+i*51;
      return {left:149,right:303,width:154,top,bottom:top+44,height:44};
    }
  }));
  const input=anchors[index];
  ctrl.calculatorTarget=input;
  ctrl.calculatorPlacement={input,viewportWidth:changed?568:320};
  const snapshot=()=>JSON.stringify([anchors,ctrl.calculator,ctrl.draft,ctrl.expression]);
  const before=snapshot();
  for(let i=0;i<3;i++){
    ctrl.positionCalculatorNearTarget(input,panel,true);
    const r=panel.getBoundingClientRect();
    assert(r.top>=offset+7&&r.bottom<=offset+height-7&&r.height>=119);
    for(const field of fits ? anchors : [input]){
      const f=field.getBoundingClientRect();
      assert(f.top>=offset&&f.bottom<=offset+height);
      assert(f.bottom+7<=r.top||f.top-7>=r.bottom,JSON.stringify({y,index,offset,r,f}));
    }
    assert.equal(scrolls,move);
    assert.equal(ctrl.calculatorTarget,input);
    assert.equal(snapshot(),before);
  }
};
for(const offset of [0,81.25]){
  for(const index of [0,1,2]){
    // At this scroll offset the amount fits but both account rows used to be covered.
    for(const y of [8,177.109375,225,413.75]) scenario({y,index,offset});
    for(const y of [-113.890625,468])scenario({y,index,offset,move:1});
  }
  scenario({y:-45,index:2,offset,changed:false,fits:false});
  scenario({y:-270,count:18,index:8,offset,fits:false});
  scenario({y:4,index:0,offset,height:260,fits:false});
}
console.log('PASS compact worksheet rotation, repeated resize, toolbar, long table and keyboard');
