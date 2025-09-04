// Инструмент измерений для определения размеров и расстояний между элементами
class Ruler {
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
          if (window.rulerActive) return;
          window.rulerActive = true;

          let selectedElement = null;
          let hoveredElement = null;
          
          // Применяем стили в соответствии с темой расширения

          const style = document.createElement('style');
          style.id = 'ruler-styles';
          style.textContent = `
            .ruler-hover {
              outline: 1px solid #18a0fb !important;
              outline-offset: 0px !important;
            }
            .ruler-selected {
              outline: 2px solid #18a0fb !important;
              outline-offset: 0px !important;
              background: rgba(24, 160, 251, 0.1) !important;
            }
            .ruler-line {
              position: absolute !important;
              background: #ff6b35 !important;
              z-index: 999999 !important;
              pointer-events: none !important;
            }
            .ruler-label {
              position: absolute !important;
              background: #ff6b35 !important;
              color: white !important;
              padding: 2px 6px !important;
              font-size: 11px !important;
              font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif !important;
              border-radius: 2px !important;
              z-index: 1000000 !important;
              pointer-events: none !important;
              font-weight: 500 !important;
              line-height: 1 !important;
            }
            .ruler-size {
              position: absolute !important;
              background: #18a0fb !important;
              color: white !important;
              padding: 4px 8px !important;
              font-size: 11px !important;
              font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif !important;
              border-radius: 4px !important;
              z-index: 1000000 !important;
              pointer-events: none !important;
              font-weight: 500 !important;
              line-height: 1 !important;
            }
            .ruler-guide {
              position: absolute !important;
              background: rgba(255, 107, 53, 0.8) !important;
              z-index: 999998 !important;
              pointer-events: none !important;
            }
          `;
          document.head.appendChild(style);

          function clearAll() {
            document.querySelectorAll('.ruler-line, .ruler-label, .ruler-size, .ruler-guide').forEach(el => {
              try {
                el.remove();
              } catch (err) {
                // Элемент уже удален
              }
            });
          }

          // Функция для проверки и восстановления выделения
          function maintainSelection() {
            if (selectedElement) {
              try {
                if (!selectedElement.classList.contains('ruler-selected')) {
                  selectedElement.classList.add('ruler-selected');
                }
              } catch (err) {
                // Элемент мог быть удален из DOM
                selectedElement = null;
                clearAll();
              }
            }
          }

          function showSize(element) {
            const rect = element.getBoundingClientRect();
            const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
            const scrollY = window.pageYOffset || document.documentElement.scrollTop;
            
            // Размеры элемента в центре
            const size = document.createElement('div');
            size.className = 'ruler-size';
            size.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
            size.style.left = `${rect.left + scrollX + rect.width/2 - 25}px !important`;
            size.style.top = `${rect.top + scrollY + rect.height/2 - 8}px !important`;
            document.body.appendChild(size);

            // Размеры по краям элемента
            const widthLabel = document.createElement('div');
            widthLabel.className = 'ruler-label';
            widthLabel.textContent = Math.round(rect.width);
            widthLabel.style.cssText = `
              left: ${rect.left + scrollX + rect.width/2 - 10}px !important;
              top: ${rect.bottom + scrollY + 8}px !important;
            `;
            document.body.appendChild(widthLabel);
            
            const heightLabel = document.createElement('div');
            heightLabel.className = 'ruler-label';
            heightLabel.textContent = Math.round(rect.height);
            heightLabel.style.cssText = `
              left: ${rect.right + scrollX + 8}px !important;
              top: ${rect.top + scrollY + rect.height/2 - 8}px !important;
            `;
            document.body.appendChild(heightLabel);

            // Направляющие линии
            const docHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
            const docWidth = Math.max(document.body.scrollWidth, document.documentElement.scrollWidth);
            
            const guides = [
              { left: `${rect.left + scrollX}px`, top: '0px', width: '1px', height: `${docHeight}px` },
              { left: `${rect.right + scrollX}px`, top: '0px', width: '1px', height: `${docHeight}px` },
              { left: '0px', top: `${rect.top + scrollY}px`, width: `${docWidth}px`, height: '1px' },
              { left: '0px', top: `${rect.bottom + scrollY}px`, width: `${docWidth}px`, height: '1px' }
            ];

            guides.forEach(guide => {
              const line = document.createElement('div');
              line.className = 'ruler-guide';
              line.style.cssText = `
                left: ${guide.left} !important;
                top: ${guide.top} !important;
                width: ${guide.width} !important;
                height: ${guide.height} !important;
              `;
              document.body.appendChild(line);
            });
          }

