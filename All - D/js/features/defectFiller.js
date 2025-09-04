// Заполнение дефектов
class DefectFiller {
  constructor() {
    this.loadTemplate();
  }

  loadTemplate() {
    chrome.storage.sync.get('defectTemplate', (data) => {
      this.defectTemplate = data.defectTemplate || `Площадка: 
Ссылка: 
Описание: 

Сейчас: 

Должно быть: `;
    });
  }

  saveTemplate(template) {
    this.defectTemplate = template;
    chrome.storage.sync.set({ defectTemplate: template });
  }

  insertTemplate(template) {
    this.tryInsertTemplate(null, template, (success) => {
      if (success) {
        showNotification(i18n.t('Template inserted'), 'success');
      } else {
        // Search in all tabs
        chrome.tabs.query({}, (allTabs) => {
          let found = false;
          for (const tab of allTabs) {
            if (tab.url && (tab.url.includes('zendesk') || tab.url.includes('ze_body') || tab.title.includes('Editor'))) {
              this.tryInsertTemplate(tab.id, template, (tabSuccess) => {
                if (tabSuccess && !found) {
                  found = true;
                  showNotification(i18n.t('Template inserted'), 'success');
                }
              });
            }
          }
          if (!found) {
            showNotification(i18n.t('Editor not found'), 'error');
          }
        });
      }
    });
  }

  fillDefect() {
    // Сначала пробуем активную вкладку
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      this.tryInsertTemplate(tabs[0].id, this.defectTemplate, (success) => {
        if (!success) {
          // If failed, search in all tabs
          chrome.tabs.query({}, (allTabs) => {
            let found = false;
            for (const tab of allTabs) {
              if (tab.url && (tab.url.includes('zendesk') || tab.url.includes('ze_body') || tab.title.includes('Editor'))) {
                this.tryInsertTemplate(tab.id, this.defectTemplate, (tabSuccess) => {
                  if (tabSuccess) {
                    found = true;
                    showNotification(i18n.t('Template inserted'), "success");
                  }
                });
              }
            }
            if (!found) {
              showNotification(i18n.t('Editor not found'), "error");
            }
          });
        } else {
          showNotification(i18n.t('Template inserted'), "success");
        }
      });
    });
  }

  tryInsertTemplate(tabId, template, callback) {
    // Если tabId не указан, используем активную вкладку
    if (!tabId) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        this.executeInsertScript(tabs[0].id, template, callback);
      });
      return;
    }
    
    this.executeInsertScript(tabId, template, callback);
  }
  
  executeInsertScript(tabId, template, callback) {
    chrome.scripting.executeScript({
      target: { tabId: tabId },
      args: [template],
      func: (template) => {
        let found = false;
        
        // Попытка 1: Полноэкранный редактор в .editor-pop-content
        const popupEditor = document.querySelector('.editor-pop-content .ze_area');
        if (popupEditor) {
          const doc = popupEditor.contentDocument || popupEditor.contentWindow.document;
          if (doc && doc.body) {
            const body = doc.body;
            body.focus();
            body.innerHTML = template.replace(/\n/g, '<br>');
            body.dispatchEvent(new Event('input', { bubbles: true }));
            found = true;
          }
        }
        
        // Попытка 2: Прямой body.ze_body
        if (!found) {
          const directBody = document.querySelector('body.ze_body[contenteditable="true"]');
          if (directBody) {
            directBody.focus();
            directBody.click();
            const selection = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(directBody);
            selection.removeAllRanges();
            selection.addRange(range);
            document.execCommand('delete');
            document.execCommand('insertHTML', false, template.replace(/\n/g, '<br>'));
            found = true;
          }
        }
        
        // Попытка 3: Обычный iframe редактор
        if (!found) {
          const iframe = document.querySelector('.ze_area');
          if (iframe) {
            const doc = iframe.contentDocument || iframe.contentWindow.document;
            if (doc) {
              const body = doc.querySelector('body.ze_body[contenteditable="true"]') || doc.body;
              if (body) {
                body.focus();
                body.innerHTML = template.replace(/\n/g, '<br>');
                body.dispatchEvent(new Event('input', { bubbles: true }));
                found = true;
              }
            }
          }
        }
        
        // Попытка 4: Любой contenteditable
        if (!found) {
          const anyEditable = document.querySelector('[contenteditable="true"]');
          if (anyEditable) {
            anyEditable.focus();
            anyEditable.innerHTML = template.replace(/\n/g, '<br>');
            anyEditable.dispatchEvent(new Event('input', { bubbles: true }));
            found = true;
          }
        }
        
        return found;
      }
    }).then((results) => {
      const success = results && results[0] && results[0].result;
      callback(success);
    }).catch((error) => {
      console.error('Script execution error:', error);
      callback(false);
    });
  }
}

const defectFiller = new DefectFiller();