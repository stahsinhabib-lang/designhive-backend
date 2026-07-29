/**
 * In-memory stand-ins for the Mongoose models, used ONLY for offline testing.
 * They replicate the exact subset of the Mongoose API each controller calls
 * (create / find / findById / findByIdAndUpdate / findByIdAndDelete, plus
 * chainable .sort()/.select() and Admin's bcrypt hashing + matchPassword),
 * so the real controllers, routes, and middleware run completely unmodified.
 *
 * This exists because this sandbox cannot reach MongoDB Atlas or download a
 * local MongoDB binary (both are outside its network allowlist). It is NOT
 * a substitute for testing against real MongoDB — see the README note this
 * ships alongside.
 */
const bcrypt = require('bcryptjs');

function makeQuery(initial) {
  let resultPromise = Promise.resolve(initial);
  const query = {
    sort(sortSpec) {
      resultPromise = resultPromise.then((arr) => {
        const [[key, dir]] = Object.entries(sortSpec);
        return [...arr].sort((a, b) => {
          if (a[key] < b[key]) return dir === 1 ? -1 : 1;
          if (a[key] > b[key]) return dir === 1 ? 1 : -1;
          return 0;
        });
      });
      return query;
    },
    select() { return query; },
    then(resolve, reject) { return resultPromise.then(resolve, reject); },
    catch(reject) { return resultPromise.catch(reject); }
  };
  return query;
}

function matches(filter) {
  return (doc) => Object.entries(filter || {}).every(([k, v]) => String(doc[k]) === String(v));
}

function makeCollection(defaults = {}) {
  const store = [];
  let seq = 1;
  const genId = () => 'fid_' + seq++ + '_' + Math.random().toString(36).slice(2, 7);

  return {
    _store: store,
    async create(data) {
      const now = new Date();
      const doc = { _id: genId(), createdAt: now, updatedAt: now, ...defaults, ...data };
      store.push(doc);
      return doc;
    },
    find(filter = {}) {
      return makeQuery(store.filter(matches(filter)));
    },
    async findById(id) {
      return store.find((d) => d._id === id) || null;
    },
    async findByIdAndUpdate(id, update) {
      const idx = store.findIndex((d) => d._id === id);
      if (idx === -1) return null;
      store[idx] = { ...store[idx], ...update, updatedAt: new Date() };
      return store[idx];
    },
    async findByIdAndDelete(id) {
      const idx = store.findIndex((d) => d._id === id);
      if (idx === -1) return null;
      const [removed] = store.splice(idx, 1);
      return removed;
    }
  };
}

function makeAdminCollection() {
  const base = makeCollection();
  const rawCreate = base.create;

  base.create = async (data) => {
    const hashed = await bcrypt.hash(data.password, 10);
    const doc = await rawCreate({ ...data, password: hashed, role: data.role || 'admin' });
    doc.matchPassword = (pw) => bcrypt.compare(pw, doc.password);
    return doc;
  };

  base.findOne = (filter = {}) => {
    const resultPromise = Promise.resolve(
      base._store.find((d) => Object.entries(filter).every(([k, v]) => String(d[k]) === String(v))) || null
    );
    const q = {
      select() { return q; },
      then(resolve, reject) {
        return resultPromise
          .then((doc) => {
            if (doc && !doc.matchPassword) doc.matchPassword = (pw) => bcrypt.compare(pw, doc.password);
            return doc;
          })
          .then(resolve, reject);
      }
    };
    return q;
  };

  const rawFindById = base.findById;
  base.findById = async (id) => {
    const doc = await rawFindById(id);
    if (doc && !doc.matchPassword) doc.matchPassword = (pw) => bcrypt.compare(pw, doc.password);
    return doc;
  };

  return base;
}

function installFakeModels() {
  const path = require('path');
  const targets = {
    '../models/Admin': makeAdminCollection(),
    // defaults below mirror each real Mongoose schema's `default:` values
    '../models/Portfolio': makeCollection({ status: 'published' }),
    '../models/Testimonial': makeCollection({ role: 'Client', approved: false }),
    '../models/ContactRequest': makeCollection({ status: 'new' }),
    '../models/Pricing': makeCollection({ unit: '/ project', features: [], featured: false, order: 0 })
  };
  for (const [relPath, fakeExports] of Object.entries(targets)) {
    const resolved = require.resolve(path.join(__dirname, relPath));
    require.cache[resolved] = { id: resolved, filename: resolved, loaded: true, exports: fakeExports };
  }
  return targets;
}

module.exports = { installFakeModels };