          function showMeasurements(elem1, elem2) {
            const rect1 = elem1.getBoundingClientRect();
            const rect2 = elem2.getBoundingClientRect();

            // Проверяем, находится ли второй элемент внутри первого
            const isInside = rect2.left >= rect1.left && rect2.right <= rect1.right && 
                           rect2.top >= rect1.top && rect2.bottom <= rect1.bottom;

            if (isInside) {
              // Показываем внутренние отступы
              
              // Отступ слева
              const leftPadding = rect2.left - rect1.left;
              if (leftPadding > 2) {
                const y = rect2.top + rect2.height/2;
                
                const line = document.createElement('div');
                line.className = 'ruler-line';
                const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
                const scrollY = window.pageYOffset || document.documentElement.scrollTop;
                
                line.style.cssText = `
                  left: ${rect1.left + scrollX}px !important;
                  top: ${y + scrollY}px !important;
                  width: ${leftPadding}px !important;
                  height: 1px !important;
                `;
                document.body.appendChild(line);
                
                [rect1.left, rect2.left].forEach(x => {
                  const tick = document.createElement('div');
                  tick.className = 'ruler-line';
                  tick.style.cssText = `
                    left: ${x + scrollX}px !important;
                    top: ${y + scrollY - 4}px !important;
                    width: 1px !important;
                    height: 9px !important;
                  `;
                  document.body.appendChild(tick);
                });
                
                const label = document.createElement('div');
                label.className = 'ruler-label';
                label.textContent = Math.round(leftPadding);
                label.style.cssText = `
                  left: ${rect1.left + scrollX + leftPadding/2 - 10}px !important;
                  top: ${y + scrollY - 18}px !important;
                `;
                document.body.appendChild(label);
              }
              
              // Отступ справа
              const rightPadding = rect1.right - rect2.right;
              if (rightPadding > 2) {
                const y = rect2.top + rect2.height/2;
                
                const line = document.createElement('div');
                line.className = 'ruler-line';
                line.style.cssText = `
                  left: ${rect2.right}px !important;
                  top: ${y}px !important;
                  width: ${rightPadding}px !important;
                  height: 1px !important;
                `;
                document.body.appendChild(line);
                
                [rect2.right, rect1.right].forEach(x => {
                  const tick = document.createElement('div');
                  tick.className = 'ruler-line';
                  tick.style.cssText = `
                    left: ${x}px !important;
                    top: ${y - 4}px !important;
                    width: 1px !important;
                    height: 9px !important;
                  `;
                  document.body.appendChild(tick);
                });
                
                const label = document.createElement('div');
                label.className = 'ruler-label';
                label.textContent = Math.round(rightPadding);
                label.style.cssText = `
                  left: ${rect2.right + rightPadding/2 - 10}px !important;
                  top: ${y - 18}px !important;
                `;
                document.body.appendChild(label);
              }
              
              // Отступ сверху
              const topPadding = rect2.top - rect1.top;
              if (topPadding > 2) {
                const x = rect2.left + rect2.width/2;
                
                const line = document.createElement('div');
                line.className = 'ruler-line';
                line.style.cssText = `
                  left: ${x}px !important;
                  top: ${rect1.top}px !important;
                  width: 1px !important;
                  height: ${topPadding}px !important;
                `;
                document.body.appendChild(line);
                
                [rect1.top, rect2.top].forEach(y => {
                  const tick = document.createElement('div');
                  tick.className = 'ruler-line';
                  tick.style.cssText = `
                    left: ${x - 4}px !important;
                    top: ${y}px !important;
                    width: 9px !important;
                    height: 1px !important;
                  `;
                  document.body.appendChild(tick);
                });
                
                const label = document.createElement('div');
                label.className = 'ruler-label';
                label.textContent = Math.round(topPadding);
                label.style.cssText = `
                  left: ${x + 8}px !important;
                  top: ${rect1.top + topPadding/2 - 8}px !important;
                `;
                document.body.appendChild(label);
              }
              
              // Отступ снизу
              const bottomPadding = rect1.bottom - rect2.bottom;
              if (bottomPadding > 2) {
                const x = rect2.left + rect2.width/2;
                
                const line = document.createElement('div');
                line.className = 'ruler-line';
                line.style.cssText = `
                  left: ${x}px !important;
                  top: ${rect2.bottom}px !important;
                  width: 1px !important;
                  height: ${bottomPadding}px !important;
                `;
                document.body.appendChild(line);
                
                [rect2.bottom, rect1.bottom].forEach(y => {
                  const tick = document.createElement('div');
                  tick.className = 'ruler-line';
                  tick.style.cssText = `
                    left: ${x - 4}px !important;
                    top: ${y}px !important;
                    width: 9px !important;
                    height: 1px !important;
                  `;
                  document.body.appendChild(tick);
                });
                
                const label = document.createElement('div');
                label.className = 'ruler-label';
                label.textContent = Math.round(bottomPadding);
                label.style.cssText = `
                  left: ${x + 8}px !important;
                  top: ${rect2.bottom + bottomPadding/2 - 8}px !important;
                `;
                document.body.appendChild(label);
              }
              
              return; // Выходим, не показываем внешние расстояния
            }

            // Горизонтальные расстояния (для элементов не внутри друг друга)
            if (rect1.right <= rect2.left) {
              // Зазор слева направо
              const distance = rect2.left - rect1.right;
              const y = Math.max(rect1.top, rect2.top) + Math.min(rect1.height, rect2.height) / 2;
              
              // Основная линия
              const line = document.createElement('div');
              line.className = 'ruler-line';
              line.style.cssText = `
                left: ${rect1.right}px !important;
                top: ${y}px !important;
                width: ${distance}px !important;
                height: 1px !important;
              `;
              document.body.appendChild(line);
              
              // Засечки
              [rect1.right, rect2.left].forEach(x => {
                const tick = document.createElement('div');
                tick.className = 'ruler-line';
                tick.style.cssText = `
                  left: ${x}px !important;
                  top: ${y - 4}px !important;
                  width: 1px !important;
                  height: 9px !important;
                `;
                document.body.appendChild(tick);
              });
              
              // Метка
              const label = document.createElement('div');
              label.className = 'ruler-label';
              label.textContent = Math.round(distance);
              label.style.cssText = `
                left: ${rect1.right + distance/2 - 10}px !important;
                top: ${y - 18}px !important;
              `;
              document.body.appendChild(label);
              
            } else if (rect2.right <= rect1.left) {
              // Зазор справа налево
              const distance = rect1.left - rect2.right;
              const y = Math.max(rect1.top, rect2.top) + Math.min(rect1.height, rect2.height) / 2;
              
              const line = document.createElement('div');
              line.className = 'ruler-line';
              line.style.cssText = `
                left: ${rect2.right}px !important;
                top: ${y}px !important;
                width: ${distance}px !important;
                height: 1px !important;
              `;
              document.body.appendChild(line);
              
              [rect2.right, rect1.left].forEach(x => {
                const tick = document.createElement('div');
                tick.className = 'ruler-line';
                tick.style.cssText = `
                  left: ${x}px !important;
                  top: ${y - 4}px !important;
                  width: 1px !important;
                  height: 9px !important;
                `;
                document.body.appendChild(tick);
              });
              
              const label = document.createElement('div');
              label.className = 'ruler-label';
              label.textContent = Math.round(distance);
              label.style.cssText = `
                left: ${rect2.right + distance/2 - 10}px !important;
                top: ${y - 18}px !important;
              `;
              document.body.appendChild(label);
            }

            // Вертикальные расстояния
            if (rect1.bottom <= rect2.top) {
              // Зазор сверху вниз
              const distance = rect2.top - rect1.bottom;
              const x = Math.max(rect1.left, rect2.left) + Math.min(rect1.width, rect2.width) / 2;
              
              const line = document.createElement('div');
              line.className = 'ruler-line';
              line.style.cssText = `
                left: ${x}px !important;
                top: ${rect1.bottom}px !important;
                width: 1px !important;
                height: ${distance}px !important;
              `;
              document.body.appendChild(line);
              
              [rect1.bottom, rect2.top].forEach(y => {
                const tick = document.createElement('div');
                tick.className = 'ruler-line';
                tick.style.cssText = `
                  left: ${x - 4}px !important;
                  top: ${y}px !important;
                  width: 9px !important;
                  height: 1px !important;
                `;
                document.body.appendChild(tick);
              });
              
              const label = document.createElement('div');
              label.className = 'ruler-label';
              label.textContent = Math.round(distance);
              label.style.cssText = `
                left: ${x + 8}px !important;
                top: ${rect1.bottom + distance/2 - 8}px !important;
              `;
              document.body.appendChild(label);
              
            } else if (rect2.bottom <= rect1.top) {
              // Зазор снизу вверх
              const distance = rect1.top - rect2.bottom;
              const x = Math.max(rect1.left, rect2.left) + Math.min(rect1.width, rect2.width) / 2;
              
              const line = document.createElement('div');
              line.className = 'ruler-line';
              line.style.cssText = `
                left: ${x}px !important;
                top: ${rect2.bottom}px !important;
                width: 1px !important;
                height: ${distance}px !important;
              `;
              document.body.appendChild(line);
              
              [rect2.bottom, rect1.top].forEach(y => {
                const tick = document.createElement('div');
                tick.className = 'ruler-line';
                tick.style.cssText = `
                  left: ${x - 4}px !important;
                  top: ${y}px !important;
                  width: 9px !important;
                  height: 1px !important;
                `;
                document.body.appendChild(tick);
              });
              
              const label = document.createElement('div');
              label.className = 'ruler-label';
              label.textContent = Math.round(distance);
              label.style.cssText = `
                left: ${x + 8}px !important;
                top: ${rect2.bottom + distance/2 - 8}px !important;
              `;
              document.body.appendChild(label);
            }

            // Если элементы перекрываются - показываем расстояние между центрами
            const center1 = { x: rect1.left + rect1.width/2, y: rect1.top + rect1.height/2 };
            const center2 = { x: rect2.left + rect2.width/2, y: rect2.top + rect2.height/2 };
            
            const hasHorizontalGap = (rect1.right <= rect2.left) || (rect2.right <= rect1.left);
            const hasVerticalGap = (rect1.bottom <= rect2.top) || (rect2.bottom <= rect1.top);
            
            if (!hasHorizontalGap && !hasVerticalGap) {
              // Элементы перекрываются - показываем расстояние между центрами
              const distance = Math.sqrt(Math.pow(center2.x - center1.x, 2) + Math.pow(center2.y - center1.y, 2));
              
              const label = document.createElement('div');
              label.className = 'ruler-label';
              label.textContent = Math.round(distance);
              label.style.cssText = `
                left: ${(center1.x + center2.x)/2 - 10}px !important;
                top: ${(center1.y + center2.y)/2 - 20}px !important;
                background: #9747ff !important;
              `;
              document.body.appendChild(label);
            }
          }

