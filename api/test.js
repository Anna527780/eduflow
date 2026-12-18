const assert = require('node:assert/strict');
const server = require('./server').listen(0,'127.0.0.1',async () => {
  const cases = [];
  const base = 'http://127.0.0.1:' + server.address().port + '/api/';
  async function check(method,path,status,body) {
    const response = await fetch(base+path,{method,headers:{'Content-Type':'application/json'},
      body:typeof body === 'string' ? body : JSON.stringify(body)});
    const raw = await response.text();
    assert.equal(response.status,status,path+' '+raw);
    const result = raw ? JSON.parse(raw) : null;
    if (status >= 400) assert.ok(result.error);
    if (status === 204) assert.equal(raw,'');
    cases.push({method,path,status,body,result});
    return result;
  }
  try {
    const course = {title:'JavaScript',category:'Frontend',durationHours:30};
    const lesson = {courseId:1,title:'Циклы',content:'Пример for'};
    const entry = {courseId:1,email:'anna@example.org',progress:0};
    for (const [name,data,put,patch] of [
      ['courses',course,{...course,durationHours:40},{title:'JavaScript с нуля'}],
      ['lessons',lesson,{...lesson,title:'Цикл for'},{content:'Перебор массива'}],
      ['enrollments',entry,{...entry,progress:25},{progress:50}]]) {
      const row = {id:1,...data};
      assert.deepEqual(await check('POST',name,201,data),row);
      assert.deepEqual(await check('GET',name,200),[row]);
      assert.deepEqual(await check('GET',name+'/1',200),row);
      assert.deepEqual(await check('PUT',name+'/1',200,put),{id:1,...put});
      assert.deepEqual(await check('PATCH',name+'/1',200,patch),{id:1,...put,...patch});
    }
    await check('DELETE','courses/1',409);
    await check('POST','enrollments',409,entry);
    await check('PATCH','enrollments/1',400,{progress:101});
    await check('PUT','courses/1',400,{title:'Новый'});
    for (const body of [{},{id:2},{title:'  '},{title:'а'.repeat(151)},{durationHours:1.5},{durationHours:'5'},'{'])
      await check('PATCH','courses/1',400,body);
    for (const id of ['-1','1.5','abc','0']) await check('GET','courses/'+id,400);
    await check('DELETE','courses',405);
    for (const path of ['lessons/1','enrollments/1','courses/1']) await check('DELETE',path,204);
    await check('POST','lessons',404,lesson);
    await check('DELETE','courses/1',404);
    await check('PATCH','courses/1',404,{title:'Новый'});
    assert.equal((await check('POST','courses',201,course)).id,2);
    console.log(cases.length+' проверок пройдено');
    if (process.argv.includes('--export')) require('fs').writeFileSync('cases.json',JSON.stringify(cases));
  } finally { server.close(); }
});
