// Инструмент выбора цвета - определение цветов элементов на странице
class ColorPicker {
  constructor() {
    this.isActive = false;
  }

  toggle() {
    if (this.isActive) {
      this.disable();
    } else {
      this.enable();
    }
  }

  enable() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      
      if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
        showNotification(i18n.t('Does not work on Chrome pages'), 'warning');
        return;
      }
      
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        args: [document.body.classList.contains('dark-theme')],
        func: (isDarkTheme) => {
          if (window.colorPickerActive) return;
          window.colorPickerActive = true;

          let hoveredElement = null;
          let colorTooltip = null;
          
          // Применяем стили в соответствии с темой расширения

          const style = document.createElement('style');
          style.id = 'color-picker-styles';
          style.textContent = `
            .color-picker-hover {
              outline: 2px dashed #ff6b35 !important;
              outline-offset: 2px !important;
            }
            .color-tooltip {
              position: absolute !important;
              background: rgba(0, 0, 0, 0.9) !important;
              color: white !important;
              padding: 8px 12px !important;
              border-radius: 6px !important;
              font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;
              font-size: 11px !important;
              z-index: 1000000 !important;
              pointer-events: none !important;
              box-shadow: 0 4px 12px rgba(0,0,0,0.3) !important;
              backdrop-filter: blur(8px) !important;
            }
            .color-modal {
              position: fixed !important;
              top: 50% !important;
              left: 50% !important;
              transform: translate(-50%, -50%) !important;
              background: ${isDarkTheme ? '#2c2c2e' : 'white'} !important;
              color: ${isDarkTheme ? '#ffffff' : '#333'} !important;
              border-radius: 12px !important;
              padding: 20px !important;
              box-shadow: 0 8px 32px rgba(0,0,0,0.3) !important;
              z-index: 1000001 !important;
              font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;
              min-width: 300px !important;
            }
            .color-sample {
              width: 60px !important;
              height: 60px !important;
              border-radius: 8px !important;
              border: 2px solid #e5e5e7 !important;
              margin-bottom: 16px !important;
            }
            .color-info {
              display: grid !important;
              grid-template-columns: 1fr 1fr !important;
              gap: 12px !important;
              margin-bottom: 16px !important;
            }
            .color-value {
              background: ${isDarkTheme ? '#38383a' : '#f6f6f6'} !important;
              color: ${isDarkTheme ? '#ffffff' : '#333'} !important;
              padding: 8px 12px !important;
              border-radius: 6px !important;
              font-family: monospace !important;
              font-size: 12px !important;
              cursor: pointer !important;
              transition: background 0.2s !important;
            }
            .color-value:hover {
              background: ${isDarkTheme ? '#48484a' : '#e8e8ed'} !important;
            }
            .color-value-label {
              font-size: 10px !important;
              color: ${isDarkTheme ? '#8e8e93' : '#666'} !important;
              margin-bottom: 4px !important;
              font-weight: 600 !important;
            }
          `;
          document.head.appendChild(style);

          // Функции для конвертации цветов в разные форматы
          function rgbToHex(r, g, b) {
            return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
          }

          function rgbToHsl(r, g, b) {
            r /= 255;
            g /= 255;
            b /= 255;
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            let h, s, l = (max + min) / 2;

            if (max === min) {
              h = s = 0;
            } else {
              const d = max - min;
              s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
              switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
              }
              h /= 6;
            }

            return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
          }

          function getElementColor(element) {
            const computedStyle = window.getComputedStyle(element);
            const bgColor = computedStyle.backgroundColor;
            const textColor = computedStyle.color;
            const borderColor = computedStyle.borderColor;

            return {
              background: bgColor !== 'rgba(0, 0, 0, 0)' ? bgColor : 'transparent',
              text: textColor,
              border: borderColor !== 'rgba(0, 0, 0, 0)' ? borderColor : 'transparent'
            };
          }

          function parseRgb(rgbString) {
            if (rgbString === 'transparent') return null;
            const match = rgbString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
            if (!match) return null;
            return {
              r: parseInt(match[1]),
              g: parseInt(match[2]),
              b: parseInt(match[3]),
              a: match[4] ? parseFloat(match[4]) : 1
            };
          }

          function formatColorValues(rgbString) {
            const rgb = parseRgb(rgbString);
            if (!rgb) return null;

            const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
            const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
            
            return {
              hex: hex.toUpperCase(),
              rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
              rgba: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${rgb.a})`,
              hsl: `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`,
              hsla: `hsla(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%, ${rgb.a})`
            };
          }

          function showColorTooltip(element, x, y) {
            if (colorTooltip) colorTooltip.remove();

            const colors = getElementColor(element);
            const mainColor = colors.background !== 'transparent' ? colors.background : colors.text;
            const colorValues = formatColorValues(mainColor);

            if (!colorValues) return;

            colorTooltip = document.createElement('div');
            colorTooltip.className = 'color-tooltip';
            colorTooltip.innerHTML = `
              <div style="display: flex; align-items: center; gap: 8px;">
                <div style="width: 16px; height: 16px; background: ${mainColor}; border-radius: 3px; border: 1px solid rgba(255,255,255,0.3);"></div>
                <span>${colorValues.hex}</span>
              </div>
            `;
            
            colorTooltip.style.left = `${x + 10}px`;
            colorTooltip.style.top = `${y - 30}px`;
            
            document.body.appendChild(colorTooltip);
          }

          function showColorModal(element) {
            // Удаляем предыдущие модальные окна перед созданием нового
            document.querySelectorAll('.color-modal').forEach(el => el.remove());
            
            const colors = getElementColor(element);
            
            const modal = document.createElement('div');
            modal.className = 'color-modal';
            
            const bgValues = formatColorValues(colors.background);
            const textValues = formatColorValues(colors.text);
            const borderValues = formatColorValues(colors.border);

            modal.innerHTML = `
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                <h3 style="margin: 0; font-size: 16px; font-weight: 600;">🎨 Element Colors</h3>
                <button id="close-color-modal" style="background: none; border: none; font-size: 18px; cursor: pointer; color: #666;">✕</button>
              </div>

              ${bgValues ? `
                <div style="margin-bottom: 20px;">
                  <div style="font-size: 12px; font-weight: 600; color: #666; margin-bottom: 8px;">BACKGROUND</div>
                  <div class="color-sample" style="background: ${colors.background};"></div>
                  <div class="color-info">
                    <div>
                      <div class="color-value-label">HEX</div>
                      <div class="color-value" data-color="${bgValues.hex}">${bgValues.hex}</div>
                    </div>
                    <div>
                      <div class="color-value-label">RGB</div>
                      <div class="color-value" data-color="${bgValues.rgb}">${bgValues.rgb}</div>
                    </div>
                    <div>
                      <div class="color-value-label">HSL</div>
                      <div class="color-value" data-color="${bgValues.hsl}">${bgValues.hsl}</div>
                    </div>
                    <div>
                      <div class="color-value-label">RGBA</div>
                      <div class="color-value" data-color="${bgValues.rgba}">${bgValues.rgba}</div>
                    </div>
                  </div>
                </div>
              ` : ''}

              ${textValues ? `
                <div style="margin-bottom: 20px;">
                  <div style="font-size: 12px; font-weight: 600; color: #666; margin-bottom: 8px;">TEXT</div>
                  <div class="color-sample" style="background: ${colors.text};"></div>
                  <div class="color-info">
                    <div>
                      <div class="color-value-label">HEX</div>
                      <div class="color-value" data-color="${textValues.hex}">${textValues.hex}</div>
                    </div>
                    <div>
                      <div class="color-value-label">RGB</div>
                      <div class="color-value" data-color="${textValues.rgb}">${textValues.rgb}</div>
                    </div>
                    <div>
                      <div class="color-value-label">HSL</div>
                      <div class="color-value" data-color="${textValues.hsl}">${textValues.hsl}</div>
                    </div>
                    <div>
                      <div class="color-value-label">RGBA</div>
                      <div class="color-value" data-color="${textValues.rgba}">${textValues.rgba}</div>
                    </div>
                  </div>
                </div>
              ` : ''}

              <div style="font-size: 10px; color: #999; text-align: center;">Click value to copy</div>
            `;

            document.body.appendChild(modal);

            // Настраиваем обработчики для копирования цветовых значений
            modal.querySelectorAll('.color-value[data-color]').forEach(element => {
              element.addEventListener('click', function() {
                const colorValue = this.getAttribute('data-color');
                const originalBg = this.style.background;
                const originalText = this.textContent;
                
                navigator.clipboard.writeText(colorValue).then(() => {
                  this.style.background = '#34c759';
                  this.style.color = 'white';
                  this.textContent = '✓ Copied!';
                  
                  setTimeout(() => {
                    this.style.background = originalBg;
                    this.style.color = '';
                    this.textContent = originalText;
                  }, 1000);
                }).catch(() => {
                  this.style.background = '#ff3b30';
                  this.style.color = 'white';
                  this.textContent = '✗ Error';
                  
                  setTimeout(() => {
                    this.style.background = originalBg;
                    this.style.color = '';
                    this.textContent = originalText;
                  }, 1000);
                });
              });
            });

            modal.querySelector('#close-color-modal').addEventListener('click', () => {
              modal.remove();
            });

            // Обработчик закрытия модального окна при клике вне его
            setTimeout(() => {
              document.addEventListener('click', function closeModal(e) {
                if (!modal.contains(e.target)) {
                  modal.remove();
                  document.removeEventListener('click', closeModal);
                }
              });
            }, 100);
          }

          function handleMouseMove(e) {
            if (e.target.closest('.color-modal') || e.target.closest('#color-picker-controls')) return;

            if (hoveredElement && hoveredElement !== e.target) {
              hoveredElement.classList.remove('color-picker-hover');
            }

            hoveredElement = e.target;
            hoveredElement.classList.add('color-picker-hover');

            showColorTooltip(hoveredElement, e.clientX, e.clientY);
          }

          function handleClick(e) {
            if (e.target.closest('.color-modal') || e.target.closest('#color-picker-controls')) return;
            
            e.preventDefault();
            e.stopPropagation();

            showColorModal(e.target);
          }

          function cleanup() {
            window.colorPickerActive = false;
            
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('click', handleClick, true);
            document.removeEventListener('keydown', handleKeyDown);
            
            if (hoveredElement) hoveredElement.classList.remove('color-picker-hover');
            if (colorTooltip) colorTooltip.remove();
            
            document.querySelectorAll('.color-modal').forEach(el => el.remove());
            
            const controls = document.getElementById('color-picker-controls');
            const style = document.getElementById('color-picker-styles');
            if (controls) controls.remove();
            if (style) style.remove();
          }

          function handleKeyDown(e) {
            if (e.key === 'Escape') {
              cleanup();
            }
          }

          document.addEventListener('mousemove', handleMouseMove);
          document.addEventListener('click', handleClick, true);
          document.addEventListener('keydown', handleKeyDown);

          // Создаем панель управления инструментом
          const controls = document.createElement('div');
          controls.id = 'color-picker-controls';
          controls.style.cssText = `
            position: fixed !important;
            top: 16px !important;
            right: 16px !important;
            background: ${isDarkTheme ? 'rgba(28, 28, 30, 0.98)' : 'rgba(255, 255, 255, 0.98)'} !important;
            color: ${isDarkTheme ? '#ffffff' : '#333'} !important;
            padding: 12px 16px !important;
            border-radius: 8px !important;
            z-index: 1000001 !important;
            font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif !important;
            font-size: 12px !important;
            box-shadow: 0 4px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.05) !important;
            backdrop-filter: blur(8px) !important;
          `;
          
          controls.innerHTML = `
            <div style="font-weight: 600; margin-bottom: 6px; color: #ff6b35; display: flex; align-items: center; gap: 6px;">
              🌈 Color Picker
            </div>
            <div style="font-size: 10px; line-height: 1.4; color: #666; margin-bottom: 10px;">
              Hover element - see color<br>
              Click - detailed info
            </div>

            <button id="close-color-picker" style="width: 100%; padding: 6px 12px; background: #ff6b35; border: none; border-radius: 6px; color: white; cursor: pointer; font-size: 11px; font-weight: 500; font-family: inherit;">Close</button>
          `;
          
          document.body.appendChild(controls);
          
          controls.querySelector('#close-color-picker').addEventListener('click', cleanup);
          

        }
      }).then(() => {
        this.isActive = true;
        showNotification(i18n.t('Color Picker enabled'), 'success');
      });
    });
  }

  disable() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: () => {
          if (window.colorPickerActive) {
            window.colorPickerActive = false;
            
            document.querySelectorAll('.color-picker-hover').forEach(el => {
              el.classList.remove('color-picker-hover');
            });
            document.querySelectorAll('.color-tooltip, .color-modal').forEach(el => el.remove());
            
            const style = document.getElementById('color-picker-styles');
            const controls = document.getElementById('color-picker-controls');
            if (style) style.remove();
            if (controls) controls.remove();
          }
        }
      });
    });
    
    this.isActive = false;
    showNotification(i18n.t('Color Picker disabled'), 'success');
  }
}

const colorPicker = new ColorPicker();