          function handleMouseMove(e) {
            if (e.target.closest('#ruler-controls')) return;
            
            // Получаем реальный элемент под курсором
            const realElement = document.elementFromPoint(e.clientX, e.clientY);
            
            if (hoveredElement && hoveredElement !== realElement && hoveredElement !== selectedElement) {
              try {
                hoveredElement.classList.remove('ruler-hover');
              } catch (err) {
                // Элемент мог быть удален из DOM
              }
            }
            
            if (realElement && !realElement.closest('#ruler-controls') && 
                !realElement.classList.contains('ruler-line') && 
                !realElement.classList.contains('ruler-label') && 
                !realElement.classList.contains('ruler-size') &&
                !realElement.classList.contains('ruler-guide')) {
              hoveredElement = realElement;
              if (hoveredElement !== selectedElement) {
                hoveredElement.classList.add('ruler-hover');
              }
            }
          }

          function handleClick(e) {
            // Получаем реальный элемент под курсором
            const clickedElement = document.elementFromPoint(e.clientX, e.clientY);
            
            // Проверяем клик по панели управления
            if (!clickedElement || clickedElement.closest('#ruler-controls')) {
              return; // Не обрабатываем клики по панели
            }
            
            // Предотвращаем переход по ссылкам
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            
            // Проверяем, является ли элемент ссылкой или находится внутри ссылки
            const linkElement = clickedElement.closest('a[href]');
            if (linkElement) {
              // Отменяем переход по ссылке
              linkElement.addEventListener('click', function preventLink(event) {
                event.preventDefault();
                event.stopPropagation();
                event.stopImmediatePropagation();
                linkElement.removeEventListener('click', preventLink);
              }, { once: true, capture: true });
            }

            if (!selectedElement) {
              // Первый клик - выделяем элемент
              selectedElement = clickedElement;
              selectedElement.classList.remove('ruler-hover');
              selectedElement.classList.add('ruler-selected');
              clearAll();
              showSize(selectedElement);
            } else if (selectedElement === clickedElement) {
              // Клик по выделенному элементу - снимаем выделение
              selectedElement.classList.remove('ruler-selected');
              selectedElement = null;
              clearAll();
            } else {
              // Клик по другому элементу - показываем расстояния, затем делаем второй первым
              clearAll();
              showMeasurements(selectedElement, clickedElement);
              
              // Переключаем: второй элемент становится первым
              selectedElement.classList.remove('ruler-selected');
              selectedElement = clickedElement;
              selectedElement.classList.remove('ruler-hover');
              selectedElement.classList.add('ruler-selected');
            }
          }

