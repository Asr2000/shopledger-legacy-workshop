var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('inventory.check allows buying the last sellable DRY-001 unit', function () {
  var products = [{ id: 1, sku: 'DRY-001', name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('inventory.check allows one remaining SPC-001 unit', function () {
  var products = [{ id: 2, sku: 'SPC-001', name: 'Spice', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 2, qty: 1 }]), { ok: true });
});

test('inventory.check allows quantity equal to sellable and rejects a quantity above it', function () {
  var products = [{ id: 3, name: 'Beans', stock: 5, reserved: 3 }];

  assert.equal(inventory.check(products, [{ id: 3, qty: 2 }]).ok, true);
  assert.equal(inventory.check(products, [{ id: 3, qty: 1 }]).ok, true);
  assert.equal(inventory.check(products, [{ id: 3, qty: 3 }]).ok, false);
});

test('inventory.release restores stock for order items keyed by id', function () {
  var products = [{ id: 4, name: 'Flour', stock: 8, reserved: 2 }];

  inventory.release(products, [{ id: 4, qty: 2 }]);
  assert.deepEqual(products[0], { id: 4, name: 'Flour', stock: 10, reserved: 2 });
});

test('inventory.release restores stock for items keyed by productId without reducing reserved stock', function () {
  var products = [{ id: 4, name: 'Flour', stock: 8, reserved: 4 }];

  inventory.release(products, [{ productId: 4, qty: 2 }]);
  assert.deepEqual(products[0], { id: 4, name: 'Flour', stock: 10, reserved: 4 });
});

test('orders.cancel cancels a pending order and restores its two units', function () {
  var product = { id: 5, name: 'Oil', stock: 6, reserved: 0 };
  var db = {
    products: [product],
    orders: [{ id: 12, status: 'pending', items: [{ id: 5, qty: 2 }], total: 0 }]
  };

  var result = orders.cancel(db, 12, 'Customer request');

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.deepEqual(product, { id: 5, name: 'Oil', stock: 8, reserved: 0 });
});

test('REGRESSION: inventory.check allows exactly the sellable quantity and rejects more', function () {
  var products = [{ id: 6, name: 'Sugar', stock: 5, reserved: 3 }];

  assert.equal(inventory.check(products, [{ id: 6, qty: 2 }]).ok, true);
  assert.equal(inventory.check(products, [{ id: 6, qty: 3 }]).ok, false);
});

test('REGRESSION: cancelling a pending order restores its item quantity to stock', function () {
  var product = { id: 7, name: 'Oil', stock: 6, reserved: 0 };
  var db = {
    products: [product],
    orders: [{ id: 13, status: 'pending', items: [{ id: 7, qty: 2 }], total: 0 }]
  };

  var result = orders.cancel(db, 13, 'Customer request');

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.equal(product.stock, 8);
  assert.equal(product.reserved, 0);
});

