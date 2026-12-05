// ============================================================
// helpers.js - small PURE functions (same input -> same output, no side effects)
// Pure functions never change their inputs. That is "functional programming"
// and "immutability": we return NEW values instead of editing old ones.
// ============================================================

// Count items per group:  countBy(requests, (r) => r.severity) -> { High: 2, Low: 1 }
// reduce() walks the list and builds ONE result. The spread operator (...)
// copies the old counts into a new object (a shallow copy).
export const countBy = (list, getKey) =>
  list.reduce((counts, item) => {
    const key = getKey(item);
    return { ...counts, [key]: (counts[key] || 0) + 1 };
  }, {});

// Add up a number from every item
export const sumBy = (list, getValue) => list.reduce((total, item) => total + getValue(item), 0);

// Rest parameter: "...numbers" collects any amount of arguments into an array
export const sumAll = (...numbers) => numbers.reduce((total, n) => total + n, 0);

// Shallow comparison (state comparison): are two flat objects equal?
// "===" on objects compares the MEMORY ADDRESS (referential equality), so
// {a:1} === {a:1} is false. Here we compare each value instead.
export const isSameObject = (a, b) => {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  return keysA.length === keysB.length && keysA.every((key) => Object.is(a[key], b[key]));
};

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

// All the numbers shown on the Dashboard, calculated from the server data.
// This is DERIVED STATE: we do not store these numbers in useState, we
// calculate them every time the data changes, so they can never be out of date.
export const getDashboardStats = (requests, resources, operations) => {
  const stockOf = (category) =>
    sumBy(
      resources.filter((r) => r.category === category), // filter keeps matching items
      (r) => r.quantity
    );

  return {
    totalRequests: requests.length,
    activeOperations: operations.filter((o) => o.status !== 'Completed').length,
    boats: stockOf('Boat'),
    food: stockOf('Food'),
    water: stockOf('Water'),
    medical: stockOf('Medical'),
    peopleAffected: sumBy(requests, (r) => r.people_affected),
    bySeverity: countBy(requests, (r) => r.severity),
  };
};