          function cleanup() {
            window.rulerActive = false;
            
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('click', handleClick, true);
            document.removeEventListener('keydown', handleKeyDown);
            
            // Очищаем интервал проверки
            if (window.rulerMaintainInterval) {
              clearInterval(window.rulerMaintainInterval);
              window.rulerMaintainInterval = null;
            }
            
            try {
              if (selectedElement) selectedElement.classList.remove('ruler-selected');
              if (hoveredElement) hoveredElement.classList.remove('ruler-hover');
            } catch (err) {
              // Элементы могли быть удалены
            }
            
            clearAll();
            
            const controls = document.getElementById('ruler-controls');
            const style = document.getElementById('ruler-styles');
            if (controls) controls.remove();
            if (style) style.remove();
          }

          function handleKeyDown(e) {
            if (e.key === 'Escape') {
              cleanup();
            } else if (e.key === 'c' || e.key === 'C') {
              if (selectedElement) {
                selectedElement.classList.remove('ruler-selected');
                selectedElement = null;
              }
              clearAll();
            }
          }

          document.addEventListener('mousemove', handleMouseMove);
          document.addEventListener('click', handleClick, true); // Используем capture для перехвата ссылок
          document.addEventListener('keydown', handleKeyDown);
          
          // Периодически проверяем и восстанавливаем выделение
          window.rulerMaintainInterval = setInterval(maintainSelection, 500);

