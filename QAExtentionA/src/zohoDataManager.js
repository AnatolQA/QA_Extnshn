// src/zohoDataManager.js

import * as zohoApi from './zohoApi.js';
import { UserManager, TaskStatusManager, DefectStatusManager } from './zohoModels.js';

// --- Синхронизация пользователей ---
export async function syncUsers(baseUrl, projectId, accessToken) {
    const data = await zohoApi.getUsers(baseUrl, projectId, accessToken);
    const manager = new UserManager();
    manager.load_users(data.users || []);
    chrome.storage.local.set({ zohoUsers: data.users || [] });
    return manager;
}

// --- Синхронизация статусов задач ---
export async function syncTaskStatuses(baseUrl, projectId, accessToken) {
    // Получи статусы через zohoApi (добавь нужный метод)
    // Пример:
    // const data = await zohoApi.getTaskStatuses(baseUrl, projectId, accessToken);
    // const manager = new TaskStatusManager();
    // manager.load_statuses(data.statuses || []);
    // chrome.storage.local.set({ zohoTaskStatuses: data.statuses || [] });
    // return manager;
}

// --- Синхронизация статусов дефектов ---
export async function syncDefectStatuses(baseUrl, projectId, accessToken) {
    const data = await zohoApi.getBugStatuses(baseUrl, projectId, accessToken);
    const manager = new DefectStatusManager();
    manager.load_statuses(data.status_details || []);
    chrome.storage.local.set({ zohoDefectStatuses: data.status_details || [] });
    return manager;
}