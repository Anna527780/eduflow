const stores = { courses: [], lessons: [], enrollments: [] };
const max = Number.MAX_SAFE_INTEGER;
function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}
const integer = (min, limit) => n => {
  if (!Number.isSafeInteger(n) || n < min || n > limit)
    fail(400, 'Ожидается целое число от ' + min + ' до ' + limit);
  return n;
};
const string = (min, limit) => value => {
  if (typeof value !== 'string') fail(400, 'Ожидается строка');
  const s = value.trim();
  if ([...s].length < min || [...s].length > limit)
    fail(400, 'Длина строки от ' + min + ' до ' + limit);
  return s;
};
const title = string(3,150);
const courseId = integer(1,max);
const schemas = {
  courses: { title, category: string(1,100), durationHours: integer(1,500) },
  lessons: { courseId, title, content: string(1,2000) },
  enrollments: { courseId, email(value) {
    const email = string(5,100)(value).toLowerCase();
    if (!/^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(email)) fail(400,'Некорректный email');
    return email;
  }, progress: integer(0,100) }
};

function validate(name, body, previous) {
  const schema = schemas[name];
  if (!body || typeof body !== 'object' || Array.isArray(body) || !Object.keys(body).length)
    fail(400,'Нужен непустой объект JSON');
  for (const key of Object.keys(body))
    if (!Object.hasOwn(schema,key)) fail(400,'Недопустимое поле ' + key);
  const data = {};
  for (const [key, parse] of Object.entries(schema)) {
    if (!Object.hasOwn(body,key) && !previous) fail(400,'Отсутствует поле ' + key);
    try { data[key] = parse(Object.hasOwn(body,key) ? body[key] : previous[key]); }
    catch (err) { err.message = key + ': ' + err.message; throw err; }
  }
  if (data.courseId && !stores.courses.some(c => c.id === data.courseId))
    fail(404,'Курс не найден');
  return data;
}

module.exports = function controller(name) {
  const rows = stores[name];
  let nextId = 1;
  function find(req) {
    const id = req.params.id;
    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) fail(400,'Некорректный ID');
    const row = rows.find(x => x.id === Number(id));
    if (!row) fail(404,'Запись не найдена');
    return row;
  }
  function save(req,res) {
    const old = req.method === 'POST' ? null : find(req);
    // Только PATCH сохраняет пропущенные поля.
    const data = validate(name, req.body, req.method === 'PATCH' ? old : null);
    if (name === 'enrollments' && rows.some(x => x !== old &&
        x.courseId === data.courseId && x.email === data.email))
      fail(409,'Студент уже записан на курс');
    if (old) return res.json(Object.assign(old,data));
    const row = { id: nextId++, ...data };
    rows.push(row);
    res.location(req.baseUrl + '/' + row.id).status(201).json(row);
  }
  function remove(req,res) {
    const row = find(req);
    if (name === 'courses' && [stores.lessons, stores.enrollments]
      .some(list => list.some(x => x.courseId === row.id)))
      fail(409,'Сначала удалите уроки и записи студентов');
    rows.splice(rows.indexOf(row),1);
    res.status(204).end();
  }
  return { list: (req,res) => res.json(rows), detail: (req,res) => res.json(find(req)), save, remove };
};
