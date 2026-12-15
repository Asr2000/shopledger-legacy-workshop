var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

var orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Rice', hsn: '1006', price: 100, qty: 2 },
      { name: 'Ghee', hsn: '0405', price: 100, qty: 1 }
    ]
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [{ name: 'Rice', hsn: '1006', price: 1020, qty: 1 }]
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [{ name: 'Rice', hsn: '1006', price: 2240, qty: 1 }]
  },
  {
    id: 1008,
    coupon: '',
    items: [{ name: 'Tea', hsn: '0902', price: 1000, qty: 1 }]
  }
];

test('invoice figures match the expected pricing totals for representative orders', function () {
  var expectedCurrent = [
    { invoice: [300, 0, 22, 322], pricing: [300, 0, 22, 322] },
    { invoice: [1020, 102, 45.9, 963.9], pricing: [1020, 102, 45.9, 963.9] },
    { invoice: [2240, 150, 104.5, 2194.5], pricing: [2240, 150, 104.5, 2194.5] },
    { invoice: [1000, 0, 180, 1180], pricing: [1000, 0, 180, 1180] }
  ];

  orders.forEach(function (order, index) {
    var figures = invoice.computeInvoiceFigures(order);
    var totals = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual([figures.subtotal, figures.discount, figures.tax, figures.total], expectedCurrent[index].invoice,
      'invoice for #' + order.id);
    assert.deepEqual([totals.subtotal, totals.discount, totals.tax, totals.total], expectedCurrent[index].pricing,
      'pricing for #' + order.id);
  });
});

test('REGRESSION: invoice totals and GST match pricing totals for representative orders', function () {
  orders.forEach(function (order) {
    var figures = invoice.computeInvoiceFigures(order);
    var totals = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual({
      subtotal: figures.subtotal,
      discount: figures.discount,
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total
    }, {
      subtotal: totals.subtotal,
      discount: totals.discount,
      tax: totals.tax,
      cgst: totals.cgst,
      sgst: totals.sgst,
      total: totals.total
    }, 'invoice for #' + order.id);
  });
});

