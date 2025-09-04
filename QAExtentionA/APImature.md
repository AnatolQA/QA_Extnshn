# 📋 API Reference: ZOHO Test Plan & Report Generator (Python версия)

---

## Классы и структуры

### User, UserManager
- **User:**
    - user_id: int
    - user_name: str
    - role: str
    - email: str

- **UserManager:**
    - add_user(user_id, user_name, role, email) → None
    - get_user_by_id(user_id) → User | None
    - get_user_by_name(user_name) → User | None
    - load_users(users_data: list[dict]) → None

---

### TaskStatus, TaskStatusManager
- **TaskStatus:**
    - status_id: str
    - status_name: str
    - is_default_value: bool
    - sequence: int
    - status_color_hexcode: str
    - is_closed: bool

- **TaskStatusManager:**
    - add_status(status_id, status_name, is_default_value, sequence, status_color_hexcode, is_closed) → None
    - get_status_by_id(status_id) → TaskStatus | None
    - get_status_by_name(status_name) → TaskStatus | None
    - load_statuses(statuses_data: list[dict]) → None

---

### DefectStatus, DefectStatusManager
- **DefectStatus:**
    - sequence: int
    - status_id: str
    - status_name: str
    - is_default: bool
    - is_closed: bool

- **DefectStatusManager:**
    - add_status(status_id, status_name, is_default_value, sequence) → None
    - get_status_by_id(status_id) → DefectStatus | None
    - get_status_by_name(status_name) → DefectStatus | None
    - load_statuses(statuses_data: list[dict]) → None

---

## Класс ZohoAPI

**Файл:** ZOHO/Zoho_api_client.py  
**Инициализация:**
- Переменные окружения: ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN, ZOHO_ACCESS_TOKEN, ZOHO_PROJECT_ID, ZOHO_AUTHORIZATION_CODE, ZOHO_REDIRECT_URI, ZOHO_PORTAL_NAME, ZOHO_REGION

---

### Методы авторизации/токены

- `check_and_refresh_tokens() -> None`
    - Проверяет и обновляет refresh_token, access_token при необходимости

- `check_access_token() -> bool`
    - Проверяет валидность access_token

- `request_token(grant_type, additional_params: dict = None) -> dict`
    - Получает токен (grant_type: "authorization_code" или "refresh_token")

- `do_access_token() -> str`
    - Получает новый access_token через refresh_token

- `get_refresh_token() -> str`
    - Получает новый refresh_token через authorization_code

- `save_tokens(access_token: str, refresh_token: str) -> None`
    - Сохраняет токены в .env

---

### Общий запрос и обработка

- `send_request(url: str, params: dict = None) -> dict | None`
    - Универсальный GET-запрос, автообновление токена, обработка ошибок
- `handle_response(response: requests.Response) -> dict | None`
    - Проверка кода ответа, возврат JSON

---

### Получение данных

- `get_portals() -> dict | None`
    - GET {base_url}/portals/

- `get_entities_by_filter(entity_type: str, created_after: str = None, created_before: str = None, closed_after: str = None, closed_before: str = None, owner_id: str = None, tags: list[str] = None, milestone_id: str = None, tasklist_id: str = None) -> list[dict]`
    - GET {base_url}/projects/{project_id}/{entity_type}/ с фильтрами

- `get_users(search_term: str = None) -> list[dict]`
    - GET {base_url}/projects/{project_id}/users/
    - search — фильтрация по имени/email

- `get_tasks_by_milestone(milestone_id: str) -> list[dict]`
    - Получает задачи по milestone

- `get_tasks_by_tasklist(tasklist_id: str) -> list[dict]`
    - Получает задачи по tasklist

- `get_tasks_by_title(title: str) -> list[dict]`
    - Поиск задач по названию таск-листа или milestone

- `get_tasklist_id_by_name(tasklist_name: str) -> str | None`
    - Получает ID таск-листа по названию

- `get_milestone_id_by_name(milestone_name: str) -> str | None`
    - Получает ID milestone по названию

- `get_tasks_in_date_range(start_date: str, end_date: str) -> list[dict]`
    - Получает задачи в диапазоне дат

- `get_blueprint_graph() -> dict | None`
    - GET {base_url}/automation/blueprint/{project_id}/graph

- `get_bug_statuses() -> list[dict]`
    - GET {base_url}/projects/{project_id}/bugs/defaultfields/
    - Возвращает status_details

- `get_project_tags() -> list[dict]`
    - GET {base_url}/projects/{project_id}/tags/

---

### Управление тегами и багами

- `manage_tag(tag_id: str, entity_id: str, entity_type: int, action: str) -> bool`
    - POST {base_url}/projects/{project_id}/tags/{action}
    - action: associate/dissociate

- `create_bug(title: str, description: str, assignee_id: str = None, priority: str = None) -> dict | None`
    - POST {base_url}/projects/{project_id}/bugs/

---

## Google Sheets API (google_sheets_client.py)

- Чтение/запись по сервисному аккаунту
- Работа с уникальной таблицей Volupta (структура фиксирована)
- Экспорт тест-плана, дефектов, отчёта по спринту

---

## Примеры флоу

**Генерация тест-плана по milestone:**
1. Получить ID milestone: `get_milestone_id_by_name`
2. Получить задачи: `get_tasks_by_milestone`
3. Сгенерировать тест-план (TestPlanGenerator)
4. Экспортировать в Google Sheet

**Генерация отчёта по датам:**
1. Получить задачи: `get_tasks_in_date_range`
2. Получить баги: `get_bugs_in_date_range`
3. Получить закрытые баги: `get_closed_bugs_in_date_range`

---

## Форматы данных

**BUG:**
- id, title, description, assignee_id, assignee_name, status, tags, milestone, module, priority, severity, etc.

**Task:**
- id, title, status, assignee_id, milestone_id, tags, etc.

**User:**
- id, name, role, email

**Status:**
- status_id, status_name, is_default, is_closed

---

## Важно

- Все методы работают через REST Zoho API, параметры передаются через GET или POST, авторизация через OAuth2 (access_token).
- Структура моделей и параметры должны соответствовать Python-оригиналу.
- Для интеграции с Google Sheets использовать service_account.json, структура Volupta фиксирована.

---

**Документ полностью рабочий, соответствует исходному коду. Для любого метода, класса, параметра — см. соответствующий код Python-версии.**