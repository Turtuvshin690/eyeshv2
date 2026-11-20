import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBookmarks, bookmarkSubject, bookmarkKey, readBookmarks, changeBookmark } from '../src/lib/bookmarks.ts';

test('bookmark storage validates ids, ignores corrupt data, and removes duplicates', () => {
  assert.deepEqual(parseBookmarks(JSON.stringify({version:1,ids:['math-5','math-5','social-studies-12']})),['math-5','social-studies-12']);
  for (const raw of [null,'null','{broken','[]','{"version":2,"ids":["math-1"]}','{"version":1,"ids":"bad"}']) {
    assert.deepEqual(parseBookmarks(raw),[]);
  }
  assert.deepEqual(parseBookmarks(JSON.stringify({version:1,ids:['math-1',12,'../other','math-0']})),['math-1']);
  assert.equal(bookmarkSubject('social-studies-12'),'social-studies');
  assert.equal(bookmarkSubject('social-studies-a1'),'social-studies');
  assert.equal(bookmarkSubject('biology-a32'),'biology');
  assert.deepEqual(parseBookmarks(JSON.stringify({version:1,ids:['biology-a32','math-d36']})),['biology-a32','math-d36']);
  assert.equal(bookmarkSubject('../other'),null);
});

test('toggle and removal persist across reads and stay within the active account', () => {
  withStorage(data => {
    assert.equal(changeBookmark('a','math-5'),true);
    assert.deepEqual(readBookmarks('a').ids,['math-5']);
    assert.deepEqual(readBookmarks('b').ids,[]);
    assert.deepEqual(readBookmarks(null).ids,[]);
    assert.notEqual(bookmarkKey('a'),bookmarkKey(null));
    changeBookmark('a','math-5',true);
    changeBookmark('a','biology-2',true);
    assert.deepEqual(readBookmarks('a').ids,['math-5','biology-2']);
    changeBookmark('a','math-5');
    assert.deepEqual(readBookmarks('a').ids,['biology-2']);
    changeBookmark('a','biology-2',false);
    assert.deepEqual(readBookmarks('a').ids,[]);
    assert.ok(data.has(bookmarkKey('a')));
    assert.equal(changeBookmark('a','../../other'),false);
    data.set(bookmarkKey('full'),JSON.stringify({version:1,ids:Array.from({length:1000},(_,i)=>`math-${i+1}`)}));
    assert.equal(changeBookmark('full','biology-1',true),false);
    assert.equal(readBookmarks('full').ids.length,1000,'a full collection must not be overwritten with unreadable data');
  });
});

test('existing device stars are imported once into the first active profile', () => {
  withStorage(data => {
    data.set('bookmarks',JSON.stringify(['math-5','social-studies-12','math-5']));
    assert.deepEqual(readBookmarks('current-user').ids,['math-5','social-studies-12']);
    assert.equal(data.has('bookmarks'),false);
    assert.deepEqual(readBookmarks('another-user').ids,[]);
    assert.deepEqual(readBookmarks('current-user').ids,['math-5','social-studies-12']);
  });
});

test('blocked storage reports failure and never claims to remove a saved question', () => {
  withStorage((data,storage) => {
    data.set(bookmarkKey('a'),JSON.stringify({version:1,ids:['math-1']}));
    storage.setItem=()=>{throw new Error('Quota exceeded');};
    assert.equal(changeBookmark('a','math-1',false),false);
    assert.deepEqual(readBookmarks('a').ids,['math-1']);
    data.set('bookmarks',JSON.stringify(['math-2']));
    const migrated=readBookmarks('b');
    assert.deepEqual(migrated.ids,['math-2']);
    assert.equal(migrated.available,false);
    assert.ok(data.has('bookmarks'),'failed migration preserves existing stars');
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('Blocked');}});
    assert.equal(readBookmarks('a').available,false);
    assert.equal(changeBookmark('a','math-1'),false);
  });
});

function withStorage(run:(data:Map<string,string>,storage: {getItem:(key:string)=>string|null;setItem:(key:string,value:string)=>void;removeItem:(key:string)=>void})=>void) {
  const data=new Map<string,string>();
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  const storage={
    getItem:(key:string)=>data.get(key)??null,
    setItem:(key:string,value:string)=>{data.set(key,value);},
    removeItem:(key:string)=>{data.delete(key);},
  };
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
  try {run(data,storage);} finally {
    if(original)Object.defineProperty(globalThis,'localStorage',original);
    else Reflect.deleteProperty(globalThis,'localStorage');
  }
}