          const controls = document.createElement('div');
          controls.id = 'ruler-controls';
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
            <div style="font-weight: 600; margin-bottom: 6px; color: #18a0fb; display: flex; align-items: center; gap: 6px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 17h18v2H3v-2zM3 5v2h18V5H3zm0 6h18v2H3v-2z"/>
              </svg>
              Measurements
            </div>
            <div style="font-size: 10px; line-height: 1.4; color: #666; margin-bottom: 8px;">
              Click - select and show sizes<br>
              Click another - distances<br>
              Click selected - deselect
            </div>
            <div style="font-size: 9px; color: #ff9500; margin-bottom: 10px; padding: 4px 6px; background: rgba(255, 149, 0, 0.1); border-radius: 4px; text-align: center;">
              🚧 New feature in development
            </div>
            <div style="display: flex; gap: 6px; margin-bottom: 8px;">
              <button id="toggle-js" style="flex: 1; padding: 6px 8px; background: #ff9500; border: none; border-radius: 4px; color: white; cursor: pointer; font-size: 10px; font-weight: 500; font-family: inherit;">JS: ON</button>
              <button id="freeze-page" style="flex: 1; padding: 6px 8px; background: #34c759; border: none; border-radius: 4px; color: white; cursor: pointer; font-size: 10px; font-weight: 500; font-family: inherit;">Freeze</button>
            </div>
            <button id="close-ruler" style="width: 100%; padding: 6px 12px; background: #18a0fb; border: none; border-radius: 6px; color: white; cursor: pointer; font-size: 11px; font-weight: 500; font-family: inherit;">Close</button>
          `;
          
          document.body.appendChild(controls);
          
          // Отключение/включение JavaScript
          let jsDisabled = false;
          const toggleJsBtn = controls.querySelector('#toggle-js');
          
          function toggleJavaScript() {
            if (!jsDisabled) {
              // Отключаем JS
              const scripts = document.querySelectorAll('script');
              scripts.forEach(script => {
                if (!script.src.includes('chrome-extension://')) {
                  script.setAttribute('data-ruler-disabled', 'true');
                  script.type = 'text/disabled';
                }
              });
              
              // Отключаем обработчики событий
              const allElements = document.querySelectorAll('*');
              allElements.forEach(el => {
                const events = ['click', 'mousedown', 'mouseup', 'mouseover', 'mouseout', 'focus', 'blur'];
                events.forEach(eventType => {
                  el.addEventListener(eventType, function(e) {
                    if (!e.target.closest('#ruler-controls')) {
                      e.stopImmediatePropagation();
                      e.preventDefault();
                    }
                  }, true);
                });
              });
              
              jsDisabled = true;
              toggleJsBtn.textContent = 'JS: OFF';
              toggleJsBtn.style.background = '#ff3b30';
            } else {
              // Включаем JS обратно
              const disabledScripts = document.querySelectorAll('script[data-ruler-disabled]');
              disabledScripts.forEach(script => {
                script.removeAttribute('data-ruler-disabled');
                script.type = 'text/javascript';
              });
              
              jsDisabled = false;
              toggleJsBtn.textContent = 'JS: ON';
              toggleJsBtn.style.background = '#ff9500';
              
              // Перезагружаем страницу для полного восстановления
              if (confirm(i18n.t('Reload page to restore JS?'))) {
                location.reload();
              }
            }
          }
          
          toggleJsBtn.addEventListener('click', toggleJavaScript);
          
          // Заморозка страницы
          let pageFrozen = false;
          const freezeBtn = controls.querySelector('#freeze-page');
          
          function freezePage() {
            if (!pageFrozen) {
              // Замораживаем все анимации и переходы
              const freezeStyle = document.createElement('style');
              freezeStyle.id = 'ruler-freeze-style';
              freezeStyle.textContent = `
                *, *::before, *::after {
                  animation-duration: 0s !important;
                  animation-delay: 0s !important;
                  transition-duration: 0s !important;
                  transition-delay: 0s !important;
                }
              `;
              document.head.appendChild(freezeStyle);
              
              // Останавливаем все таймеры
              const highestTimeoutId = setTimeout(';');
              for (let i = 0; i < highestTimeoutId; i++) {
                clearTimeout(i);
              }
              
              const highestIntervalId = setInterval(';');
              for (let i = 0; i < highestIntervalId; i++) {
                clearInterval(i);
              }
              
              pageFrozen = true;
              freezeBtn.textContent = 'Unfreeze';
              freezeBtn.style.background = '#ff3b30';
            } else {
              // Размораживаем
              const freezeStyle = document.getElementById('ruler-freeze-style');
              if (freezeStyle) freezeStyle.remove();
              
              pageFrozen = false;
              freezeBtn.textContent = 'Freeze';
              freezeBtn.style.background = '#34c759';
            }
          }
          
          freezeBtn.addEventListener('click', freezePage);
          
          controls.querySelector('#close-ruler').addEventListener('click', cleanup);
        }
      }).then(() => {
        this.isActive = true;
        showNotification(i18n.t('Measurements enabled'), 'success');
      });
    });
  }

  disable() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: () => {
          if (window.rulerActive) {
            window.rulerActive = false;
            
            document.querySelectorAll('.ruler-hover, .ruler-selected').forEach(el => {
              el.classList.remove('ruler-hover', 'ruler-selected');
            });
            document.querySelectorAll('.ruler-line, .ruler-label, .ruler-size, .ruler-guide').forEach(el => el.remove());
            
            const controls = document.getElementById('ruler-controls');
            const style = document.getElementById('ruler-styles');
            if (controls) controls.remove();
            if (style) style.remove();
          }
        }
      });
    });
    
    this.isActive = false;
    showNotification(i18n.t('Measurements disabled'), 'success');
  }
}

const ruler = new Ruler();