import { describe,expect,test } from 'bun:test';
import { APP_NAME,resolveBrandName } from '../src/lib/brand-name';
import { resolveBrandLogo,resolveBrandIcon,selectBrandIcons } from '../src/lib/brand-assets';
describe('Customer branding across deployments',()=>{
 test('configured customer name overrides deployment fallback',()=>{
  expect(resolveBrandName('',null,'Different Manufacturer')).toBe('Different Manufacturer');
  expect(resolveBrandName()).toBe(APP_NAME);
 });
 test('missing media never selects the previous customer artwork',()=>{
  expect(resolveBrandLogo('','en','light')).toBe('');
  expect(resolveBrandIcon('')).toBe('/neutral-icon.svg');
  expect(selectBrandIcons({})).toEqual({favicon:'/neutral-icon.svg',apple:'/neutral-icon.svg'});
 });
 test('custom logo survives legacy asset upgrades',()=>{
  expect(resolveBrandLogo('https://example.invalid/new-logo.svg','tr','dark')).toBe('https://example.invalid/new-logo.svg');
  expect(resolveBrandIcon('https://example.invalid/new-icon.png')).toBe('https://example.invalid/new-icon.png');
 });
 test('icon settings win over the icon fields of the logo settings',()=>{
  const logo={favicon_url:'/uploads/old.png'};
  expect(selectBrandIcons({favicon:{url:'/uploads/new.png'},appleTouchIcon:{url:'/uploads/touch.png'},logo})).toEqual({favicon:'/uploads/new.png',apple:'/uploads/touch.png'});
  expect(selectBrandIcons({siteLogo:{url:'/uploads/logo.png'},logo})).toEqual({favicon:'/uploads/old.png',apple:'/uploads/old.png'});
 });
});
