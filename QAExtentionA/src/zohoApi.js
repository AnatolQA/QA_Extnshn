// src/zohoApi.js — основной клиент для Zoho API

const ZOHO_AUTH_URL = 'https://accounts.zoho.com/oauth/v2/auth';
const ZOHO_TOKEN_URL = 'https://accounts.zoho.com/oauth/v2/token';

export function getAuthUrl(clientId, redirectUri, scope = 'ZohoProjects.projects.ALL') {
    const params = new URLSearchParams({
        response_type: 'code',
        client_id: clientId,
        scope,
        redirect_uri: redirectUri,
        access_type: 'offline',
        prompt: 'consent'
    });
    return `${ZOHO_AUTH_URL}?${params.toString()}`;
}

export async function fetchAccessToken(clientId, clientSecret, redirectUri, code) {
    const params = new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        code
    });

    const response = await fetch(ZOHO_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString()
    });

    if (!response.ok) throw new Error('Ошибка получения токена Zoho');
    return await response.json();
}

export async function refreshAccessToken(clientId, clientSecret, refreshToken) {
    const params = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken
    });

    const response = await fetch(ZOHO_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString()
    });

    if (!response.ok) throw new Error('Ошибка обновления токена Zoho');
    return await response.json();
}

// Универсальный GET/POST-запрос с автообновлением токена
export async function sendRequest(url, method = 'GET', params = {}, accessToken = '') {
    const headers = {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
    };
    let fetchUrl = url;
    let options = { method, headers };

    if (method === 'GET' && Object.keys(params).length) {
        fetchUrl += '?' + new URLSearchParams(params).toString();
    } else if (method === 'POST') {
        options.body = JSON.stringify(params);
    }

    const response = await fetch(fetchUrl, options);
    if (!response.ok) throw new Error('Ошибка запроса к Zoho API');
    return await response.json();
}

// Получение порталов
export async function getPortals(baseUrl, accessToken) {
    const url = `${baseUrl}/portals/`;
    return await sendRequest(url, 'GET', {}, accessToken);
}

// Получение пользователей
export async function getUsers(baseUrl, projectId, accessToken, searchTerm = '') {
    const url = `${baseUrl}/projects/${projectId}/users/`;
    const params = searchTerm ? { search: searchTerm } : {};
    return await sendRequest(url, 'GET', params, accessToken);
}

// Получение задач по milestone
export async function getTasksByMilestone(baseUrl, projectId, milestoneId, accessToken) {
    const url = `${baseUrl}/projects/${projectId}/milestones/${milestoneId}/tasks/`;
    return await sendRequest(url, 'GET', {}, accessToken);
}

// Получение задач по таск-листу
export async function getTasksByTasklist(baseUrl, projectId, tasklistId, accessToken) {
    const url = `${baseUrl}/projects/${projectId}/tasklists/${tasklistId}/tasks/`;
    return await sendRequest(url, 'GET', {}, accessToken);
}

// Получение задач по названию
export async function getTasksByTitle(baseUrl, projectId, title, accessToken) {
    const url = `${baseUrl}/projects/${projectId}/tasks/`;
    const params = { search: title };
    return await sendRequest(url, 'GET', params, accessToken);
}

// Получение ID таск-листа по названию
export async function getTasklistIdByName(baseUrl, projectId, name, accessToken) {
    const url = `${baseUrl}/projects/${projectId}/tasklists/`;
    const params = { search: name };
    const res = await sendRequest(url, 'GET', params, accessToken);
    return res?.tasklists?.[0]?.id || null;
}

// Получение ID milestone по названию
export async function getMilestoneIdByName(baseUrl, projectId, name, accessToken) {
    const url = `${baseUrl}/projects/${projectId}/milestones/`;
    const params = { search: name };
    const res = await sendRequest(url, 'GET', params, accessToken);
    return res?.milestones?.[0]?.id || null;
}

// Получение задач в диапазоне дат
export async function getTasksInDateRange(baseUrl, projectId, startDate, endDate, accessToken) {
    const url = `${baseUrl}/projects/${projectId}/tasks/`;
    const params = { start_date: startDate, end_date: endDate };
    return await sendRequest(url, 'GET', params, accessToken);
}

// Получение статусов багов
export async function getBugStatuses(baseUrl, projectId, accessToken) {
    const url = `${baseUrl}/projects/${projectId}/bugs/defaultfields/`;
    return await sendRequest(url, 'GET', {}, accessToken);
}

// Получение тегов проекта
export async function getProjectTags(baseUrl, projectId, accessToken) {
    const url = `${baseUrl}/projects/${projectId}/tags/`;
    return await sendRequest(url, 'GET', {}, accessToken);
}

// Управление тегом (associate/dissociate)
export async function manageTag(baseUrl, projectId, tagId, entityId, entityType, action, accessToken) {
    const url = `${baseUrl}/projects/${projectId}/tags/${action}/`;
    const params = { tag_id: tagId, entity_id: entityId, entity_type: entityType };
    return await sendRequest(url, 'POST', params, accessToken);
}

// Создание бага
export async function createBug(baseUrl, projectId, accessToken, { title, description, assignee_id, priority }) {
    const url = `${baseUrl}/projects/${projectId}/bugs/`;
    const params = { title, description, assignee_id, priority };
    return await sendRequest(url, 'POST', params, accessToken);
}