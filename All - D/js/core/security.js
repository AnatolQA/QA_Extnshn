// Менеджер безопасности для валидации входных данных
class SecurityManager {
  static isValidURL(url) {
    if (!url || typeof url !== 'string') return false;
    
    try {
      const urlObj = new URL(url);
      // Разрешаем только HTTP и HTTPS протоколы
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch (e) {
      return false;
    }
  }
  
  static validateInput(input, maxLength = 200) {
    if (!input || typeof input !== 'string') return '';
    
    // Удаляем потенциально опасные символы
    const sanitized = input
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<[^>]*>/g, '')
      .trim();
    
    // Ограничиваем длину
    return sanitized.substring(0, maxLength);
  }
  
  static validateEmailSuffix(suffix) {
    if (!suffix || typeof suffix !== 'string') return 'de';
    
    // Только буквы, максимум 2 символа
    const cleaned = suffix.replace(/[^a-zA-Z]/g, '').toLowerCase();
    return cleaned.substring(0, 2) || 'de';
  }
  
  static checkRateLimit(action, maxAttempts, timeWindow) {
    const now = Date.now();
    const key = `rateLimit_${action}`;
    
    // Получаем данные о попытках из localStorage
    let attempts = [];
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        attempts = JSON.parse(stored);
      }
    } catch (e) {
      attempts = [];
    }
    
    // Фильтруем старые попытки
    attempts = attempts.filter(time => now - time < timeWindow);
    
    // Проверяем лимит
    if (attempts.length >= maxAttempts) {
      return false;
    }
    
    // Добавляем текущую попытку
    attempts.push(now);
    
    // Сохраняем обновленные данные
    try {
      localStorage.setItem(key, JSON.stringify(attempts));
    } catch (e) {
      // Игнорируем ошибки localStorage
    }
    
    return true;
  }
  
  static isSafeTab(tab) {
    if (!tab || !tab.url) return false;
    
    // Проверяем, что это не системная страница браузера
    const unsafeProtocols = ['chrome:', 'chrome-extension:', 'moz-extension:', 'about:', 'file:'];
    return !unsafeProtocols.some(protocol => tab.url.startsWith(protocol));
  }
}