'use strict';
// Form constraints do not run for readonly inputs. Reject a malformed
// keyboard draft before reading the answer or touching any durable state.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const env={window:{}};
vm.runInNewContext(fs.readFileSync('js/controller.js','utf8'),env);
const submit=env.window.AppController.prototype.submit;
const stop=new Error('reached answer reader');
let valid=0, invalid=0;
for(const mode of ['story','training','review','exam']) for(const readOnly of [true,false]){
  for(const [value,signed,ok] of [
    ['',false,true],['0',false,true],['358000',false,true],['３５８，０００',false,true],
    ['358,000',false,true],['-35,800',true,true],['9007199254740991',false,true],
    ['3,58000',false,false],['358e3',false,false],['35,8000',false,false],
    ['358,000,',false,false],['358000.0',false,false],['0x57670',false,false],
    ['-358000',false,false],['-',true,false],['-3,58000',true,false],
    ['9007199254740992',false,false],[' ',false,false],['--1',true,false]
  ]){
    const calls=[],phase=mode==='exam'?null:{phase:'I'};
    const field={value,readOnly,dataset:{signedAmount:String(signed)},getAttribute:()=> '取引後の残高',focus:()=>calls.push('focus')};
    let present=true,notice;
    const form={querySelectorAll:sel=>{assert.equal(sel,'.amount-input:not(:disabled)');return [{value:'1,234'},field];},
      contains:el=>el===field&&present,closest:()=>true};
    const controller={formatAmount:env.window.AppController.prototype.formatAmount,document:{getElementById:()=>form},questions:{L001:{id:'L001'}},currentId:'L001',
      view:{readAnswer(){throw stop;},showNotice(text,args){assert(text.includes('取引後の残高'));notice=args;}},
      selectCalculatorTarget:el=>{assert.equal(el,field);calls.push('target');},clearCalculator:()=>calls.push('clear'),
      updateCalculatorDisplay:()=>calls.push('display'),
      learningFlow:phase,model:{state:{mode}},isExamExpired:()=>false};
    if(ok){
      assert.throws(()=>submit.call(controller),err=>err===stop,value);valid++;
    }else{
      assert.equal(submit.call(controller),false,value);invalid++;
      assert.equal(controller.submitting,undefined);assert.equal(field.value,value);
      assert.equal(controller.learningFlow,phase);assert.deepEqual(calls,[]);
      notice.onConfirm();assert.deepEqual(calls,readOnly?['focus','target','clear','display']:['focus']);
      calls.length=0;present=false;notice.onConfirm();assert.deepEqual(calls,[]);
    }
  }
}
assert.deepEqual([valid,invalid],[56,96]);
console.log('PASS restored amount guard',{valid,invalid});

// The isolated adapter defines its own numeric contract. Its valid unit
// price and signed cash flows must pass the guard after a draft reload.
for (const file of ['js/view.js','tests/helpers/foundation-extension-adapter.js'])
  vm.runInNewContext(fs.readFileSync(file,'utf8'),env);
const formatAmount=env.window.FoundationExtensionAdapter.ExtensionController.prototype.formatAmount;
let checked=0;
for (const readOnly of [false,true]) {
  for (const [value,precision,signed,ok] of [
    ['1,200.01',2,false,true],['0.33',2,false,true],['-5,870',0,true,true],['0',0,true,true],
    ['1,200.005',2,false,false],['1,200.',2,false,false],['-1.00',2,false,false],
    ['1,20.01',2,false,false],['120001e-2',2,false,false],['-5,870.0',0,true,false],
    ['-',0,true,false],['10000000000000',0,true,false]
  ]) {
    const field={value,readOnly,dataset:{extensionPrecision:String(precision),extensionSigned:String(signed)},
      getAttribute:()=> '金額',setSelectionRange:()=>assert.fail('moved real caret')};
    const form={querySelectorAll:()=>[field]};
    let notices=0;
    const controller={formatAmount,document:{getElementById:()=>form},currentId:'EXT',questions:{EXT:{id:'EXT'}},
      view:{readAnswer(){throw stop;},showNotice(){notices++;}},
      learningFlow:{phase:'I'},model:{state:{mode:'training'}}};
    if(ok)assert.throws(()=>submit.call(controller),e=>e===stop,value);
    else assert.equal(submit.call(controller),false,value);
    assert.equal(notices,ok?0:1,value);assert.equal(field.value,value);checked++;
  }
}
assert.equal(checked,24);
console.log('PASS isolated precision and sign',checked);
