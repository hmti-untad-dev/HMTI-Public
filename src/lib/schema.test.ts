import assert from 'node:assert/strict'
import { test } from 'node:test'

import { breadcrumbLd, faqLd, itemListLd, jsonLdString, serviceLd, workLd } from './schema'

const base = 'https://x.id'
test('schema memakai alamat absolut dan tipe yang benar', () => {
  const b = breadcrumbLd([{ path: '/', name: 'Beranda' }, { path: '/riset', name: 'Riset' }], base)
  assert.equal(b['@type'], 'BreadcrumbList')
  assert.deepEqual(b.itemListElement[1], { '@type': 'ListItem', position: 2, name: 'Riset', item: 'https://x.id/riset' })
  assert.equal(serviceLd({ name: 'Jasa', slug: 'jasa', summary: 'S' }, base).provider['@id'], 'https://x.id/#organization')
  assert.equal(serviceLd({ name: 'Jasa', slug: 'jasa' }, base).offers, undefined)
  assert.equal(serviceLd({ name: 'Jasa', slug: 'jasa', priceFrom: 5 }, base).offers?.priceSpecification.minPrice, 5)
  assert.equal(workLd({ name: 'K', slug: 'k', summary: 'S', url: null }, base).sameAs, undefined)
  assert.equal(itemListLd('P', ['a', 'b']).itemListElement.length, 2)
})
test('faq kosong tidak menghasilkan schema', () => {
  assert.equal(faqLd([]), null)
  assert.equal(faqLd([{ question: 'Q', answer: 'A' }])?.mainEntity[0].acceptedAnswer.text, 'A')
})
test('isi admin tidak bisa menutup tag script', () => {
  assert.ok(!jsonLdString({ a: '</script>' }).includes('</script>'))
})
