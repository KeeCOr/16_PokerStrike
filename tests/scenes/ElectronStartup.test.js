import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
const {startupOptions}=createRequire(import.meta.url)('../../electron/startup-options.cjs');
describe('isolated hidden startup',()=>{
 it('hides only when explicitly requested and validates isolated profile',()=>{
  expect(startupOptions([])).toEqual({hidden:false,userData:null});
  expect(startupOptions(['--start-hidden','--user-data-dir=C:/qa/poker'])).toEqual({hidden:true,userData:'C:\\qa\\poker'});
 });
 it('rejects empty and relative profile paths instead of touching player saves',()=>{
  expect(()=>startupOptions(['--user-data-dir='])).toThrow();
  expect(()=>startupOptions(['--user-data-dir'])).toThrow();
  expect(()=>startupOptions(['--user-data-dir=relative'])).toThrow();
 });
});
