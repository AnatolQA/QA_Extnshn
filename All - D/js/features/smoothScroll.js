// Плавная прокрутка колесиком мыши для элементов интерфейса
document.addEventListener('DOMContentLoaded', () => {
  const scrollableElements = [
    '.settings-content',
    '.settings-tab-content', 
    '.template-list',
    '#emailHistoryList',
    '.jwt-part pre'
  ];

  scrollableElements.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      element.style.scrollBehavior = 'auto';
      
      element.addEventListener('wheel', (e) => {
        e.preventDefault();
        
        const delta = e.deltaY;
        const scrollAmount = delta * 0.8;
        
        element.scrollBy({
          top: scrollAmount,
          behavior: 'smooth'
        });
      });
    });
  });
});