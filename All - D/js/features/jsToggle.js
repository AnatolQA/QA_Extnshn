// Инструмент для временного отключения JavaScript на странице
class JSToggle {
  constructor() {
    this.isDisabled = false;
  }

  toggle() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      
      if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
        showNotification('JS Toggle не работает на служебных страницах', 'error');
        return;
      }

      if (!this.isDisabled) {
        this.disable(tab);
      } else {
        this.enable(tab);
      }
    });
  }

  disable(tab) {
    // Инжектируем код для блокировки JavaScript
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        // Отключение основных JavaScript функций
        const originalSetTimeout = window.setTimeout;
        const originalSetInterval = window.setInterval;
        const originalAddEventListener = EventTarget.prototype.addEventListener;
        
        window.setTimeout = () => {};
        window.setInterval = () => {};
        EventTarget.prototype.addEventListener = () => {};
        
        // Остановка всех CSS анимаций и переходов
        const style = document.createElement('style');
        style.textContent = '*, *::before, *::after { animation: none !important; transition: none !important; }';
        document.head.appendChild(style);
        
        // Отображение индикатора отключенного JavaScript
        const indicator = document.createElement('div');
        indicator.id = 'js-disabled-indicator';
        indicator.style.cssText = `
          position: fixed !important;
          top: 10px !important;
          left: 10px !important;
          background: #ff3b30 !important;
          color: white !important;
          padding: 8px 12px !important;
          border-radius: 6px !important;
          z-index: 1000000 !important;
          font-family: Arial, sans-serif !important;
          font-size: 12px !important;
          font-weight: bold !important;
          cursor: pointer !important;
        `;
        indicator.textContent = '🚫 JavaScript отключен (клик для перезагрузки)';
        indicator.onclick = () => location.reload();
        document.body.appendChild(indicator);
        
        // Сохранение оригинальных функций для последующего восстановления
        window.jsToggleRestore = {
          setTimeout: originalSetTimeout,
          setInterval: originalSetInterval,
          addEventListener: originalAddEventListener
        };
      }
    }).then(() => {
      this.isDisabled = true;
      showNotification('JavaScript частично отключен', 'success');
    }).catch(() => {
      showNotification('Ошибка отключения JavaScript', 'error');
    });
  }

  enable(tab) {
    // Восстановление работы JavaScript на странице
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        if (window.jsToggleRestore) {
          window.setTimeout = window.jsToggleRestore.setTimeout;
          window.setInterval = window.jsToggleRestore.setInterval;
          EventTarget.prototype.addEventListener = window.jsToggleRestore.addEventListener;
          delete window.jsToggleRestore;
        }
        
        const indicator = document.getElementById('js-disabled-indicator');
        if (indicator) indicator.remove();
        
        const style = document.querySelector('style');
        if (style && style.textContent.includes('animation: none')) {
          style.remove();
        }
      }
    }).then(() => {
      this.isDisabled = false;
      showNotification('JavaScript включен', 'success');
    }).catch(() => {
      showNotification('Ошибка включения JavaScript', 'error');
    });
  }
}

const jsToggle = new JSToggle();