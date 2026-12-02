/* Afsluitingen vormen per kluis en maand een reeks onveranderlijke versies. */
(() => {
  const validMonth = value => /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
  const record = value => value && typeof value === 'object' && !Array.isArray(value);
  const eventId = value => typeof value === 'string' && /^[a-z0-9-]{8,80}$/i.test(value);
  const rowFields = ['id', 'name', 'category', 'amount', 'planned', 'split', 'd', 'paid'];
  const validRow = row => record(row) && Object.keys(row).length === rowFields.length &&
    ['id', 'name', 'category'].every(key => typeof row[key] === 'string') &&
    ['amount', 'planned', 'split'].every(key => Number.isFinite(row[key])) &&
    row.split >= 0 && row.split <= 100 && Number.isInteger(row.d) && row.d >= 1 && row.d <= 31 &&
    typeof row.paid === 'boolean';

  function validate(months) {
    if (!record(months)) throw new Error('Ongeldige maandafsluitingen.');
    for (const [month, events] of Object.entries(months)) {
      if (!validMonth(month) || !record(events)) throw new Error('Ongeldige maandafsluiting.');
      for (const [id, event] of Object.entries(events)) {
        if (!eventId(id) || !record(event) || Object.keys(event).length !== 3 || !Array.isArray(event.parents) ||
          new Set(event.parents).size !== event.parents.length || !Number.isSafeInteger(event.at) ||
          !event.parents.every(parent => eventId(parent) && Object.hasOwn(events, parent) && events[parent]?.at < event.at) ||
          !(event.rows === null || (Array.isArray(event.rows) && event.rows.every(validRow)))) {
          throw new Error('Ongeldige versie van de maandafsluiting.');
        }
      }
    }
  }

  function sameRows(left, right) {
    if (!left || !right) return left === right;
    return left.length === right.length && left.every((row, i) =>
      rowFields.every(field => row[field] === right[i][field]));
  }

  function merge(left = {}, right = {}) {
    const months = { ...left };
    for (const [month, incoming] of Object.entries(right)) {
      const events = { ...months[month] };
      for (const [id, event] of Object.entries(incoming)) {
        if (Object.hasOwn(events, id)) {
          const known = events[id];
          if (known.at !== event.at || JSON.stringify(known.parents) !== JSON.stringify(event.parents) ||
              !sameRows(known.rows, event.rows)) {
            throw new Error('Dezelfde afsluitversie bevat verschillende gegevens.');
          }
        } else events[id] = event;
      }
      months[month] = events;
    }
    return months;
  }

  function heads(events) {
    const parents = new Set(Object.values(events).flatMap(event => event.parents));
    return Object.keys(events).filter(id => !parents.has(id)).sort();
  }

  function append(events, id, rows, at = Date.now()) {
    const parents = heads(events);
    const timestamp = parents.reduce((latest, parent) => Math.max(latest, events[parent].at + 1), at);
    return { ...events, [id]: { parents, at: timestamp, rows } };
  }

  globalThis.VasteLastenMonthClose = Object.freeze({ append, heads, merge, validate });
})();
