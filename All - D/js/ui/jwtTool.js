// Инструмент для работы с JWT токенами - декодирование и кодирование
class JWTTool {
  constructor() {
    this.initEventListeners();
  }

  // Декодирование Base64 URL
  base64UrlDecode(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    return atob(str);
  }

  // Кодирование в Base64 URL
  base64UrlEncode(str) {
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }

  // Декодирование JWT токена
  decodeJWT(token) {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) throw new Error('Invalid JWT format');

      const header = JSON.parse(this.base64UrlDecode(parts[0]));
      const payload = JSON.parse(this.base64UrlDecode(parts[1]));
      const signature = parts[2];

      return { header, payload, signature, valid: true };
    } catch (error) {
      return { error: error.message, valid: false };
    }
  }

  // Кодирование JWT (без подписи для демонстрации)
  encodeJWT(header, payload) {
    try {
      const encodedHeader = this.base64UrlEncode(JSON.stringify(header));
      const encodedPayload = this.base64UrlEncode(JSON.stringify(payload));
      return `${encodedHeader}.${encodedPayload}.signature`;
    } catch (error) {
      return null;
    }
  }

  // Обновление вида декодирования
  updateDecodeView() {
    const tokenInput = document.getElementById('jwtTokenInput');
    const headerOutput = document.getElementById('jwtHeaderOutput');
    const payloadOutput = document.getElementById('jwtPayloadOutput');
    const signatureOutput = document.getElementById('jwtSignatureOutput');

    if (!tokenInput || !headerOutput || !payloadOutput || !signatureOutput) return;

    const token = tokenInput.value.trim();
    if (!token) {
      headerOutput.textContent = '';
      payloadOutput.textContent = '';
      signatureOutput.textContent = '';
      return;
    }

    const result = this.decodeJWT(token);
    if (result.valid) {
      headerOutput.textContent = JSON.stringify(result.header, null, 2);
      payloadOutput.textContent = JSON.stringify(result.payload, null, 2);
      signatureOutput.textContent = result.signature;
    } else {
      headerOutput.textContent = `Error: ${result.error}`;
      payloadOutput.textContent = '';
      signatureOutput.textContent = '';
    }
  }

  // Обновление вида кодирования
  updateEncodeView() {
    const headerInput = document.getElementById('jwtHeaderInput');
    const payloadInput = document.getElementById('jwtPayloadInput');
    const tokenOutput = document.getElementById('jwtTokenOutput');

    if (!headerInput || !payloadInput || !tokenOutput) return;

    try {
      const header = JSON.parse(headerInput.value || '{}');
      const payload = JSON.parse(payloadInput.value || '{}');
      const token = this.encodeJWT(header, payload);
      tokenOutput.value = token || 'Invalid JSON';
    } catch (error) {
      tokenOutput.value = `Error: ${error.message}`;
    }
  }

  // Копирование в буфер обмена
  copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
      showNotification(i18n.t('Copied!'), 'success');
    }).catch(() => {
      showNotification(i18n.t('Copy error!'), 'error');
    });
  }

  // Переключение между режимами декодирования и кодирования
  switchMode(mode) {
    const decodeSection = document.getElementById('jwtDecodeSection');
    const encodeSection = document.getElementById('jwtEncodeSection');
    const decodeModeBtn = document.getElementById('jwtDecodeModeBtn');
    const encodeModeBtn = document.getElementById('jwtEncodeModeBtn');

    if (mode === 'decode') {
      decodeSection?.classList.remove('hidden');
      encodeSection?.classList.add('hidden');
      decodeModeBtn?.classList.add('active');
      encodeModeBtn?.classList.remove('active');
    } else {
      decodeSection?.classList.add('hidden');
      encodeSection?.classList.remove('hidden');
      decodeModeBtn?.classList.remove('active');
      encodeModeBtn?.classList.add('active');
    }
  }

  initEventListeners() {
    document.addEventListener('DOMContentLoaded', () => {
      // Переключение режимов
      document.getElementById('jwtDecodeModeBtn')?.addEventListener('click', () => {
        this.switchMode('decode');
      });

      document.getElementById('jwtEncodeModeBtn')?.addEventListener('click', () => {
        this.switchMode('encode');
      });

      // Режим декодирования
      document.getElementById('jwtTokenInput')?.addEventListener('input', () => {
        this.updateDecodeView();
      });

      document.getElementById('jwtCopyHeaderBtn')?.addEventListener('click', () => {
        const text = document.getElementById('jwtHeaderOutput')?.textContent;
        if (text) this.copyToClipboard(text);
      });

      document.getElementById('jwtCopyPayloadBtn')?.addEventListener('click', () => {
        const text = document.getElementById('jwtPayloadOutput')?.textContent;
        if (text) this.copyToClipboard(text);
      });

      // Режим кодирования
      document.getElementById('jwtHeaderInput')?.addEventListener('input', () => {
        this.updateEncodeView();
      });

      document.getElementById('jwtPayloadInput')?.addEventListener('input', () => {
        this.updateEncodeView();
      });

      document.getElementById('jwtCopyTokenBtn')?.addEventListener('click', () => {
        const text = document.getElementById('jwtTokenOutput')?.value;
        if (text) this.copyToClipboard(text);
      });

      // Установка значений по умолчанию
      this.setDefaults();
    });
  }

  setDefaults() {
    // Заголовок по умолчанию
    const headerInput = document.getElementById('jwtHeaderInput');
    if (headerInput && !headerInput.value) {
      headerInput.value = JSON.stringify({
        "alg": "HS256",
        "typ": "JWT"
      }, null, 2);
    }

    // Полезная нагрузка по умолчанию
    const payloadInput = document.getElementById('jwtPayloadInput');
    if (payloadInput && !payloadInput.value) {
      payloadInput.value = JSON.stringify({
        "sub": "1234567890",
        "name": "John Doe",
        "iat": Math.floor(Date.now() / 1000)
      }, null, 2);
    }

    // Обновление вида кодирования
    setTimeout(() => this.updateEncodeView(), 100);
  }
}

const jwtTool = new JWTTool();