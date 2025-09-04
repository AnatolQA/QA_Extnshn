// src/options.js
document.getElementById('saveZoho').onclick = async () => {
    await chrome.storage.local.set({
        zohoClientId: document.getElementById('zohoClientId').value,
        zohoClientSecret: document.getElementById('zohoClientSecret').value,
        zohoRedirectUri: document.getElementById('zohoRedirectUri').value,
        zohoProjectId: document.getElementById('zohoProjectId').value,
        zohoPortalName: document.getElementById('zohoPortalName').value,
    });
    document.getElementById('status').textContent = 'Zoho настройки сохранены!';
};

document.getElementById('saveGoogle').onclick = async () => {
    await chrome.storage.local.set({
        googleApiKey: document.getElementById('googleApiKey').value,
        googleClientId: document.getElementById('googleClientId').value,
    });
    document.getElementById('status').textContent = 'Google настройки сохранены!';
};

// Загрузка сохранённых значений при открытии страницы
window.onload = async () => {
    const data = await chrome.storage.local.get([
        'zohoClientId', 'zohoClientSecret', 'zohoRedirectUri', 'zohoProjectId', 'zohoPortalName',
        'googleApiKey', 'googleClientId'
    ]);
    for (const key in data) {
        if (document.getElementById(key)) document.getElementById(key).value = data[key];
    }
};