// Управление шаблонами
class TemplateManager {
  constructor() {
    this.templates = []; // Массив всех шаблонов
    this.currentEditIndex = -1; // Индекс редактируемого шаблона
    this.selectedIndex = 0; // Индекс выбранного шаблона
    this.openEditorWindows = new Set();
    this.loadTemplates();
    this.initEventListeners();
  }

  // Загрузка шаблонов из хранилища
  loadTemplates() {
    chrome.storage.sync.get('templates', (data) => {
      this.templates = (data.templates || []).map(template => ({
        ...template,
        fields: template.fields || []
      }));
      this.updateTemplateSelect();
      this.renderTemplateList();
    });
  }

  // Сохранение шаблонов в хранилище
  saveTemplates() {
    chrome.storage.sync.set({ templates: this.templates });
  }

  // Обновление выпадающего списка шаблонов
  updateTemplateSelect() {
    const optionsContainer = document.getElementById('selectOptions');
    const selectedText = document.getElementById('selectedText');
    
    if (!selectedText) return;
    
    optionsContainer.innerHTML = '';
    
    // Создаем опции для каждого шаблона
    this.templates.forEach((template, index) => {
      const option = document.createElement('div');
      option.className = 'select-option';
      option.textContent = template.name;
      option.addEventListener('click', () => {
        this.selectTemplate(index, template.name);
      });
      optionsContainer.appendChild(option);
    });
    
    // Автоматически выбираем первый шаблон
    if (this.templates.length > 0) {
      this.selectedIndex = 0;
      selectedText.textContent = this.templates[0].name;
    } else {
      this.selectedIndex = -1;
      selectedText.textContent = i18n.t('Select template');
    }
  }
  
  // Выбор шаблона из списка
  selectTemplate(index, name) {
    this.selectedIndex = index;
    document.getElementById('selectedText').textContent = name;
    this.closeDropdown();
  }
  
  // Открытие выпадающего списка
  openDropdown() {
    const trigger = document.querySelector('.select-trigger');
    const options = document.getElementById('selectOptions');
    trigger.classList.add('active');
    options.classList.add('show');
  }
  
  // Закрытие выпадающего списка
  closeDropdown() {
    const trigger = document.querySelector('.select-trigger');
    const options = document.getElementById('selectOptions');
    trigger.classList.remove('active');
    options.classList.remove('show');
  }

  // Отображение списка шаблонов с кнопками управления
  renderTemplateList() {
    const list = document.getElementById('templateList');
    list.innerHTML = '';

    this.templates.forEach((template, index) => {
      const item = document.createElement('div');
      item.className = 'template-item';
      item.draggable = false;
      item.dataset.index = index;
      item.innerHTML = `
        <span class="drag-handle">☰</span>
        <span class="template-name">${template.name}</span>
        <div class="template-actions">
          <button class="preview-btn" data-index="${index}">👁️</button>
          <button class="edit-btn" data-index="${index}">✏️</button>
          <button class="delete-btn" data-index="${index}">🗑️</button>
        </div>
      `;
      
      // Превью шаблона
      item.querySelector('.preview-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        this.showPreview(template);
      });
      
      // Редактирование шаблона
      item.querySelector('.edit-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        this.openTemplateWindow(template, index);
      });
      
      // Удаление шаблона
      item.querySelector('.delete-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteTemplate(index);
      });
      
