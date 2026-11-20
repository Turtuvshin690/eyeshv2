import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyDateKey, nextDailyResetAt, parseDailyGoal, dailyGoalKey, readDailyGoal, setDailyGoalTarget, recordDailyAnswer, streakKey, readStreak } from '../src/lib/daily-goal.ts';

const now = Date.parse('2026-10-25T08:00:00Z');

test('daily goals follow Ulaanbaatar midnight including month and year boundaries', () => {
  assert.equal(dailyDateKey(Date.parse('2026-10-25T15:59:59.999Z')),'2026-10-25');
  assert.equal(dailyDateKey(Date.parse('2026-10-25T16:00:00Z')),'2026-10-26');
  assert.equal(nextDailyResetAt(now),Date.parse('2026-10-25T16:00:00Z'));
  assert.equal(dailyDateKey(Date.parse('2026-12-31T16:00:00Z')),'2027-01-01');
  assert.equal(nextDailyResetAt(Date.parse('2026-02-28T15:59:59Z')),Date.parse('2026-02-28T16:00:00Z'));
});

test('new and corrupt goals use a real empty day with a default target of ten', () => {
  for(const raw of [null,'{broken','null','[]','{"version":2}','{"version":1,"target":999,"day":"2026-10-25","answeredIds":[]}']) {
    assert.deepEqual(parseDailyGoal(raw,now),{version:1,day:'2026-10-25',target:10,answeredIds:[]});
  }
  const saved={version:1,day:'2026-10-25',target:5,answeredIds:['math-1','math-1','biology-1']};
  assert.deepEqual(parseDailyGoal(JSON.stringify(saved),now).answeredIds,['math-1','biology-1']);
  assert.deepEqual(parseDailyGoal(JSON.stringify({...saved,answeredIds:['biology-a32','social-studies-d12']}),now).answeredIds,['biology-a32','social-studies-d12']);
  assert.deepEqual(parseDailyGoal(JSON.stringify(saved),now+86400000),{...saved,day:'2026-10-26',answeredIds:[]});
});

test('checked practice and review answers count once per day across subjects and modes', () => {
  withStorage(() => {
    assert.equal(recordDailyAnswer('a','math-1','practice',now),true);
    recordDailyAnswer('a','math-1','practice',now);
    recordDailyAnswer('a','math-1','review',now);
    recordDailyAnswer('a','biology-1','review',now);
    recordDailyAnswer('a','physics-1','mock',now);
    recordDailyAnswer('a','biology-a32','practice',now);
    assert.deepEqual(readDailyGoal('a',now).goal.answeredIds,['math-1','biology-1','biology-a32']);
    assert.equal(readDailyGoal('b',now).goal.answeredIds.length,0);
    assert.equal(readDailyGoal(null,now).goal.answeredIds.length,0);
    assert.notEqual(dailyGoalKey('a'),dailyGoalKey(null));
    recordDailyAnswer('a','math-1','practice',now+86400000);
    assert.deepEqual(readDailyGoal('a',now+86400000).goal.answeredIds,['math-1']);
  });
});

test('changing a goal preserves all checked questions and persists across reads', () => {
  withStorage(() => {
    for(let i=1;i<=6;i++)recordDailyAnswer('a',`math-${i}`,'practice',now);
    for(const target of [5,10,20] as const) {
      assert.equal(setDailyGoalTarget('a',target,now),true);
      assert.equal(readDailyGoal('a',now).goal.target,target);
      assert.equal(readDailyGoal('a',now).goal.answeredIds.length,6);
    }
    assert.equal(readDailyGoal('a',now+86400000).goal.target,20);
    assert.equal(readDailyGoal('a',now+86400000).goal.answeredIds.length,0);
  });
});

test('failed writes and invalid inputs preserve saved progress', () => {
  withStorage((data,storage) => {
    recordDailyAnswer('a','math-1','practice',now);
    const saved=data.get(dailyGoalKey('a'));
    assert.equal(recordDailyAnswer('a','../other','practice',now),false);
    assert.equal(setDailyGoalTarget('a',999,now),false);
    assert.equal(data.get(dailyGoalKey('a')),saved);
    storage.setItem=()=>{throw new Error('Quota exceeded');};
    assert.equal(recordDailyAnswer('a','math-2','review',now),false);
    assert.equal(setDailyGoalTarget('a',5,now),false);
    assert.equal(data.get(dailyGoalKey('a')),saved);
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('Blocked');}});
    assert.equal(readDailyGoal('a',now).available,false);
    assert.equal(recordDailyAnswer('a','math-2','practice',now),false);
    assert.equal(recordDailyAnswer('a','math-2','mock',now),true);
  });
});

test('streaks count consecutive active days in Ulaanbaatar and keep the best', () => {
  withStorage(() => {
    assert.equal(recordDailyAnswer('a','math-1','practice',now),true);
    assert.deepEqual(readStreak('a',now),{current:1,best:1,available:true});
    recordDailyAnswer('a','math-2','review',now);
    recordDailyAnswer('a','physics-1','mock',now+3600000);
    assert.equal(readStreak('a',now).current,1);
    recordDailyAnswer('a','math-3','practice',now+86400000);
    assert.equal(readStreak('a',now+86400000).current,2);
    recordDailyAnswer('a','math-4','practice',now+3*86400000);
    assert.equal(readStreak('a',now+3*86400000).current,1);
    assert.equal(readStreak('a',now+3*86400000).best,2);
    assert.equal(readStreak('a',now+2*86400000).current,0);
    assert.equal(readStreak('a',now+2*86400000).best,2);
    assert.equal(readStreak('b',now).current,0);
    assert.equal(readStreak(null,now).current,0);
    assert.notEqual(streakKey('a'),streakKey(null));
    recordDailyAnswer('a','math-5','practice',now+4*86400000);
    assert.equal(readStreak('a',now+4*86400000).current,2);
  });
});

test('corrupt streak saves are ignored and failed writes preserve the old streak', () => {
  withStorage((data,storage) => {
    localStorage.setItem(streakKey('a'),'{broken');
    recordDailyAnswer('a','math-1','practice',now);
    assert.deepEqual(readStreak('a',now),{current:1,best:1,available:true});
    localStorage.setItem(streakKey('a'),'{"version":1,"lastDay":"2026-10-25","streak":0,"best":0}');
    recordDailyAnswer('a','math-2','practice',now);
    assert.equal(readStreak('a',now).current,1);
    localStorage.setItem(streakKey('a'),'{"version":1,"lastDay":"2026-10-24","streak":3,"best":7}');
    recordDailyAnswer('a','math-3','practice',now);
    assert.equal(readStreak('a',now).current,4);
    assert.equal(readStreak('a',now).best,7);
    const saved=data.get(streakKey('a'));
    storage.setItem=()=>{throw new Error('Quota exceeded');};
    recordDailyAnswer('a','math-4','practice',now+86400000);
    assert.equal(data.get(streakKey('a')),saved);
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('Blocked');}});
    assert.equal(readStreak('a',now).available,false);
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
