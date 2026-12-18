const express = require('express');
const controller = require('./controller');
const app = express();
app.use(express.json({limit:'32kb'}));
for (const name of ['courses','lessons','enrollments']) {
  const router = express.Router();
  const c = controller(name);
  router.route('/').get(c.list).post(c.save);
  router.route('/:id').get(c.detail).put(c.save).patch(c.save).delete(c.remove);
  router.use((req,res,next) => {
    const allow = /^\/?$/.test(req.path) ? 'GET, HEAD, POST, OPTIONS' :
      /^\/[^/]+\/?$/.test(req.path) ? 'GET, HEAD, PUT, PATCH, DELETE, OPTIONS' : null;
    if (!allow) return next();
    res.set('Allow',allow);
    if (req.method === 'OPTIONS') return res.status(204).end();
    res.status(405).json({error:'Метод не поддерживается'});
  });
  app.use('/api/' + name,router);
}
app.use((req,res) => res.status(404).json({error:'Маршрут не найден'}));
app.use((err,req,res,next) => {
  const status = err.status || 500;
  res.status(status).json({error: status >= 500 ? 'Ошибка сервера' :
    err.type === 'entity.parse.failed' ? 'Некорректный JSON' : err.message});
});
if (require.main === module) app.listen(3001,'127.0.0.1',() => console.log('http://127.0.0.1:3001/api/courses'));
module.exports = app;
