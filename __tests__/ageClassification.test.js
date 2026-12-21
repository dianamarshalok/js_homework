const ageClassification = require('../ageClassification');

test('класифікує вік людини', () => {
  expect(ageClassification(-1)).toBeNull();
  expect(ageClassification(0)).toBeNull();
  expect(ageClassification(1)).toBe('Дитинство');
  expect(ageClassification(24)).toBe('Дитинство');
  expect(ageClassification(24.01)).toBe('Молодість');
  expect(ageClassification(44)).toBe('Молодість');
  expect(ageClassification(44.01)).toBe('Зрілість');
  expect(ageClassification(65.)).toBe('Зрілість');
  expect(ageClassification(65.1)).toBe('Старість');
  expect(ageClassification(75)).toBe('Старість');
  expect(ageClassification(75.01)).toBe('Довголіття');
  expect(ageClassification(90)).toBe('Довголіття');
  expect(ageClassification(90.01)).toBe('Рекорд');
  expect(ageClassification(122)).toBe('Рекорд');
  expect(ageClassification(122.01)).toBeNull();
  expect(ageClassification(150)).toBeNull();

})