      this.addDragListeners(item);
      list.appendChild(item);
    });
  }

  // Добавление нового шаблона
  addTemplate() {
    this.openTemplateWindow();
  }

  // Открытие окна редактора шаблонов
  openTemplateWindow(template = null, index = -1) {
    this.currentEditIndex = index;
    const modal = document.getElementById('templateEditor');
    const nameInput = document.getElementById('templateName');
    const editor = document.getElementById('wysiwygEditor');
    
    // Заполняем поля для редактирования
    if (template) {
      nameInput.value = template.name;
      editor.innerHTML = template.text || '';
    } else {
      nameInput.value = '';
      editor.innerHTML = '';
    }
    
    modal.classList.remove('hidden');
    nameInput.focus();
  }
  
  // Закрытие окна редактора
  closeTemplateEditor() {
    document.getElementById('templateEditor').classList.add('hidden');
    this.currentEditIndex = -1;
  }

  // Сохранение шаблона (нового или отредактированного)
  saveTemplate() {
    const name = document.getElementById('templateName').value.trim();
    const editor = document.getElementById('wysiwygEditor');
    const htmlContent = editor.innerHTML.trim();
    
    // Проверка обязательных полей
    if (!name) {
      this.showEditorNotification(i18n.t('Please enter template name'), 'warning');
      return;
    }
    
    if (!htmlContent) {
      this.showEditorNotification(i18n.t('Please enter template text'), 'warning');
      return;
    }
    
    const template = { name, text: htmlContent, fields: [] };
    
    // Обновляем существующий или добавляем новый
    if (this.currentEditIndex >= 0) {
      this.templates[this.currentEditIndex] = template;
      this.showEditorNotification(i18n.t('Template updated'), 'success');
    } else {
      this.templates.push(template);
      this.showEditorNotification(i18n.t('Template saved'), 'success');
    }
    
    this.saveTemplates();
    this.updateTemplateSelect();
    this.renderTemplateList();
    
    setTimeout(() => {
      this.closeTemplateEditor();
    }, 1000);
  }

  // Показ уведомлений в редакторе шаблонов
  showEditorNotification(message, type) {
    const editor = document.getElementById('templateEditor');
    if (!editor) return;
    
    // Удаляем существующие уведомления
    const existingNotifications = editor.querySelectorAll('.editor-notification');
    existingNotifications.forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `editor-notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: absolute;
      top: 20px;
      right: 20px;
      background: ${type === 'success' ? '#34c759' : type === 'warning' ? '#ff9500' : '#ff3b30'};
      color: white;
      padding: 12px 16px;
      border-radius: 8px;
      font-size: 14px;
      z-index: 10001;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      transform: translateX(100%);
      transition: transform 0.3s ease;
    `;
    
    editor.appendChild(notification);
    
    // Анимация появления
    setTimeout(() => {
      notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Автоудаление
    setTimeout(() => {
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 2500);
  }

  // Форматирование текста в редакторе
  formatText(command, value = null) {
    const editor = document.getElementById('wysiwygEditor');
    if (!editor) return;
    
    if (command === 'clearStyles') {
      this.clearAllStyles();
      return;
    }
    
    const selection = window.getSelection();
    if (selection.rangeCount === 0) {
      this.showEditorNotification(i18n.t('Select text first'), 'warning');
      return;
    }
    
    const range = selection.getRangeAt(0);
    const selectedText = range.toString();
    
    if (!selectedText) {
      this.showEditorNotification(i18n.t('Select text first'), 'warning');
      return;
    }
    
    let newElement;
    
    if (command === 'bold') {
      newElement = document.createElement('strong');
    } else if (command === 'italic') {
      newElement = document.createElement('em');
    } else if (command === 'underline') {
      newElement = document.createElement('u');
    } else if (command === 'alignLeft') {
      document.execCommand('justifyLeft', false, null);
      return;
    } else if (command === 'alignCenter') {
      document.execCommand('justifyCenter', false, null);
      return;
    }
    
    if (newElement) {
      newElement.textContent = selectedText;
      range.deleteContents();
      range.insertNode(newElement);
      
      selection.removeAllRanges();
      const newRange = document.createRange();
      newRange.selectNodeContents(newElement);
      selection.addRange(newRange);
    }
  }

  // Очистка стилей с выделенного текста
  clearAllStyles() {
    const editor = document.getElementById('wysiwygEditor');
    if (!editor) return;
    
    editor.focus();
    
    const selection = window.getSelection();
    if (selection.rangeCount === 0 || selection.toString().trim() === '') {
      this.showEditorNotification('Select text to clear styles', 'warning');
      return;
    }
    
    document.execCommand('removeFormat', false, null);
    this.showEditorNotification('Styles cleared', 'success');
  }
  


  // Удаление шаблона с подтверждением
  deleteTemplate(index) {
    if (confirm(i18n.t('Delete template?'))) {
      this.templates.splice(index, 1);
      this.saveTemplates();
      this.updateTemplateSelect();
      this.renderTemplateList();
      showNotification(i18n.t('Template deleted'), 'success');
    }
  }
  
  // Drag & Drop для изменения порядка
  addDragListeners(item) {
    const dragHandle = item.querySelector('.drag-handle');
    
    dragHandle.addEventListener('mousedown', () => {
      item.draggable = true;
      setTimeout(() => item.draggable = false, 100);
    });
    
    dragHandle.addEventListener('dragstart', (e) => {
      e.stopPropagation();
      item.classList.add('dragging');
      e.dataTransfer.setData('text/plain', item.dataset.index);
    });
    
    item.addEventListener('dragstart', (e) => {
      if (!dragHandle.contains(e.target)) {
        e.preventDefault();
        return false;
      }
    });
    
    item.addEventListener('dragend', () => {
      item.classList.remove('dragging');
      item.draggable = false;
      document.querySelectorAll('.template-item').forEach(el => {
        el.classList.remove('drag-over');
      });
    });
    
    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (!item.classList.contains('dragging')) {
        item.classList.add('drag-over');
      }
    });
    
    item.addEventListener('dragleave', () => {
      item.classList.remove('drag-over');
    });
    
    item.addEventListener('drop', (e) => {
      e.preventDefault();
      const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'));
      const targetIndex = parseInt(item.dataset.index);
      
      if (draggedIndex !== targetIndex) {
        this.reorderTemplates(draggedIndex, targetIndex);
      }
      
      item.classList.remove('drag-over');
    });
  }
  
  // Изменение порядка шаблонов
  reorderTemplates(fromIndex, toIndex) {
    const template = this.templates.splice(fromIndex, 1)[0];
    this.templates.splice(toIndex, 0, template);
    
    this.saveTemplates();
    this.updateTemplateSelect();
    
    setTimeout(() => {
      this.renderTemplateList();
      showNotification(i18n.t('Order changed'), 'success');
    }, 100);
  }
  
  // Конвертация маркдауна в HTML (устаревшая функция, оставлена для совместимости)
  convertMarkdownToHtml(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/_(.*?)_/g, '<u>$1</u>')
      .replace(/\[left\](.*?)\[\/left\]/g, '<div style="text-align: left;">$1</div>')
      .replace(/\[center\](.*?)\[\/center\]/g, '<div style="text-align: center;">$1</div>');
  }

  // Показ превью шаблона
  showPreview(template) {
    const preview = document.getElementById('templatePreview');
    const title = document.getElementById('previewTitle');
    const text = document.getElementById('previewText');
    
    title.textContent = template.name;
    text.innerHTML = template.text;
    
    preview.classList.remove('hidden');
    setTimeout(() => preview.classList.add('show'), 10);
    
    // Обработчик закрытия превью при клике вне окна
    setTimeout(() => {
      const closeHandler = (e) => {
        if (!preview.contains(e.target)) {
          this.hidePreview();
          document.removeEventListener('click', closeHandler);
        }
      };
      document.addEventListener('click', closeHandler);
    }, 100);
  }
  
  // Скрытие превью
  hidePreview() {
    const preview = document.getElementById('templatePreview');
    preview.classList.remove('show');
    setTimeout(() => preview.classList.add('hidden'), 200);
  }





  // Вставка выбранного шаблона в редактор на сайте
  insertSelectedTemplate() {
    const index = this.selectedIndex;
    
    if (index === undefined || index === -1) {
      showNotification(i18n.t('Select template'), 'warning');
      return;
    }

    const template = this.templates[index];
    
    if (!template) {
      showNotification(i18n.t('Template not found'), 'error');
      return;
    }
    
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        args: [template.text],
        func: (templateText) => {
          let htmlText = templateText;
          console.log('Template text:', templateText);
          console.log('HTML text:', htmlText);
          let found = false;
          
          const popupEditor = document.querySelector('.editor-pop-content .ze_area');
          if (popupEditor) {
            const doc = popupEditor.contentDocument || popupEditor.contentWindow.document;
            if (doc && doc.body) {
              console.log('Found popup editor');
              doc.body.innerHTML = htmlText;
              found = true;
            }
          }
          
          if (!found) {
            const iframe = document.querySelector('.ze_area');
            if (iframe) {
              const doc = iframe.contentDocument || iframe.contentWindow.document;
              if (doc && doc.body) {
                console.log('Found iframe editor');
                doc.body.innerHTML = htmlText;
                found = true;
              }
            }
          }
          
          if (!found) {
            const editable = document.querySelector('[contenteditable="true"]');
            if (editable) {
              console.log('Found contenteditable');
              editable.innerHTML = htmlText;
              found = true;
            }
          }
          
          console.log('Insert result:', found);
          return found;
        }
      }).then((results) => {
        console.log('Script results:', results);
        const success = results && results[0] && results[0].result;
        if (success) {
          showNotification(i18n.t('Template inserted'), 'success');
        } else {
          showNotification(i18n.t('Editor not found'), 'error');
        }
      }).catch((error) => {
        console.error('Script error:', error);
        showNotification(i18n.t('Insert error!'), 'error');
      });
    });
  }

  // Инициализация всех обработчиков событий
  initEventListeners() {
    document.addEventListener('DOMContentLoaded', () => {
      // Кнопка добавления нового шаблона
      document.getElementById('addTemplate').addEventListener('click', () => {
        this.addTemplate();
      });

      // Кнопка вставки шаблона
      document.getElementById('fillDefect').addEventListener('click', () => {
        this.insertSelectedTemplate();
      });
      
      // Кнопки форматирования текста
      document.getElementById('boldBtn').addEventListener('click', () => {
        this.formatText('bold');
      });
      document.getElementById('italicBtn').addEventListener('click', () => {
        this.formatText('italic');
      });
      document.getElementById('underlineBtn').addEventListener('click', () => {
        this.formatText('underline');
      });
      document.getElementById('alignLeftBtn').addEventListener('click', () => {
        this.formatText('alignLeft');
      });
      document.getElementById('alignCenterBtn').addEventListener('click', () => {
        this.formatText('alignCenter');
      });
      
      // Кнопка очистки стилей
      document.getElementById('clearStylesBtn').addEventListener('click', () => {
        this.formatText('clearStyles');
      });
      
      // Кнопки редактора шаблонов
      document.getElementById('saveTemplateBtn').addEventListener('click', () => {
        this.saveTemplate();
      });
      
      document.getElementById('cancelTemplateBtn').addEventListener('click', () => {
        this.closeTemplateEditor();
      });
      
      // Закрытие модального окна по клику вне его
      document.getElementById('templateEditor').addEventListener('click', (e) => {
        if (e.target.id === 'templateEditor') {
          this.closeTemplateEditor();
        }
      });
      
      // Обработчик выпадающего списка
      document.querySelector('.select-trigger').addEventListener('click', () => {
        const options = document.getElementById('selectOptions');
        if (options.classList.contains('show')) {
          this.closeDropdown();
        } else {
          this.openDropdown();
        }
      });
      
      // Закрытие списка при клике вне его
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.custom-select')) {
          this.closeDropdown();
        }
      });
    });
    
    // Слушатель сообщений от других частей расширения
    chrome.runtime.onMessage.addListener((message) => {
      if (message.action === 'templatesUpdated') {
        this.loadTemplates();
      } else if (message.action === 'editorClosed') {
        this.openEditorWindows.delete(message.windowKey);
      }
    });
    
    // Обновление при возвращении фокуса на окно
    window.addEventListener('focus', () => {
      this.loadTemplates();
    });
    
    // Принудительное обновление селектора
    setTimeout(() => {
      this.updateTemplateSelect();
    }, 100);
    

  }
}

const templateManager = new TemplateManager();