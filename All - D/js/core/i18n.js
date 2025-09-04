// Система локализации расширения
class I18n {
  constructor() {
    this.currentLanguage = 'en'; // Язык по умолчанию - английский
    this.translations = {
      en: {
        // Основные элементы интерфейса
        'Email Generator & Payment Tools': 'Email Generator & Payment Tools',
        'Extension Settings': 'Extension Settings',
        
        // Основные вкладки
        'Quick Actions': 'Quick Actions',
        'Templates': 'Templates',
        'History': 'History',
        'General': 'General',
        'Links': 'Links',
        'Appearance': 'Appearance',
        'Data': 'Data',
        'Tabs': 'Tabs',
        'Projects': 'Projects',
        
        // Кнопки действий
        'Create Email': 'Create Email',
        'Stag User': 'Stag User',
        'Prod User': 'Prod User',
        'Fill Payment': 'Fill Payment',
        'Measurements': 'Measurements',
        'Pixel Perfect': 'Pixel Perfect',
        'Fake Filler': 'Fake Filler',
        'Color Picker': 'Color Picker',
        
        // Настройки
        'Settings': 'Settings',
        'Close': 'Close',
        'Save': 'Save',
        'Reset': 'Reset',
        'Language': 'Language',
        'Dark Theme': 'Dark Theme',
        'Email': 'Email',
        'Interface': 'Interface',
        'Tools': 'Tools',
        'Version': 'Version',
        
        // Группы настроек
        'Staging URL:': 'Staging URL:',
        'Production URL:': 'Production URL:',
        'Default domain:': 'Default domain:',
        'Email suffix (2 letters):': 'Email suffix (2 letters):',
        'Auto-save generated emails': 'Auto-save generated emails',
        'Show notifications': 'Show notifications',
        'Enable Pixel Perfect': 'Enable Pixel Perfect',
        'Enable Ruler (beta)': 'Enable Ruler (beta)',
        'Enable Fake Filler': 'Enable Fake Filler',
        'Stag MailHog:': 'Stag MailHog:',
        'Prod MailHog:': 'Prod MailHog:',
        'Synchronization': 'Synchronization',
        'Chrome Sync': 'Chrome Sync',
        'Maximum records:': 'Maximum records:',
        'Clear History': 'Clear History',
        'Backup': 'Backup',
        'Export Data': 'Export Data',
        'Import Data': 'Import Data',
        
        // Уведомления
        'Email copied!': 'Email copied!',
        'Copy error!': 'Copy error!',
        'Email inserted': 'Email inserted',
        'Insert error!': 'Insert error!',
        'Settings saved': 'Settings saved',
        'History cleared': 'History cleared',
        'Data exported': 'Data exported',
        'Data imported': 'Data imported',
        'Import error': 'Import error',
        
        // Инструменты
        'Click - select and show sizes': 'Click - select and show sizes',
        'Click another - distances': 'Click another - distances', 
        'Click selected - deselect': 'Click selected - deselect',
        '🚧 New feature in development': '🚧 New feature in development',
        
        'Hover element - see color': 'Hover element - see color',
        'Click - detailed info': 'Click - detailed info',
        'Element Colors': 'Element Colors',
        'BACKGROUND': 'BACKGROUND',
        'TEXT': 'TEXT',
        'Click value to copy': 'Click value to copy',
        '✓ Copied!': '✓ Copied!',
        '✗ Error': '✗ Error',
        
        'Fake Filler enabled': 'Fake Filler enabled',
        'Fake Filler disabled': 'Fake Filler disabled',
        'Color Picker enabled': 'Color Picker enabled',
        'Color Picker disabled': 'Color Picker disabled',
        'Measurements enabled': 'Measurements enabled',
        'Measurements disabled': 'Measurements disabled',
        'Pixel Perfect enabled': 'Pixel Perfect enabled',
        'Pixel Perfect disabled': 'Pixel Perfect disabled',
        
        'Filled': 'Filled',
        'fields': 'fields',
        
        // Шаблоны
        'Template Management': 'Template Management',
        'Select template': 'Select template',
        'Insert': 'Insert',
        '+ New template': '+ New template',
        'Template Editor': 'Template Editor',
        'Template name': 'Template name',
        'Template text...': 'Template text...',
        'Cancel': 'Cancel',
        'Edit': 'Edit',
        'Delete': 'Delete',
        
        // История
        'Email History': 'Email History',
        
        // Сообщения валидации
        'Please enter template name': 'Please enter template name',
        'Please enter template text': 'Please enter template text',
        'Template name too long': 'Template name too long',
        'Template saved': 'Template saved',
        'Template deleted': 'Template deleted',
        'Template updated': 'Template updated',
        'Delete template?': 'Delete this template?',
        'Clear all history?': 'Clear all history?',
        'Reset all settings?': 'Reset all settings?',
        'Reload page to restore JS?': 'Reload page to restore JS?',
        
        // Ошибки
        'Does not work on Chrome pages': 'Does not work on Chrome pages',
        'Error filling fields': 'Error filling fields',
        'Error saving template': 'Error saving template',
        'Error loading templates': 'Error loading templates',
        
        // Редактор шаблонов
        'New Template': 'New Template',
        'Template name:': 'Template name:',
        'Template text:': 'Template text:',
        'Template inserted': 'Template inserted',
        'Order changed': 'Order changed',
        'Template not found': 'Template not found',
        'Editor not found': 'Editor not found',
        'Settings reset': 'Settings reset',
        'Settings save error': 'Settings save error',
        'Settings reset error': 'Settings reset error',
        
        // Инструмент JWT
        'JWT': 'JWT',
        'Decode': 'Decode',
        'Encode': 'Encode',
        'JWT Token:': 'JWT Token:',
        'Header': 'Header',
        'Payload': 'Payload',
        'Signature': 'Signature',
        'Header:': 'Header:',
        'Payload:': 'Payload:',
        'JWT Token': 'JWT Token',
        'Copied!': 'Copied!'
      }
    };
    
    this.loadLanguage();
  }

  loadLanguage() {
    chrome.storage.sync.get(['tabSettings', 'language'], (data) => {
      const settings = data.tabSettings || {};
      this.currentLanguage = data.language || settings.language || 'en';
      // Устанавливаем английский по умолчанию, если язык не выбран
      if (!data.language && !settings.language) {
        chrome.storage.sync.set({ language: 'en' });
      }
      this.updateInterface();
    });
  }

  setLanguage(lang) {
    this.currentLanguage = lang;
    this.updateInterface();
  }

  t(key) {
    return this.translations[this.currentLanguage][key] || key;
  }

  updateInterface() {
    // Обновляем все элементы с атрибутом data-i18n
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const key = element.getAttribute('data-i18n');
      if (element.tagName === 'TITLE') {
        document.title = this.t(key);
      } else {
        element.textContent = this.t(key);
      }
    });

    // Обновляем плейсхолдеры
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
      const key = element.getAttribute('data-i18n-placeholder');
      element.placeholder = this.t(key);
    });
    
    // Обновляем язык документа
    document.documentElement.lang = this.currentLanguage;
  }
}

const i18n = new I18n();