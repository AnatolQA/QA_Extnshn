// Инструмент Pixel Perfect для сравнения макетов с версткой
class PixelPerfect {
  constructor() {
    this.isActive = false;
    this.imageUrl = null;
  }

  toggle() {
    if (this.isActive) {
      this.disable();
    } else {
      this.enable();
    }
  }

  enable() {
    if (!this.imageUrl) {
      this.selectImage();
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      
      if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
        alert(i18n.t('Does not work on Chrome pages'));
        return;
      }
      
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        args: [this.imageUrl, document.body.classList.contains('dark-theme')],
        func: (imageUrl, isDarkTheme) => {
          if (window.pixelPerfectActive) return;
          window.pixelPerfectActive = true;
          
          // Применяем стили в соответствии с темой расширения

          let settings = {
            opacity: 0.5,
            scale: 1,
            offsetX: 0,
            offsetY: 0,
            locked: false
          };

          // Создаем наложение с изображением макета
          const overlay = document.createElement('div');
          overlay.id = 'pixel-perfect-overlay';
          overlay.style.cssText = `
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            background-image: url(${imageUrl}) !important;
            background-repeat: no-repeat !important;
            background-position: 0px 0px !important;
            background-size: 100% !important;
            opacity: 0.5 !important;
            z-index: 999999 !important;
            pointer-events: none !important;
            cursor: move !important;
          `;
          document.body.appendChild(overlay);

          // Создаем панель управления с настройками
          const controls = document.createElement('div');
          controls.id = 'pixel-perfect-controls';
          controls.style.cssText = `
            position: fixed !important;
            top: 20px !important;
            right: 20px !important;
            background: ${isDarkTheme ? 'rgba(0, 0, 0, 0.95)' : 'rgba(0, 0, 0, 0.9)'} !important;
            color: white !important;
            padding: 20px !important;
            border-radius: 12px !important;
            z-index: 1000000 !important;
            font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;
            font-size: 13px !important;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4) !important;
            min-width: 250px !important;
          `;
          
          controls.innerHTML = `
            <div style="font-size: 16px; font-weight: bold; margin-bottom: 16px; color: #007aff;">🎨 Pixel Perfect</div>
            
            <div style="margin-bottom: 12px;">
              <label style="display: block; margin-bottom: 6px; font-size: 11px; color: #ccc;">OPACITY</label>
              <input type="range" id="opacity-slider" min="0" max="1" step="0.01" value="0.5" style="width: 100%; margin-bottom: 4px;">
              <div style="text-align: center; font-size: 10px; color: #888;" id="opacity-value">50%</div>
            </div>
            
            <div style="margin-bottom: 12px;">
              <label style="display: block; margin-bottom: 6px; font-size: 11px; color: #ccc;">SCALE</label>
              <input type="range" id="scale-slider" min="0.1" max="3" step="0.1" value="1" style="width: 100%; margin-bottom: 4px;">
              <div style="text-align: center; font-size: 10px; color: #888;" id="scale-value">100%</div>
            </div>
            
            <div style="margin-bottom: 12px;">
              <label style="display: block; margin-bottom: 6px; font-size: 11px; color: #ccc;">POSITION</label>
              <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px; margin-bottom: 8px;">
                <div></div>
                <button id="move-up" style="padding: 8px; background: #333; border: none; border-radius: 4px; color: white; cursor: pointer;">↑</button>
                <div></div>
                <button id="move-left" style="padding: 8px; background: #333; border: none; border-radius: 4px; color: white; cursor: pointer;">←</button>
                <button id="reset-pos" style="padding: 8px; background: #333; border: none; border-radius: 4px; color: white; cursor: pointer;">⌂</button>
                <button id="move-right" style="padding: 8px; background: #333; border: none; border-radius: 4px; color: white; cursor: pointer;">→</button>
                <div></div>
                <button id="move-down" style="padding: 8px; background: #333; border: none; border-radius: 4px; color: white; cursor: pointer;">↓</button>
                <div></div>
              </div>
              <div style="display: flex; gap: 8px; align-items: center; font-size: 11px;">
                <span>X:</span>
                <input type="number" id="pos-x" value="0" style="width: 60px; padding: 4px; background: #333; border: 1px solid #555; border-radius: 4px; color: white; text-align: center;">
                <span>Y:</span>
                <input type="number" id="pos-y" value="0" style="width: 60px; padding: 4px; background: #333; border: 1px solid #555; border-radius: 4px; color: white; text-align: center;">
              </div>
            </div>
            
            <div style="display: flex; gap: 8px; margin-bottom: 12px;">
              <button id="lock-toggle" style="flex: 1; padding: 8px; background: #333; border: none; border-radius: 4px; color: white; cursor: pointer; font-size: 11px;">🔓 Unlocked</button>
              <button id="change-image" style="flex: 1; padding: 8px; background: #007aff; border: none; border-radius: 4px; color: white; cursor: pointer; font-size: 11px;">📁 Change</button>
            </div>
            
            <div style="display: flex; gap: 8px;">
              <button id="reset-all" style="flex: 1; padding: 8px; background: #ff9500; border: none; border-radius: 4px; color: white; cursor: pointer; font-size: 11px;">↺ Reset</button>
              <button id="close-pp" style="flex: 1; padding: 8px; background: #ff3b30; border: none; border-radius: 4px; color: white; cursor: pointer; font-size: 11px;">✕ Close</button>
            </div>
          `;
          
          document.body.appendChild(controls);

          function updateOverlay() {
            overlay.style.backgroundPosition = `${settings.offsetX}px ${settings.offsetY}px`;
            overlay.style.backgroundSize = `${settings.scale * 100}%`;
            overlay.style.opacity = settings.opacity;
            overlay.style.pointerEvents = settings.locked ? 'none' : 'auto';
          }

          // Настройка обработчиков событий
          controls.querySelector('#opacity-slider').addEventListener('input', (e) => {
            settings.opacity = parseFloat(e.target.value);
            controls.querySelector('#opacity-value').textContent = Math.round(settings.opacity * 100) + '%';
            updateOverlay();
          });

          controls.querySelector('#scale-slider').addEventListener('input', (e) => {
            settings.scale = parseFloat(e.target.value);
            controls.querySelector('#scale-value').textContent = Math.round(settings.scale * 100) + '%';
            updateOverlay();
          });

          // Обработчики кнопок перемещения макета
          controls.querySelector('#move-up').addEventListener('click', () => {
            settings.offsetY -= 5;
            controls.querySelector('#pos-y').value = settings.offsetY;
            updateOverlay();
          });

          controls.querySelector('#move-down').addEventListener('click', () => {
            settings.offsetY += 5;
            controls.querySelector('#pos-y').value = settings.offsetY;
            updateOverlay();
          });

          controls.querySelector('#move-left').addEventListener('click', () => {
            settings.offsetX -= 5;
            controls.querySelector('#pos-x').value = settings.offsetX;
            updateOverlay();
          });

          controls.querySelector('#move-right').addEventListener('click', () => {
            settings.offsetX += 5;
            controls.querySelector('#pos-x').value = settings.offsetX;
            updateOverlay();
          });

          controls.querySelector('#reset-pos').addEventListener('click', () => {
            settings.offsetX = 0;
            settings.offsetY = 0;
            controls.querySelector('#pos-x').value = 0;
            controls.querySelector('#pos-y').value = 0;
            updateOverlay();
          });

          // Обработчики ручного ввода координат
          controls.querySelector('#pos-x').addEventListener('input', (e) => {
            settings.offsetX = parseInt(e.target.value) || 0;
            updateOverlay();
          });

          controls.querySelector('#pos-y').addEventListener('input', (e) => {
            settings.offsetY = parseInt(e.target.value) || 0;
            updateOverlay();
          });

          // Обработчик блокировки/разблокировки перемещения
          controls.querySelector('#lock-toggle').addEventListener('click', (e) => {
            settings.locked = !settings.locked;
            e.target.textContent = settings.locked ? '🔒 Locked' : '🔓 Unlocked';
            e.target.style.background = settings.locked ? '#007aff' : '#333';
            updateOverlay();
          });

          // Обработчик смены изображения макета
          controls.querySelector('#change-image').addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.onchange = (e) => {
              const file = e.target.files[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                  overlay.style.backgroundImage = `url(${e.target.result})`;
                };
                reader.readAsDataURL(file);
              }
            };
            input.click();
          });

          // Обработчик сброса всех настроек к значениям по умолчанию
          controls.querySelector('#reset-all').addEventListener('click', () => {
            settings = { opacity: 0.5, scale: 1, offsetX: 0, offsetY: 0, locked: false };
            controls.querySelector('#opacity-slider').value = 0.5;
            controls.querySelector('#opacity-value').textContent = '50%';
            controls.querySelector('#scale-slider').value = 1;
            controls.querySelector('#scale-value').textContent = '100%';
            controls.querySelector('#pos-x').value = 0;
            controls.querySelector('#pos-y').value = 0;
            controls.querySelector('#lock-toggle').textContent = '🔓 Unlocked';
            controls.querySelector('#lock-toggle').style.background = '#333';
            updateOverlay();
          });

          // Обработчик закрытия инструмента
          controls.querySelector('#close-pp').addEventListener('click', () => {
            window.pixelPerfectActive = false;
            overlay.remove();
            controls.remove();
          });

          // Обработчики перетаскивания макета мышью
          let isDragging = false;
          let dragStart = { x: 0, y: 0 };

          overlay.addEventListener('mousedown', (e) => {
            if (settings.locked) return;
            isDragging = true;
            dragStart.x = e.clientX - settings.offsetX;
            dragStart.y = e.clientY - settings.offsetY;
            e.preventDefault();
          });

          document.addEventListener('mousemove', (e) => {
            if (!isDragging || settings.locked) return;
            settings.offsetX = e.clientX - dragStart.x;
            settings.offsetY = e.clientY - dragStart.y;
            controls.querySelector('#pos-x').value = settings.offsetX;
            controls.querySelector('#pos-y').value = settings.offsetY;
            updateOverlay();
          });

          document.addEventListener('mouseup', () => {
            isDragging = false;
          });

          // Обработчик горячих клавиш (Escape для закрытия)
          document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
              window.pixelPerfectActive = false;
              overlay.remove();
              controls.remove();
            }
          });
        }
      }).then(() => {
        this.isActive = true;
      });
    });
  }

  disable() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: () => {
          window.pixelPerfectActive = false;
          const overlay = document.getElementById('pixel-perfect-overlay');
          const controls = document.getElementById('pixel-perfect-controls');
          if (overlay) overlay.remove();
          if (controls) controls.remove();
        }
      });
    });
    
    this.isActive = false;
  }

  selectImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          this.imageUrl = e.target.result;
          this.enable();
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  }
}

const pixelPerfect = new PixelPerfect();