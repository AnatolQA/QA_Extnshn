// Инициализация расширения при первом запуске
document.addEventListener('DOMContentLoaded', () => {
  // Устанавливаем английский язык по умолчанию при первом запуске
  chrome.storage.sync.get(['language'], (data) => {
    if (!data.language) {
      chrome.storage.sync.set({ language: 'en' });
    }
  });
  
  // Инициализируем i18n после небольшой задержки
  setTimeout(() => {
    if (typeof i18n !== 'undefined') {
      i18n.loadLanguage();
    }
  }, 100);
});