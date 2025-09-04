// Менеджер настроек вкладок и общих параметров расширения
class SettingsManager {
  constructor() {
    this.defaultSettings = {
      // Общие настройки вкладок
      actionsTab: true,
      templatesTab: true,
      historyTab: true,
      jwtTab: true,
      
      // Настройки URL адресов
      stagUrl: '',
      prodUrl: '',
      emailSuffix: 'de',
      stagMailhog: '',
      prodMailhog: '',
      
      // Настройки внешнего вида
      darkTheme: false,
      language: 'en',
      
      // Настройки данных и синхронизации
      syncEnabled: true,
      historyLimit: 10
    };
    this.initThemeBeforeAnimation();
    this.loadSettings();
    this.initEventListeners();
  }

  loadSettings() {
    chrome.storage.sync.get('tabSettings', (data) => {
      this.settings = { ...this.defaultSettings, ...data.tabSettings };
      this.applySettings();
      this.applyTheme();
      this.updateCheckboxes();
    });
  }

  saveSettings() {
    chrome.storage.sync.set({ tabSettings: this.settings });
  }

  applySettings() {
    const tabs = {
      actions: document.querySelector('[data-tab="actions"]'),
      templates: document.querySelector('[data-tab="templates"]'),
      history: document.querySelector('[data-tab="history"]'),
      jwt: document.querySelector('[data-tab="jwt"]')
    };

    const contents = {
      actions: document.getElementById('actions-tab'),
      templates: document.getElementById('templates-tab'),
      history: document.getElementById('history-tab'),
      jwt: document.getElementById('jwt-tab')
    };

    // Применение настроек видимости вкладок
    Object.keys(tabs).forEach(key => {
      const settingKey = `${key}Tab`;
      if (this.settings[settingKey]) {
        tabs[key]?.classList.remove('hidden');
      } else {
        tabs[key]?.classList.add('hidden');
        contents[key]?.classList.add('hidden');
      }
    });

    // Переключение на первую видимую вкладку, если активная скрыта
    const activeTab = document.querySelector('.tab.active');
    if (activeTab && activeTab.classList.contains('hidden')) {
      const firstVisibleTab = document.querySelector('.tab:not(.hidden)');
      if (firstVisibleTab) {
        activeTab.classList.remove('active');
        firstVisibleTab.classList.add('active');
        
        // Обновление отображения контента вкладок
        document.querySelectorAll('.tab-content').forEach(content => {
          content.classList.add('hidden');
        });
        
        const targetTab = firstVisibleTab.getAttribute('data-tab');
        document.getElementById(`${targetTab}-tab`).classList.remove('hidden');
      }
    }
  }

  updateCheckboxes() {
    Object.keys(this.settings).forEach(key => {
      const element = document.getElementById(key);
      if (element) {
        if (element.type === 'checkbox') {
          element.checked = this.settings[key];
        } else if (element.type === 'url' || element.type === 'text' || element.tagName === 'SELECT') {
          element.value = this.settings[key];
        }
      }
    });
    
    // Обновление суффикса электронной почты
    const emailSuffixInput = document.getElementById('emailSuffix');
    if (emailSuffixInput) {
      emailSuffixInput.value = this.settings.emailSuffix || 'de';
    }
    
    // Обновление языка интерфейса
    if (typeof i18n !== 'undefined') {
      i18n.setLanguage(this.settings.language || 'en');
    }
  }

