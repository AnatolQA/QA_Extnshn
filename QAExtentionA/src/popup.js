import { getAuthUrl, fetchAccessToken } from './zohoApi.js';
import { GoogleApiClient } from './googleApi.js';

// --- Элементы UI ---
const zohoAuthBtn = document.getElementById('authBtn');
const googleAuthBtn = document.getElementById('googleAuthBtn');
const statusDiv = document.getElementById('status');
const resultDiv = document.getElementById('result');

// --- Конфиг Zoho ---
const ZOHO_CLIENT_ID = 'ВАШ_CLIENT_ID';
const ZOHO_CLIENT_SECRET = 'ВАШ_CLIENT_SECRET';
const ZOHO_REDIRECT_URI = 'ВАШ_REDIRECT_URI';
const ZOHO_SCOPE = 'ZohoProjects.projects.ALL';

// --- Конфиг Google ---
const GOOGLE_API_KEY = 'ВАШ_GOOGLE_API_KEY';
const GOOGLE_CLIENT_ID = 'ВАШ_GOOGLE_CLIENT_ID';

// --- Google API клиент ---
const googleClient = new GoogleApiClient(GOOGLE_API_KEY, GOOGLE_CLIENT_ID);

// --- Загрузка токенов из chrome.storage ---
async function loadTokens() {
    return new Promise(resolve => {
        chrome.storage.local.get(['zohoTokens', 'googleTokens'], resolve);
    });
}

// --- Сохранение токенов ---
function saveTokens(type, tokens) {
    const key = type === 'zoho' ? 'zohoTokens' : 'googleTokens';
    chrome.storage.local.set({ [key]: tokens });
}

// --- UI: показать статус токенов ---
async function showStatus() {
    const { zohoTokens, googleTokens } = await loadTokens();
    statusDiv.innerHTML =
        `<b>Zoho:</b> ${zohoTokens?.access_token ? '✅' : '❌'}<br>` +
        `<b>Google:</b> ${googleTokens?.access_token ? '✅' : '❌'}`;
}

// --- Авторизация Zoho ---
zohoAuthBtn.addEventListener('click', async () => {
    resultDiv.textContent = '';
    const url = getAuthUrl(ZOHO_CLIENT_ID, ZOHO_REDIRECT_URI, ZOHO_SCOPE);
    window.open(url, '_blank', 'width=500,height=700');
    const code = prompt('Вставьте code из адресной строки Zoho:');
    if (!code) return;
    try {
        const tokens = await fetchAccessToken(ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REDIRECT_URI, code);
        saveTokens('zoho', tokens);
        resultDiv.textContent = 'Zoho токен сохранён!';
    } catch (e) {
        resultDiv.textContent = 'Ошибка авторизации Zoho: ' + e.message;
    }
    showStatus();
});

// --- Авторизация Google ---
googleAuthBtn.addEventListener('click', async () => {
    resultDiv.textContent = '';
    try {
        await googleClient.init();
        await googleClient.signIn();
        const auth = gapi.auth2.getAuthInstance();
        const user = auth.currentUser.get();
        const access_token = user.getAuthResponse().access_token;
        saveTokens('google', { access_token });
        resultDiv.textContent = 'Google токен сохранён!';
    } catch (e) {
        resultDiv.textContent = 'Ошибка авторизации Google: ' + e.message;
    }
    showStatus();
});

function loadGapiScript() {
    return new Promise((resolve, reject) => {
        if (window.gapi) return resolve();
        const script = document.createElement('script');
        script.src = 'https://apis.google.com/js/api.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// --- Показать статус при загрузке ---
showStatus();

// --- Кнопка настроек ---
document.getElementById('settingsBtn').onclick = () => {
    chrome.runtime.openOptionsPage();
};

await loadGapiScript();
// далее инициализация GoogleApiClient