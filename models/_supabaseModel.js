import supabase from '../lib/supabaseClient';

function getByPath(obj, path) {
  const keys = String(path).split('.');
  let current = obj;
  for (const key of keys) {
    if (current == null) return undefined;
    current = current[key];
  }
  return current;
}

function setByPath(obj, path, value) {
  const keys = String(path).split('.');
  let current = obj;
  for (let i = 0; i < keys.length - 1; i += 1) {
    const key = keys[i];
    if (typeof current[key] !== 'object' || current[key] == null) {
      current[key] = {};
    }
    current = current[key];
  }
  current[keys[keys.length - 1]] = value;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeRow(row) {
  if (!row) return row;
  const normalized = { ...row };
  if (normalized.id != null && normalized._id == null) {
    normalized._id = normalized.id;
  }
  return normalized;
}

function isOperatorObject(value) {
  return typeof value === 'object' && value !== null && Object.keys(value).some((key) => key.startsWith('$'));
}

function compareValue(actual, expected) {
  if (Array.isArray(actual)) {
    return actual.map(String).includes(String(expected));
  }
  return String(actual) === String(expected);
}

function matchesFilter(row, filter = {}) {
  if (!filter || Object.keys(filter).length === 0) return true;

  if (Array.isArray(filter.$and)) {
    return filter.$and.every((item) => matchesFilter(row, item));
  }

  if (Array.isArray(filter.$or)) {
    return filter.$or.some((item) => matchesFilter(row, item));
  }

  return Object.entries(filter).every(([key, expected]) => {
    if (key === '$and' || key === '$or') return true;

    const actual = getByPath(row, key);

    if (!isOperatorObject(expected)) {
      return compareValue(actual, expected);
    }

    return Object.entries(expected).every(([op, operand]) => {
      if (op === '$ne') return !compareValue(actual, operand);
      if (op === '$in') {
        if (!Array.isArray(operand)) return false;
        return operand.map(String).includes(String(actual));
      }
      if (op === '$nin') {
        if (!Array.isArray(operand)) return true;
        return !operand.map(String).includes(String(actual));
      }
      if (op === '$exists') {
        const exists = actual !== undefined && actual !== null;
        return operand ? exists : !exists;
      }
      if (op === '$gte') return actual >= operand;
      if (op === '$lte') return actual <= operand;
      if (op === '$gt') return actual > operand;
      if (op === '$lt') return actual < operand;
      if (op === '$all') {
        if (!Array.isArray(actual) || !Array.isArray(operand)) return false;
        const actualSet = new Set(actual.map(String));
        return operand.every((v) => actualSet.has(String(v)));
      }
      if (op === '$regex') {
        const flags = expected.$options || '';
        const regex = new RegExp(operand, flags);
        return regex.test(String(actual || ''));
      }
      return compareValue(actual, operand);
    });
  });
}

function parseProjection(projection) {
  if (!projection) return { include: [], exclude: [] };
  if (typeof projection !== 'string') return { include: [], exclude: [] };

  const include = [];
  const exclude = [];
  projection
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean)
    .forEach((token) => {
      if (token.startsWith('-')) {
        exclude.push(token.slice(1));
      } else {
        include.push(token);
      }
    });

  return { include, exclude };
}

function applyProjection(row, projection) {
  if (!row) return row;
  const { include, exclude } = parseProjection(projection);

  let out = { ...row };

  if (include.length > 0) {
    out = include.reduce((acc, key) => {
      if (row[key] !== undefined) acc[key] = row[key];
      return acc;
    }, {});
  }

  for (const key of exclude) {
    delete out[key];
  }

  return out;
}

function sortRows(rows, sortSpec) {
  if (!sortSpec || typeof sortSpec !== 'object') return rows;
  const entries = Object.entries(sortSpec);
  if (!entries.length) return rows;

  return [...rows].sort((a, b) => {
    for (const [field, directionRaw] of entries) {
      const direction = Number(directionRaw) >= 0 ? 1 : -1;
      const av = getByPath(a, field);
      const bv = getByPath(b, field);
      if (av === bv) continue;
      if (av == null) return 1;
      if (bv == null) return -1;
      return av > bv ? direction : -direction;
    }
    return 0;
  });
}

async function fetchAllRows(table) {
  const { data, error } = await supabase.from(table).select('*');
  if (error) throw error;
  return (data || []).map(normalizeRow);
}

