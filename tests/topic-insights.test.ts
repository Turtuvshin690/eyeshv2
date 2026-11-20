import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTopicEvidence, recordTopicAnswer, readTopicEvidence, topicEvidenceKey, summarizeTopicEvidence, TOPIC_WINDOW_MS } from '../src/lib/topic-insights.ts';

const now=Date.parse('2026-10-25T08:00:00Z');
const topic='Комбинаторик';

test('empty or corrupt evidence never invents topic results', () => {
  for(const raw of [null,'null','{broken','[]','{"version":2,"answers":{}}','{"version":1,"answers":{"math-1":{"subject":"math","topic":"Test","lastCorrect":"yes","lastCheckedAt":1}}}',
    '{"version":1,"answers":{"math-other-1":{"subject":"math","topic":"Test","lastCorrect":false,"lastCheckedAt":1}}}']) {
    assert.deepEqual(parseTopicEvidence(raw),{});
  }
  assert.deepEqual(summarizeTopicEvidence({},now),[]);
  assert.deepEqual(parseTopicEvidence('{"version":1,"answers":{"biology-a32":{"subject":"biology","topic":"Test","lastCorrect":true,"lastCheckedAt":1}}}'),
    {'biology-a32':{subject:'biology',topic:'Test',lastCorrect:true,lastCheckedAt:1}});
});

test('fewer than three distinct checked questions remain insufficient regardless of retries', () => {
  withStorage(() => {
    for(let i=0;i<10;i++)recordTopicAnswer('a','math',{id:'math-20',topic},false,now+i);
    recordTopicAnswer('a','math',{id:'math-61',topic},true,now+10);
    const [row]=summarizeTopicEvidence(readTopicEvidence('a').answers,now+10);
    assert.equal(row.checked,2);
    assert.equal(row.correct,1);
    assert.equal(row.status,'insufficient');
    assert.equal(row.accuracy,null);
  });
});

test('three distinct questions support a recommendation, which changes when answers improve', () => {
  withStorage(() => {
    for(const id of ['math-20','math-61','math-89'])recordTopicAnswer('a','math',{id,topic},false,now);
    let [row]=summarizeTopicEvidence(readTopicEvidence('a').answers,now);
    assert.equal(row.checked,3);
    assert.equal(row.status,'needs-practice');
    assert.equal(row.accuracy,0);
    recordTopicAnswer('a','math',{id:'math-20',topic},true,now+1);
    recordTopicAnswer('a','math',{id:'math-61',topic},true,now+2);
    [row]=summarizeTopicEvidence(readTopicEvidence('a').answers,now+2);
    assert.equal(row.checked,3);
    assert.equal(row.correct,2);
    assert.equal(row.accuracy,67);
    assert.equal(row.status,'needs-practice');
    recordTopicAnswer('a','math',{id:'math-89',topic},true,now+3);
    [row]=summarizeTopicEvidence(readTopicEvidence('a').answers,now+3);
    assert.equal(row.status,'on-track');
    assert.equal(row.accuracy,100);
  });
});

test('old or future evidence is excluded and equal topic labels stay separate by subject', () => {
  withStorage(() => {
    recordTopicAnswer('a','math',{id:'math-20',topic},false,now-TOPIC_WINDOW_MS-1);
    recordTopicAnswer('a','math',{id:'math-61',topic},true,now+1);
    recordTopicAnswer('a','biology',{id:'biology-1',topic},false,now);
    const rows=summarizeTopicEvidence(readTopicEvidence('a').answers,now);
    assert.equal(rows.length,1);
    assert.equal(rows[0].subject,'biology');
    assert.equal(rows[0].checked,1);
    recordTopicAnswer('a','math',{id:'math-20',topic},false,now);
    assert.equal(summarizeTopicEvidence(readTopicEvidence('a').answers,now).length,2,'equal topic labels in two subjects do not merge');
  });
});

test('recommendations prioritize weak evidence, then sparse topics, then good results', () => {
  withStorage(() => {
    for(let n=1;n<=3;n++)recordTopicAnswer('a','math',{id:`math-${n}`,topic:'Good'},true,now);
    recordTopicAnswer('a','math',{id:'math-4',topic:'Sparse'},false,now);
    for(let n=5;n<=7;n++)recordTopicAnswer('a','math',{id:`math-${n}`,topic:'Weak'},false,now);
    assert.deepEqual(summarizeTopicEvidence(readTopicEvidence('a').answers,now).map(row=>row.topic),['Weak','Sparse','Good']);
  });
});

test('profiles stay separate and failed writes preserve prior evidence', () => {
  withStorage((data,storage) => {
    assert.equal(recordTopicAnswer('a','math',{id:'math-20',topic},false,now),true);
    assert.deepEqual(readTopicEvidence('b').answers,{});
    assert.deepEqual(readTopicEvidence(null).answers,{});
    assert.notEqual(topicEvidenceKey('a'),topicEvidenceKey(null));
    assert.equal(recordTopicAnswer('a','math',{id:'../other',topic},true,now),false);
    const previous=data.get(topicEvidenceKey('a'));
    storage.setItem=()=>{throw new Error('Quota exceeded');};
    assert.equal(recordTopicAnswer('a','math',{id:'math-61',topic},true,now),false);
    assert.equal(data.get(topicEvidenceKey('a')),previous);
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('Blocked');}});
    assert.equal(readTopicEvidence('a').available,false);
    assert.equal(recordTopicAnswer('a','math',{id:'math-61',topic},true,now),false);
  });
});

test('real bank ids with a variant letter are recorded', () => {
  withStorage(() => {
    assert.equal(recordTopicAnswer('a','biology',{id:'biology-a32',topic},true,now),true);
    assert.deepEqual(Object.keys(readTopicEvidence('a').answers),['biology-a32']);
  });
});

function withStorage(run:(data:Map<string,string>,storage:{getItem:(key:string)=>string|null;setItem:(key:string,value:string)=>void})=>void) {
  const data=new Map<string,string>();
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  const storage={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>{data.set(key,value);}};
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
  try {run(data,storage);} finally {
    if(original)Object.defineProperty(globalThis,'localStorage',original);
    else Reflect.deleteProperty(globalThis,'localStorage');
  }
}
