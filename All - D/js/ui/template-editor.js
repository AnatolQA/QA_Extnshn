class TemplateEditor {
  constructor() {
    this.isEdit = false;
    this.editIndex = -1;
    this.params = new URLSearchParams(window.location.search);
    this.init();
  }

  init() {
    const params = this.params;
    const name = params.get('name');
    const text = params.get('text');
    const index = params.get('index');

    if (name && text) {
      this.isEdit = true;
      this.editIndex = parseInt(index);
      document.getElementById('title').textContent = 'Редактировать шаблон';
      document.getElementById('templateName').value = decodeURIComponent(name);
      const editor = document.getElementById('wysiwygEditor');
      editor.innerHTML = decodeURIComponent(text);
    }

    const saveBtn = document.getElementById('saveBtn');
    console.log('Save button found:', saveBtn);
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        console.log('Save button clicked');
        this.saveTemplate();
      });
    } else {
      console.error('Save button not found!');
    }

    document.getElementById('cancelBtn').addEventListener('click', () => {
      const windowKey = this.params.get('windowKey');
      if (windowKey) {
        chrome.runtime.sendMessage({
          action: 'editorClosed',
          windowKey: windowKey
        });
      }
      window.close();
    });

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

    document.getElementById('templateName').focus();
  }

  saveTemplate() {
    console.log('saveTemplate called');
    const name = document.getElementById('templateName').value.trim();
    const editor = document.getElementById('wysiwygEditor');
    const text = editor.innerHTML.trim();

    console.log('Name:', name);
    console.log('Text:', text);

    if (!name) {
      alert('Введите название шаблона');
      return;
    }

    if (!text) {
      alert('Введите текст шаблона');
      return;
    }

    chrome.storage.sync.get('templates', (data) => {
      let templates = data.templates || [];
      const template = { name, text, fields: [] };
      
      console.log('Before save - templates:', templates);
      console.log('Saving template:', template);

      if (this.isEdit) {
        templates[this.editIndex] = template;
        console.log('Editing template at index:', this.editIndex);
      } else {
        templates.push(template);
        console.log('Adding new template');
      }
      
      console.log('After modification - templates:', templates);

      chrome.storage.sync.set({ templates }, () => {
        console.log('Templates saved successfully');
        
        chrome.runtime.sendMessage({
          action: 'templatesUpdated'
        });
        
        const windowKey = this.params.get('windowKey');
        if (windowKey) {
          chrome.runtime.sendMessage({
            action: 'editorClosed',
            windowKey: windowKey
          });
        }
        
        window.close();
      });
    });
  }

  formatText(command, value = null) {
    const editor = document.getElementById('wysiwygEditor');
    editor.focus();
    
    if (command === 'alignLeft') {
      document.execCommand('justifyLeft');
    } else if (command === 'alignCenter') {
      document.execCommand('justifyCenter');
    } else {
      document.execCommand(command, false, value);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, initializing TemplateEditor');
  new TemplateEditor();
});