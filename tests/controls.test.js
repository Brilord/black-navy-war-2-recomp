import {describe,expect,it} from 'vitest';
import {orderKey} from '../src/controls.js';
describe('physical digit shortcuts',()=>{
 it.each([...Array(10).keys()])('maps shifted Digit%s to its order key',i=>{
   expect(orderKey({key:')!@#$%^&*('[i],code:'Digit'+i,shiftKey:true})).toBe(String(i));
   expect(orderKey({key:String(i),code:'Digit'+i})).toBe(String(i));
 });
 it('retains letter and nonphysical-key fallback',()=>{
   expect(orderKey({key:'q',code:'KeyQ',shiftKey:true})).toBe('Q');
   expect(orderKey({key:'7'})).toBe('7');
   expect(orderKey({key:'ArrowLeft'})).toBe('ARROWLEFT');
 });
});
