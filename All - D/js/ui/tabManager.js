// Менеджер вкладок главного интерфейса расширения
class TabManager {
  init() {
    document.addEventListener("DOMContentLoaded", () => {
      const tabs = document.querySelectorAll(".tab");
      const tabContents = document.querySelectorAll(".tab-content");

      tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          const target = tab.getAttribute("data-tab");
          
          // Удаление активного состояния со всех вкладок
          tabs.forEach((t) => t.classList.remove("active"));
          tabContents.forEach((content) => content.classList.add("hidden"));
          
          // Активация выбранной вкладки и отображение ее контента
          tab.classList.add("active");
          document.getElementById(`${target}-tab`).classList.remove("hidden");
        });
      });
    });
  }
}

const tabManager = new TabManager();