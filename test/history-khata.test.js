var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var ledger = require('../lib/ledger');

function makeOrderDb() {
  return {
    orders: [
      { id: 1, date: '28/12/2021' },
      { id: 2, date: '14/01/2022' },
      { id: 3, date: '30/01/2022' },
      { id: 4, date: '18/02/2022' },
      { id: 5, date: '15/03/2022' }
    ]
  };
}

function makeCustomerDb() {
  return {
    customers: [{
      id: 1,
      name: 'Meera',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200,
      balance: 1232.01
    }],
    nextSettlementId: 1,
    settlements: []
  };
}

test('orders.list sorts DD/MM/YYYY dates newest first', function () {
  assert.deepEqual(orders.list(makeOrderDb()).map(function (order) { return order.date; }), [
    '15/03/2022', '18/02/2022', '30/01/2022', '14/01/2022', '28/12/2021'
  ]);
});

test('orders.list from/to filters DD/MM/YYYY inputs inclusively', function () {
  var result = orders.list(makeOrderDb(), { from: '14/01/2022', to: '18/02/2022' });
  assert.deepEqual(result.map(function (order) { return order.date; }), ['18/02/2022', '30/01/2022', '14/01/2022']);
});

test('orders.list from/to filters YYYY-MM-DD inputs inclusively', function () {
  var result = orders.list(makeOrderDb(), { from: '2022-01-14', to: '2022-02-18' });
  assert.deepEqual(result.map(function (order) { return order.date; }), ['18/02/2022', '30/01/2022', '14/01/2022']);
});

test('ledger.recordSettlement adds string amount as a number', function () {
  var result = ledger.recordSettlement(makeCustomerDb(), 1, '500', 'cash');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
});

test('REGRESSION: orders.list sorts newest first by real date', function () {
  assert.deepEqual(orders.list(makeOrderDb()).map(function (order) { return order.id; }), [5, 4, 3, 2, 1]);
});

test('REGRESSION: orders.list filters an inclusive date range for DD/MM/YYYY and ISO inputs', function () {
  [
    { from: '14/01/2022', to: '18/02/2022' },
    { from: '2022-01-14', to: '2022-02-18' }
  ].forEach(function (filters) {
    assert.deepEqual(orders.list(makeOrderDb(), filters).map(function (order) { return order.id; }), [4, 3, 2]);
  });
});

test('REGRESSION: ledger.recordSettlement adds string amount numerically and updates balance', function () {
  var result = ledger.recordSettlement(makeCustomerDb(), 1, '500', 'cash');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(typeof result.customer.totalSettled, 'number');
  assert.equal(result.customer.balance, 732.01);
});

