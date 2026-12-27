import assert from 'node:assert/strict'
import { test } from 'node:test'

import { faqsForService, groupFaqs } from './faq'

test('groupFaqs: urut topik, tanpa topik masuk himpunan, topik kosong dibuang', () => {
  const g = groupFaqs([{ id: 1, topic: null }, { id: 2, topic: 'jasa' }, { id: 3, topic: 'asing' }])
  assert.deepEqual(g.map((x) => [x.value, x.items.map((i) => i.id)]), [['jasa', [2]], ['himpunan', [1, 3]]])
})
test('faqsForService: menerima id maupun dokumen', () => {
  assert.equal(faqsForService([{ services: [5] }, { services: [{ id: 5 }] }, { services: [6] }, {}], 5).length, 2)
})