function applyUpdate(document, update, { isUpsertInsert = false } = {}) {
  const next = clone(document || {});

  const hasOperators = Object.keys(update || {}).some((key) => key.startsWith('$'));
  if (!hasOperators) {
    Object.entries(update || {}).forEach(([key, value]) => setByPath(next, key, value));
    return next;
  }

  const $set = update.$set || {};
  const $inc = update.$inc || {};
  const $addToSet = update.$addToSet || {};
  const $setOnInsert = isUpsertInsert ? update.$setOnInsert || {} : {};

  Object.entries($setOnInsert).forEach(([key, value]) => setByPath(next, key, value));
  Object.entries($set).forEach(([key, value]) => setByPath(next, key, value));

  Object.entries($inc).forEach(([key, inc]) => {
    const current = Number(getByPath(next, key) || 0);
    setByPath(next, key, current + Number(inc || 0));
  });

  Object.entries($addToSet).forEach(([key, value]) => {
    const current = getByPath(next, key);
    const baseArray = Array.isArray(current) ? [...current] : [];
    const values = value && value.$each ? value.$each : [value];
    values.forEach((entry) => {
      if (!baseArray.map(String).includes(String(entry))) {
        baseArray.push(entry);
      }
    });
    setByPath(next, key, baseArray);
  });

  return next;
}

function buildDocument(model, row) {
  if (!row) return null;
  const doc = normalizeRow(row);

  Object.defineProperty(doc, 'save', {
    enumerable: false,
    value: async () => {
      const payload = { ...doc };
      delete payload._id;
      delete payload.save;
      delete payload.session;
      const id = payload[model.idField] ?? doc._id;
      const { data, error } = await supabase
        .from(model.table)
        .update(payload)
        .eq(model.idField, id)
        .select('*')
        .single();
      if (error) throw error;
      const normalized = normalizeRow(data);
      Object.assign(doc, normalized);
      return doc;
    },
  });

  Object.defineProperty(doc, 'session', {
    enumerable: false,
    value: () => doc,
  });

  return doc;
}

async function populateRows(model, rows, populates) {
  if (!Array.isArray(rows) || rows.length === 0 || !populates.length) return rows;

  let output = rows;

  for (const pop of populates) {
    const relation = model.relations[pop.path];
    if (!relation) continue;

    const localKey = relation.localKey || pop.path;
    const foreignKey = relation.foreignKey || 'id';
    const isArray = Boolean(relation.isArray);

    const ids = new Set();
    output.forEach((row) => {
      const value = row[localKey];
      if (isArray && Array.isArray(value)) {
        value.forEach((entry) => {
          if (entry != null) ids.add(String(entry));
        });
      } else if (value != null) {
        ids.add(String(value));
      }
    });

    if (!ids.size) continue;

    const { data, error } = await supabase.from(relation.table).select('*').in(foreignKey, [...ids]);
    if (error) throw error;

    const map = new Map((data || []).map((row) => [String(row[foreignKey]), normalizeRow(row)]));

    output = output.map((row) => {
      const value = row[localKey];
      const next = { ...row };

      if (isArray) {
        const arr = Array.isArray(value)
          ? value
              .map((id) => map.get(String(id)))
              .filter(Boolean)
              .map((entry) => applyProjection(entry, pop.select))
          : [];
        next[pop.path] = arr;
      } else {
        const related = map.get(String(value));
        next[pop.path] = related ? applyProjection(related, pop.select) : null;
      }

      return next;
    });
  }

  return output;
}

function groupKeyFromExpr(row, expr) {
  if (expr === null) return null;
  if (typeof expr === 'string' && expr.startsWith('$')) {
    return getByPath(row, expr.slice(1));
  }
  if (typeof expr === 'object' && expr) {
    const out = {};
    for (const [key, value] of Object.entries(expr)) {
      if (value && value.$year) {
        const raw = getByPath(row, String(value.$year).replace(/^\$/, ''));
        out[key] = raw ? new Date(raw).getUTCFullYear() : null;
      } else if (value && value.$month) {
        const raw = getByPath(row, String(value.$month).replace(/^\$/, ''));
        out[key] = raw ? new Date(raw).getUTCMonth() + 1 : null;
      } else {
        out[key] = value;
      }
    }
    return out;
  }
  return expr;
}

function aggregateRows(rows, pipeline = []) {
  let current = [...rows];

  for (const stage of pipeline) {
    if (stage.$match) {
      current = current.filter((row) => matchesFilter(row, stage.$match));
      continue;
    }

    if (stage.$group) {
      const groups = new Map();
      for (const row of current) {
        const keyValue = groupKeyFromExpr(row, stage.$group._id);
        const key = JSON.stringify(keyValue);
        if (!groups.has(key)) {
          groups.set(key, { _id: keyValue });
        }
        const target = groups.get(key);

        for (const [field, expr] of Object.entries(stage.$group)) {
          if (field === '_id') continue;
          if (expr && typeof expr === 'object' && '$sum' in expr) {
            const sumOperand = expr.$sum;
            const addValue = typeof sumOperand === 'number'
              ? sumOperand
              : Number(getByPath(row, String(sumOperand).replace(/^\$/, '')) || 0);
            target[field] = Number(target[field] || 0) + addValue;
          }
        }
      }
      current = [...groups.values()];
      continue;
    }

    if (stage.$sort) {
      current = sortRows(current, stage.$sort);
      continue;
    }

    if (stage.$limit) {
      current = current.slice(0, Number(stage.$limit));
      continue;
    }
  }

  return current;
}

