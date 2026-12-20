import { expect, test } from 'vitest';
import { toSnakeCase } from './toSnakeCase.js';

test('Should turn hyphens and spaces into single underscores', () => {
  expect(toSnakeCase({ value: 'site-hero-animations-cover-dark' })).toBe('site_hero_animations_cover_dark');

  expect(toSnakeCase({ value: 'sample tile  --  blue sky' })).toBe('sample_tile_blue_sky');
});

test('Should lowercase uppercase letters', () => {
  expect(toSnakeCase({ value: 'Site-Hero-ID' })).toBe('site_hero_id');
});

test('Should prepend an underscore to a name that starts with a digit', () => {
  expect(toSnakeCase({ value: '3d-icons-hero' })).toBe('_3d_icons_hero');
});

test('Should turn characters outside a-z and 0-9 into underscores', () => {
  expect(toSnakeCase({ value: 'bílá.karta' })).toBe('b_l_karta');
});
