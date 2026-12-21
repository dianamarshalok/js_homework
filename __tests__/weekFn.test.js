const weekFn = require('../weekFn');

test('повертає назву дня тижня за заданим числом', () => {
  expect(weekFn(1)).toBe('Понеділок');
  expect(weekFn(3)).toBe('Середа');
  expect(weekFn(7)).toBe('Неділя');
  expect(weekFn(9)).toBeNull();
  expect(weekFn(1.5)).toBeNull();
  expect(weekFn('2')).toBeNull();
})