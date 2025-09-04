function formatDate(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}_${month}_${day}_${hours}_${minutes}_${seconds}`;
}

function setStatus(elementId, message) {
  const isError = message.includes('Ошибка') || message.includes('не найдена');
  const isSuccess = message.includes('скопирован') || message.includes('вставлен') || message.includes('открыто');
  
  let type = 'info';
  if (isError) type = 'error';
  else if (isSuccess) type = 'success';
  
  showNotification(message, type);
}