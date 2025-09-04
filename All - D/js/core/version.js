// Версия расширения
const EXTENSION_VERSION = '1.2.0';

// История версий:
// 1.0.0 - Базовый функционал (генерация email, история, оплата)
// 1.1.0 - Добавлены Pixel Perfect, Fake Filler, настройки ссылок
// 1.2.0 - Добавлена линейка измерений (в разработке)

// Функция для получения версии
function getVersion() {
  return EXTENSION_VERSION;
}

// Функция для отображения версии в консоли
function logVersion() {
  console.log(`%c📦 Расширение v${EXTENSION_VERSION}`, 'color: #007aff; font-weight: bold;');
}