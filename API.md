# REST API EduFlow
Запуск из корня проекта через npm run dev. Адрес http://127.0.0.1:3001/api. Перед первым проходом перезапустите процесс. Данные хранятся до остановки сервера. Авторизации нет. Используйте учебные данные.
Тела запросов — JSON, Content-Type: application/json. ID в пути — целое положительное число. В примерах 1 — идентификатор первой записи каждого типа. Параметры строки запроса не требуются.
POST и PUT требуют все поля примера. PATCH принимает любое непустое подмножество, остальные поля сохраняются. Менять id нельзя. Строки обрезаются по краям.
- courses: title 3–150 символов, category 1–100, durationHours целое 1–500.
- lessons: courseId существующего курса, title 3–150, content 1–2000.
- enrollments: courseId существующего курса, email 5–100 в формате адреса, progress целое 0–100 процентов. Email приводится к нижнему регистру.
Ошибки имеют вид {"error":"Запись не найдена"}. Для всех операций возможны 500 при сбое сервера, 404 для неизвестного пути, 405 для неверного метода. Для тела возможны 400 при ошибке JSON или полей, 413 при превышении 32 КБ, 415 для неподдерживаемой кодировки. Для пути с ID возможны 400 при неверном формате и 404 при отсутствии записи. Для уроков и записей на курс при сохранении возможен 404 при отсутствии курса. Повторная запись студента и удаление непустого курса дают 409.
## Последовательность проверок

### 1. POST /api/courses

Тело {"title":"JavaScript","category":"Frontend","durationHours":30}

Ответ 201 {"id":1,"title":"JavaScript","category":"Frontend","durationHours":30}

### 2. GET /api/courses

Тело отсутствует

Ответ 200 [{"id":1,"title":"JavaScript","category":"Frontend","durationHours":30}]

### 3. GET /api/courses/1

Тело отсутствует

Ответ 200 {"id":1,"title":"JavaScript","category":"Frontend","durationHours":30}

### 4. PUT /api/courses/1

Тело {"title":"JavaScript","category":"Frontend","durationHours":40}

Ответ 200 {"id":1,"title":"JavaScript","category":"Frontend","durationHours":40}

### 5. PATCH /api/courses/1

Тело {"title":"JavaScript с нуля"}

Ответ 200 {"id":1,"title":"JavaScript с нуля","category":"Frontend","durationHours":40}

### 6. POST /api/lessons

Тело {"courseId":1,"title":"Циклы","content":"Пример for"}

Ответ 201 {"id":1,"courseId":1,"title":"Циклы","content":"Пример for"}

### 7. GET /api/lessons

Тело отсутствует

Ответ 200 [{"id":1,"courseId":1,"title":"Циклы","content":"Пример for"}]

### 8. GET /api/lessons/1

Тело отсутствует

Ответ 200 {"id":1,"courseId":1,"title":"Циклы","content":"Пример for"}

### 9. PUT /api/lessons/1

Тело {"courseId":1,"title":"Цикл for","content":"Пример for"}

Ответ 200 {"id":1,"courseId":1,"title":"Цикл for","content":"Пример for"}

### 10. PATCH /api/lessons/1

Тело {"content":"Перебор массива"}

Ответ 200 {"id":1,"courseId":1,"title":"Цикл for","content":"Перебор массива"}

### 11. POST /api/enrollments

Тело {"courseId":1,"email":"anna@example.org","progress":0}

Ответ 201 {"id":1,"courseId":1,"email":"anna@example.org","progress":0}

### 12. GET /api/enrollments

Тело отсутствует

Ответ 200 [{"id":1,"courseId":1,"email":"anna@example.org","progress":0}]

### 13. GET /api/enrollments/1

Тело отсутствует

Ответ 200 {"id":1,"courseId":1,"email":"anna@example.org","progress":0}

### 14. PUT /api/enrollments/1

Тело {"courseId":1,"email":"anna@example.org","progress":25}

Ответ 200 {"id":1,"courseId":1,"email":"anna@example.org","progress":25}

### 15. PATCH /api/enrollments/1

Тело {"progress":50}

Ответ 200 {"id":1,"courseId":1,"email":"anna@example.org","progress":50}

### 16. DELETE /api/courses/1

Тело отсутствует

Ответ 409 {"error":"Сначала удалите уроки и записи студентов"}

### 17. POST /api/enrollments

Тело {"courseId":1,"email":"anna@example.org","progress":0}

Ответ 409 {"error":"Студент уже записан на курс"}

### 18. PATCH /api/enrollments/1

Тело {"progress":101}

Ответ 400 {"error":"progress: Ожидается целое число от 0 до 100"}

### 19. PUT /api/courses/1

Тело {"title":"Новый"}

Ответ 400 {"error":"Отсутствует поле category"}

### 20. PATCH /api/courses/1

Тело отсутствует

Ответ 400 {"error":"Нужен непустой объект JSON"}

### 21. PATCH /api/courses/1

Тело {"id":2}

Ответ 400 {"error":"Недопустимое поле id"}

### 22. PATCH /api/courses/1

Тело {"title":"  "}

Ответ 400 {"error":"title: Длина строки от 3 до 150"}

### 23. PATCH /api/courses/1

Тело {"title":"ааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааааа"}

Ответ 400 {"error":"title: Длина строки от 3 до 150"}

### 24. PATCH /api/courses/1

Тело {"durationHours":1.5}

Ответ 400 {"error":"durationHours: Ожидается целое число от 1 до 500"}

### 25. PATCH /api/courses/1

Тело {"durationHours":"5"}

Ответ 400 {"error":"durationHours: Ожидается целое число от 1 до 500"}

### 26. PATCH /api/courses/1

Тело {

Ответ 400 {"error":"Некорректный JSON"}

### 27. GET /api/courses/-1

Тело отсутствует

Ответ 400 {"error":"Некорректный ID"}

### 28. GET /api/courses/1.5

Тело отсутствует

Ответ 400 {"error":"Некорректный ID"}

### 29. GET /api/courses/abc

Тело отсутствует

Ответ 400 {"error":"Некорректный ID"}

### 30. GET /api/courses/0

Тело отсутствует

Ответ 400 {"error":"Некорректный ID"}

### 31. DELETE /api/courses

Тело отсутствует

Ответ 405 {"error":"Метод не поддерживается"}

### 32. DELETE /api/lessons/1

Тело отсутствует

Ответ 204 без тела

### 33. DELETE /api/enrollments/1

Тело отсутствует

Ответ 204 без тела

### 34. DELETE /api/courses/1

Тело отсутствует

Ответ 204 без тела

### 35. POST /api/lessons

Тело {"courseId":1,"title":"Циклы","content":"Пример for"}

Ответ 404 {"error":"Курс не найден"}

### 36. DELETE /api/courses/1

Тело отсутствует

Ответ 404 {"error":"Запись не найдена"}

### 37. PATCH /api/courses/1

Тело {"title":"Новый"}

Ответ 404 {"error":"Запись не найдена"}

### 38. POST /api/courses

Тело {"title":"JavaScript","category":"Frontend","durationHours":30}

Ответ 201 {"id":2,"title":"JavaScript","category":"Frontend","durationHours":30}

