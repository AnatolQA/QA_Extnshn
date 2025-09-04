// Менеджер настроек расширения - сохранение, загрузка и применение конфигурации
class SettingsManager {
  constructor() {
    this.defaultSettings = {
      stagingUrl: '',
      productionUrl: '',
      emailDomain: 'example.com',
      emailSuffix: 'de',
      autoSaveEmails: true,
      darkTheme: false,
      showNotifications: true,
      enablePixelPerfect: true,
      enableRuler: true,
      enableFakeFiller: true,
      language: 'en'
    };
    
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.bindEvents();
    this.updateVersion();
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get(this.defaultSettings);
      this.settings = { ...this.defaultSettings, ...result };
      this.updateUI();
    } catch (error) {
      console.error('Settings loading error:', error);
      this.settings = { ...this.defaultSettings };
    }
  }

  updateUI() {
    // Обновление полей ввода значениями из настроек
    document.getElementById('stagingUrl').value = this.settings.stagingUrl;
    document.getElementById('productionUrl').value = this.settings.productionUrl;
    document.getElementById('emailDomain').value = this.settings.emailDomain;
    document.getElementById('emailSuffix').value = this.settings.emailSuffix;
    
    // Обновление состояния чекбоксов
    document.getElementById('autoSaveEmails').checked = this.settings.autoSaveEmails;
    document.getElementById('darkTheme').checked = this.settings.darkTheme;
    document.getElementById('showNotifications').checked = this.settings.showNotifications;
    document.getElementById('enablePixelPerfect').checked = this.settings.enablePixelPerfect;
    document.getElementById('enableRuler').checked = this.settings.enableRuler;
    document.getElementById('enableFakeFiller').checked = this.settings.enableFakeFiller;
    
    // Обновление выбранного языка интерфейса
    const languageSelect = document.getElementById('language');
    if (languageSelect) {
      languageSelect.value = this.settings.language;
    }
    
    // Применение темной темы к интерфейсу
    if (this.settings.darkTheme) {
      document.body.classList.add('dark-theme');
    }
  }

  bindEvents() {
    // Обработчик кнопки закрытия окна настроек
    document.getElementById('closeSettings').addEventListener('click', () => {
      window.close();
    });

    // Обработчик кнопки сохранения настроек
    document.getElementById('saveSettings').addEventListener('click', () => {
      this.saveSettings();
    });

    // Обработчик кнопки сброса настроек
    document.getElementById('resetSettings').addEventListener('click', () => {
      this.resetSettings();
    });

    // Обработчик переключения темной темы
    document.getElementById('darkTheme').addEventListener('change', (e) => {
      if (e.target.checked) {
        document.body.classList.add('dark-theme');
      } else {
        document.body.classList.remove('dark-theme');
      }
    });
    
    // Обработчик смены языка интерфейса
    const languageSelect = document.getElementById('language');
    if (languageSelect) {
      languageSelect.addEventListener('change', (e) => {
        const newLanguage = e.target.value;
        chrome.storage.sync.set({ language: newLanguage });
        if (typeof i18n !== 'undefined') {
          i18n.setLanguage(newLanguage);
        }
      });
    }

    // Валидация суффикса электронной почты
    const emailSuffixInput = document.getElementById('emailSuffix');
    if (emailSuffixInput) {
      emailSuffixInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/[^a-zA-Z]/g, '').toLowerCase();
        if (value.length > 2) value = value.slice(0, 2);
        e.target.value = value;
      });
    }
    
    // Настройка автоматического сохранения при изменении
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
      input.addEventListener('change', () => {
        this.collectSettings();
      });
    });
  }

  collectSettings() {
    const languageSelect = document.getElementById('language');
    this.settings = {
      stagingUrl: document.getElementById('stagingUrl').value,
      productionUrl: document.getElementById('productionUrl').value,
      emailDomain: document.getElementById('emailDomain').value,
      emailSuffix: document.getElementById('emailSuffix').value.toLowerCase().slice(0, 2),
      autoSaveEmails: document.getElementById('autoSaveEmails').checked,
      darkTheme: document.getElementById('darkTheme').checked,
      showNotifications: document.getElementById('showNotifications').checked,
      enablePixelPerfect: document.getElementById('enablePixelPerfect').checked,
      enableRuler: document.getElementById('enableRuler').checked,
      enableFakeFiller: document.getElementById('enableFakeFiller').checked,
      language: languageSelect ? languageSelect.value : 'en'
    };
  }

  async saveSettings() {
    try {
      this.collectSettings();
      await chrome.storage.sync.set(this.settings);
      
      // Отображение уведомления об успешном сохранении
      this.showNotification(i18n.t('Settings saved'), 'success');
      
      // Автоматическое закрытие окна через небольшую задержку
      setTimeout(() => {
        window.close();
      }, 1000);
      
    } catch (error) {
      console.error('Settings saving error:', error);
      this.showNotification('Settings save error', 'error');
    }
  }

  async resetSettings() {
    if (confirm(i18n.t('Reset all settings?'))) {
      try {
        await chrome.storage.sync.clear();
        this.settings = { ...this.defaultSettings };
        this.updateUI();
        this.showNotification('Settings reset', 'success');
      } catch (error) {
        console.error('Settings reset error:', error);
        this.showNotification('Settings reset error', 'error');
      }
    }
  }

  updateVersion() {
    const versionElement = document.getElementById('extensionVersion');
    if (versionElement && typeof getVersion === 'function') {
      versionElement.textContent = getVersion();
    }
  }

  showNotification(message, type = 'info') {
    // Создание и отображение всплывающего уведомления
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 16px;
      border-radius: 6px;
      color: white;
      font-size: 14px;
      font-weight: 500;
      z-index: 10000;
      transition: all 0.3s ease;
      background: ${type === 'success' ? '#34c759' : type === 'error' ? '#ff3b30' : '#007aff'};
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    // Автоматическое скрытие уведомления через 3 секунды
    setTimeout(() => {
      notification.style.opacity = '0';
      notification.style.transform = 'translateY(-20px)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }
}

// Автоматическая инициализация менеджера настроек при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  new SettingsManager();
  // Инициализация системы локализации после загрузки настроек
  setTimeout(() => {
    if (typeof i18n !== 'undefined') {
      i18n.loadLanguage();
    }
  }, 100);
});