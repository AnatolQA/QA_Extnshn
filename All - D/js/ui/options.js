// Функциональность страницы настроек
document.addEventListener('DOMContentLoaded', () => {
  // Инициализация менеджера настроек
  settingsManager.loadSettings();
  
  // Навигация по вкладкам
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabSections = document.querySelectorAll('.tab-section');
  
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;
      
      // Обновление кнопок навигации
      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Обновление секций вкладок
      tabSections.forEach(section => {
        section.classList.remove('active');
        if (section.id === `${targetTab}-tab`) {
          section.classList.add('active');
        }
      });
    });
  });
  
  // Сохранение настроек
  document.getElementById('saveSettings').addEventListener('click', () => {
    settingsManager.saveSettings();
    showNotification('Settings saved successfully!', 'success');
  });
  
  // Сброс настроек
  document.getElementById('resetSettings').addEventListener('click', () => {
    if (confirm('Reset all settings to default values?')) {
      settingsManager.resetSettings();
      showNotification('Settings reset successfully!', 'success');
    }
  });
  
  // Очистка истории
  document.getElementById('clearHistory').addEventListener('click', () => {
    if (confirm('Clear all email history?')) {
      chrome.storage.sync.remove('emailHistory', () => {
        showNotification('History cleared!', 'success');
      });
    }
  });
  
  // Экспорт данных
  document.getElementById('exportData').addEventListener('click', () => {
    chrome.storage.sync.get(null, (data) => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `extension-settings-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showNotification('Data exported!', 'success');
    });
  });
  
  // Импорт данных
  document.getElementById('importData').addEventListener('click', () => {
    document.getElementById('importFile').click();
  });
  
  document.getElementById('importFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          chrome.storage.sync.set(data, () => {
            settingsManager.loadSettings();
            showNotification('Data imported successfully!', 'success');
          });
        } catch (error) {
          showNotification('Import failed: Invalid file format', 'error');
        }
      };
      reader.readAsText(file);
    }
  });
  
  // Применение темной темы, если включена
  chrome.storage.sync.get(['tabSettings'], (data) => {
    const settings = data.tabSettings || {};
    if (settings.darkTheme) {
      document.body.classList.add('dark-theme');
    }
  });
});

// Простая система уведомлений для страницы настроек
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 10000;
    opacity: 0;
    transition: opacity 0.3s ease;
  `;
  
  if (type === 'success') {
    notification.style.background = '#34c759';
  } else if (type === 'error') {
    notification.style.background = '#ff3b30';
  } else {
    notification.style.background = '#007aff';
  }
  
  document.body.appendChild(notification);
  
  setTimeout(() => notification.style.opacity = '1', 100);
  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}