  switchSettingsTab(tabName) {
    // Переключение между вкладками настроек
    document.querySelectorAll('.settings-tab').forEach(tab => {
      tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Отображение контента выбранной вкладки
    document.querySelectorAll('.settings-tab-content').forEach(content => {
      content.classList.add('hidden');
    });
    document.getElementById(`${tabName}-settings`).classList.remove('hidden');
  }
  
  applyAllSettings() {
    this.applySettings();
    this.applyTheme();
    this.applyAppearance();
  }
  
  getUrl(type) {
    const url = this.settings[type] || this.defaultSettings[type];
    // Проверяем, что URL не пустой и валидный
    if (!url || url.trim() === '') {
      return this.defaultSettings[type];
    }
    return url;
  }
  
  applyTheme() {
    if (this.settings.darkTheme) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }
  
  applyAppearance() {
    // Ничего не делаем, только темная тема
  }
  
  clearHistory() {
    if (confirm(i18n.t('Clear all history?'))) {
      chrome.storage.sync.remove('emailHistory', () => {
        // Обновляем отображение истории сразу после очистки
        if (typeof emailHistoryManager !== 'undefined') {
          emailHistoryManager.loadHistory();
        }
        showNotification(i18n.t('History cleared'), 'success');
      });
    }
  }
  
  exportData() {
    chrome.storage.sync.get(null, (data) => {
      const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `extension-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showNotification(i18n.t('Data exported'), 'success');
    });
  }
  
  importData(file) {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        chrome.storage.sync.set(data, () => {
          showNotification(i18n.t('Data imported'), 'success');
          setTimeout(() => location.reload(), 1000);
        });
      } catch (error) {
        showNotification(i18n.t('Import error'), 'error');
      }
    };
    reader.readAsText(file);
  }
  
  initThemeBeforeAnimation() {
    // Применение темы до запуска анимаций интерфейса
    chrome.storage.sync.get('tabSettings', (data) => {
      const settings = { ...this.defaultSettings, ...data.tabSettings };
      if (settings.darkTheme) {
        document.body.classList.add('dark-theme');
      }
    });
  }

  openSettings() {
    document.getElementById('settingsModal').classList.remove('hidden');
  }

  closeSettings() {
    document.getElementById('settingsModal').classList.add('hidden');
  }

  toggleSettings() {
    const modal = document.getElementById('settingsModal');
    if (modal.classList.contains('hidden')) {
      this.openSettings();
    } else {
      this.closeSettings();
    }
  }

  initEventListeners() {
    document.addEventListener('DOMContentLoaded', () => {
      // Обработчик кнопки открытия модального окна настроек
      document.getElementById('settingsBtn').addEventListener('click', () => {
        this.openSettings();
      });

      // Обработчик кнопки закрытия модального окна
      document.getElementById('closeSettings').addEventListener('click', () => {
        this.closeSettings();
      });

      // Обработчики переключения между вкладками настроек
      document.querySelectorAll('.settings-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          this.switchSettingsTab(tab.dataset.tab);
        });
      });
      
      // Обработчики чекбоксов для булевых настроек
      const checkboxSettings = ['actionsTab', 'templatesTab', 'historyTab', 'jwtTab',
                               'darkTheme', 'syncEnabled'];
      
      checkboxSettings.forEach(settingKey => {
        const checkbox = document.getElementById(settingKey);
        if (checkbox) {
          checkbox.addEventListener('change', (e) => {
            this.settings[settingKey] = e.target.checked;
            this.saveSettings();
            this.applyAllSettings();
          });
        }
      });
      
      // Обработчики полей ввода URL и текстовых настроек
      const urlSettings = ['stagUrl', 'prodUrl', 'stagMailhog', 'prodMailhog'];
      const textSettings = ['emailSuffix'];
      
      urlSettings.forEach(settingKey => {
        const input = document.getElementById(settingKey);
        if (input) {
          input.addEventListener('input', (e) => {
            const value = e.target.value;
            if (SecurityManager.isValidURL(value) || value === '') {
              this.settings[settingKey] = value;
              input.style.borderColor = '';
            } else {
              input.style.borderColor = '#ff3b30';
              input.title = 'Invalid or dangerous URL';
              return;
            }
            this.saveSettings();
          });
        }
      });
      
      // Обработчики текстовых полей с валидацией
      textSettings.forEach(settingKey => {
        const input = document.getElementById(settingKey);
        if (input) {
          input.addEventListener('input', (e) => {
            if (settingKey === 'emailSuffix') {
              let value = SecurityManager.validateEmailSuffix(e.target.value);
              e.target.value = value;
              this.settings[settingKey] = value;
            } else {
              this.settings[settingKey] = SecurityManager.validateInput(e.target.value, 200);
            }
            this.saveSettings();
          });
        }
      });
      
      // Обработчики выпадающих списков
      const selectSettings = ['historyLimit'];
      
      selectSettings.forEach(settingKey => {
        const select = document.getElementById(settingKey);
        if (select) {
          select.addEventListener('change', (e) => {
            this.settings[settingKey] = parseInt(e.target.value);
            this.saveSettings();
            this.applyAllSettings();
          });
        }
      });
      
      // Обработчик смены языка интерфейса
      const languageSelect = document.getElementById('language');
      if (languageSelect) {
        languageSelect.addEventListener('change', (e) => {
          this.settings.language = e.target.value;
          this.saveSettings();
          i18n.setLanguage(e.target.value);
        });
      }
      
      // Обработчики кнопок действий (очистка, экспорт, импорт)
      document.getElementById('clearHistory')?.addEventListener('click', () => {
        this.clearHistory();
      });
      
      document.getElementById('exportData')?.addEventListener('click', () => {
        this.exportData();
      });
      
      document.getElementById('importData')?.addEventListener('click', () => {
        document.getElementById('importFile').click();
      });
      
      document.getElementById('importFile')?.addEventListener('change', (e) => {
        this.importData(e.target.files[0]);
      });

      // Обработчик закрытия модального окна при клике вне его
      document.getElementById('settingsModal').addEventListener('click', (e) => {
        if (e.target.id === 'settingsModal') {
          this.closeSettings();
        }
      });
    });
  }
}

const settingsManager = new SettingsManager();