class Query {
  constructor(model, kind, criteria) {
    this.model = model;
    this.kind = kind;
    this.criteria = criteria;
    this._select = null;
    this._sort = null;
    this._limit = null;
    this._populates = [];
  }

  select(fields) {
    this._select = fields;
    return this;
  }

  sort(spec) {
    this._sort = spec;
    return this;
  }

  limit(count) {
    this._limit = Number(count);
    return this;
  }

  populate(path, select) {
    this._populates.push({ path, select });
    return this;
  }

  lean() {
    return this;
  }

  session() {
    return this;
  }

  async exec() {
    const rows = await fetchAllRows(this.model.table);
    let filtered = [];

    if (this.kind === 'find') {
      filtered = rows.filter((row) => matchesFilter(row, this.criteria || {}));
    } else if (this.kind === 'findOne') {
      filtered = rows.filter((row) => matchesFilter(row, this.criteria || {})).slice(0, 1);
    } else if (this.kind === 'findById') {
      filtered = rows.filter((row) => String(row[this.model.idField] ?? row._id) === String(this.criteria)).slice(0, 1);
    }

    filtered = await populateRows(this.model, filtered, this._populates);
    filtered = sortRows(filtered, this._sort);
    if (Number.isFinite(this._limit) && this._limit >= 0) {
      filtered = filtered.slice(0, this._limit);
    }

    const projected = filtered.map((row) => applyProjection(row, this._select));

    if (this.kind === 'find') {
      return projected.map((row) => buildDocument(this.model, row));
    }

    return buildDocument(this.model, projected[0] || null);
  }

  then(onFulfilled, onRejected) {
    return this.exec().then(onFulfilled, onRejected);
  }

  catch(onRejected) {
    return this.exec().catch(onRejected);
  }

  finally(onFinally) {
    return this.exec().finally(onFinally);
  }
}

export function createSupabaseModel({ table, idField = 'id', relations = {} }) {
  return class SupabaseModel {
    static table = table;

    static idField = idField;

    static relations = relations;

    static find(filter = {}) {
      return new Query(this, 'find', filter);
    }

    static findOne(filter = {}) {
      return new Query(this, 'findOne', filter);
    }

    static findById(id) {
      return new Query(this, 'findById', id);
    }

    static async create(payload) {
      const list = Array.isArray(payload) ? payload : [payload];
      const { data, error } = await supabase.from(this.table).insert(list).select('*');
      if (error) throw error;
      const docs = (data || []).map((row) => buildDocument(this, row));
      return Array.isArray(payload) ? docs : docs[0];
    }

    static async insertMany(payload) {
      return this.create(payload);
    }

    static async findByIdAndUpdate(id, update = {}, options = {}) {
      const existing = await this.findById(id);
      if (!existing) return null;

      const updated = applyUpdate(existing, update);
      const payload = { ...updated };
      delete payload._id;
      delete payload.save;
      delete payload.session;

      const { data, error } = await supabase
        .from(this.table)
        .update(payload)
        .eq(this.idField, id)
        .select('*')
        .single();
      if (error) throw error;

      const doc = buildDocument(this, data);
      return options.new === false ? existing : doc;
    }

    static async findByIdAndDelete(id) {
      const existing = await this.findById(id);
      if (!existing) return null;
      const { error } = await supabase.from(this.table).delete().eq(this.idField, id);
      if (error) throw error;
      return existing;
    }

    static async findOneAndUpdate(filter = {}, update = {}, options = {}) {
      const rows = await this.find(filter);
      const first = rows[0] || null;

      if (!first && options.upsert) {
        const seed = {};
        Object.entries(filter).forEach(([key, value]) => {
          if (!key.startsWith('$') && !isOperatorObject(value)) {
            setByPath(seed, key, value);
          }
        });
        const inserted = applyUpdate(seed, update, { isUpsertInsert: true });
        return this.create(inserted);
      }

      if (!first) {
        return null;
      }

      return this.findByIdAndUpdate(first[this.idField] ?? first._id, update, options);
    }

    static async updateOne(filter = {}, update = {}) {
      const rows = await this.find(filter);
      const first = rows[0] || null;
      if (!first) return { matchedCount: 0, modifiedCount: 0 };
      await this.findByIdAndUpdate(first[this.idField] ?? first._id, update);
      return { matchedCount: 1, modifiedCount: 1 };
    }

    static async updateMany(filter = {}, update = {}) {
      const rows = await this.find(filter);
      await Promise.all(rows.map((row) => this.findByIdAndUpdate(row[this.idField] ?? row._id, update)));
      return { matchedCount: rows.length, modifiedCount: rows.length };
    }

    static async countDocuments(filter = {}) {
      const rows = await this.find(filter);
      return rows.length;
    }

    static async aggregate(pipeline = []) {
      const rows = await fetchAllRows(this.table);
      return aggregateRows(rows, pipeline);
    }
  };
}
