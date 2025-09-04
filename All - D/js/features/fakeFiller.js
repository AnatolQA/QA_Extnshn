// Инструмент автоматического заполнения форм тестовыми данными
class FakeFiller {
  constructor() {
    this.isActive = false;
  }

  toggle() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      
      if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
        showNotification(i18n.t('Does not work on Chrome pages'), 'error');
        return;
      }
      
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        args: [document.body.classList.contains('dark-theme')],
        func: (isDarkTheme) => {
          // Генераторы тестовых данных для заполнения форм
          const generators = {
            firstName: () => {
              const names = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Jessica', 'William', 'Ashley', 'James', 'Amanda', 'Christopher', 'Stephanie', 'Daniel', 'Melissa'];
              return names[Math.floor(Math.random() * names.length)];
            },
            
            lastName: () => {
              const surnames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas'];
              return surnames[Math.floor(Math.random() * surnames.length)];
            },
            
            fullName: () => {
              return generators.firstName() + ' ' + generators.lastName();
            },
            
            email: () => {
              const prefixes = ['john.doe', 'jane.smith', 'test.user', 'demo.account', 'sample.email', 'user.test', 'example.person'];
              const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'example.com', 'test.com'];
              const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
              const domain = domains[Math.floor(Math.random() * domains.length)];
              const num = Math.floor(Math.random() * 999) + 1;
              return `${prefix}${num}@${domain}`;
            },
            
            phone: () => {
              const formats = [
                () => `+1-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
                () => `(${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
                () => `${Math.floor(Math.random() * 900) + 100}.${Math.floor(Math.random() * 900) + 100}.${Math.floor(Math.random() * 9000) + 1000}`
              ];
              return formats[Math.floor(Math.random() * formats.length)]();
            },
            
            password: () => {
              const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
              let password = '';
              for (let i = 0; i < 12; i++) {
                password += chars.charAt(Math.floor(Math.random() * chars.length));
              }
              return password;
            },
            
            number: () => Math.floor(Math.random() * 1000) + 1,
            
            age: () => Math.floor(Math.random() * 50) + 18,
            
            date: () => {
              const year = Math.floor(Math.random() * 30) + 1990;
              const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
              const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
              return `${year}-${month}-${day}`;
            },
            
            city: () => {
              const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville', 'Fort Worth', 'Columbus', 'Charlotte', 'Seattle'];
              return cities[Math.floor(Math.random() * cities.length)];
            },
            
            state: () => {
              const states = ['CA', 'TX', 'FL', 'NY', 'PA', 'IL', 'OH', 'GA', 'NC', 'MI', 'NJ', 'VA', 'WA', 'AZ', 'MA', 'TN'];
              return states[Math.floor(Math.random() * states.length)];
            },
            
            zipCode: () => {
              return String(Math.floor(Math.random() * 90000) + 10000);
            },
            
            address: () => {
              const streets = ['Main St', 'Oak Ave', 'Park Rd', 'First St', 'Second Ave', 'Elm St', 'Washington St', 'Maple Ave', 'Cedar Ln', 'Pine St', 'Lake Dr', 'Hill Rd'];
              const street = streets[Math.floor(Math.random() * streets.length)];
              const house = Math.floor(Math.random() * 9999) + 1;
              return `${house} ${street}`;
            },
            
            company: () => {
              const companies = ['Acme Corporation', 'Tech Solutions Inc', 'Global Industries LLC', 'Innovation Labs', 'Digital Dynamics', 'Future Systems', 'Alpha Technologies', 'Beta Enterprises', 'Gamma Solutions', 'Delta Corp'];
              return companies[Math.floor(Math.random() * companies.length)];
            },
            
            jobTitle: () => {
              const titles = ['Software Engineer', 'Marketing Manager', 'Sales Representative', 'Project Manager', 'Business Analyst', 'Designer', 'Developer', 'Consultant', 'Specialist', 'Coordinator'];
              return titles[Math.floor(Math.random() * titles.length)];
            },
            
            url: () => {
              const domains = ['example', 'test', 'demo', 'sample', 'mysite', 'website'];
              const tlds = ['com', 'org', 'net', 'io'];
              const domain = domains[Math.floor(Math.random() * domains.length)];
              const tld = tlds[Math.floor(Math.random() * tlds.length)];
              return `https://www.${domain}${Math.floor(Math.random() * 100)}.${tld}`;
            },
            
            username: () => {
              const prefixes = ['user', 'test', 'demo', 'sample', 'account'];
              const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
              const num = Math.floor(Math.random() * 9999) + 1;
              return `${prefix}${num}`;
            },
            
            description: () => {
              const descriptions = [
                'This is a sample description for testing purposes.',
                'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
                'A brief description of the product or service.',
                'High-quality solution for modern businesses.',
                'Innovative approach to solving complex problems.',
                'Professional service with excellent customer support.',
                'Reliable and efficient solution for your needs.',
                'Advanced technology for better performance.'
              ];
              return descriptions[Math.floor(Math.random() * descriptions.length)];
            },
            
            comment: () => {
              const comments = [
                'Great product, highly recommended!',
                'Excellent service and fast delivery.',
                'Very satisfied with the quality.',
                'Good value for money.',
                'Professional and reliable.',
                'Easy to use and well-designed.',
                'Outstanding customer support.',
                'Would definitely use again.'
              ];
              return comments[Math.floor(Math.random() * comments.length)];
            },
            
            message: () => {
              const messages = [
                'Hello, I am interested in your services. Please contact me.',
                'Thank you for your time and consideration.',
                'Looking forward to hearing from you soon.',
                'Please provide more information about this product.',
                'I would like to schedule a meeting to discuss this further.',
                'This looks very promising. Can we set up a call?',
                'I have some questions about the pricing and features.',
                'Please send me additional details when you have a chance.'
              ];
              return messages[Math.floor(Math.random() * messages.length)];
            },
            
            // Генератор по умолчанию для неопределенных типов полей
            generic: () => {
              const genericTexts = [
                'Sample Text',
                'Test Data',
                'Example Input',
                'Demo Content',
                'Placeholder Text',
                'Form Field Data',
                'User Input',
                'Test Information'
              ];
              return genericTexts[Math.floor(Math.random() * genericTexts.length)];
            }
          };

          // Функция для определения типа поля формы
          function detectFieldType(element) {
            const name = (element.name || '').toLowerCase();
            const id = (element.id || '').toLowerCase();
            const placeholder = (element.placeholder || '').toLowerCase();
            const type = (element.type || '').toLowerCase();
            const className = (element.className || '').toLowerCase();
            const label = getFieldLabel(element);
            
            const allText = `${name} ${id} ${placeholder} ${label} ${className}`.toLowerCase();
            
            // Поля электронной почты
            if (type === 'email' || /email|mail/.test(allText)) {
              return 'email';
            }
            
            // Поля пароля
            if (type === 'password' || /password|pass/.test(allText)) {
              return 'password';
            }
            
            // Поля телефона
            if (type === 'tel' || /phone|tel|mobile/.test(allText)) {
              return 'phone';
            }
            
            // Поля даты
            if (type === 'date' || /date|birth|dob/.test(allText)) {
              return 'date';
            }
            
            // Числовые поля и возраст
            if (type === 'number' || /age|year|count|quantity/.test(allText)) {
              return /age/.test(allText) ? 'age' : 'number';
            }
            
            // Поля имени
            if (/first.*name|fname|given.*name/.test(allText)) return 'firstName';
            if (/last.*name|lname|family.*name|surname/.test(allText)) return 'lastName';
            if (/^name$|full.*name|display.*name/.test(allText)) return 'fullName';
            
            // Поля адреса
            if (/address|street/.test(allText)) return 'address';
            if (/city/.test(allText)) return 'city';
            if (/state|province/.test(allText)) return 'state';
            if (/zip|postal/.test(allText)) return 'zipCode';
            
            // Поля компании и работы
            if (/company|organization|employer/.test(allText)) return 'company';
            if (/job|title|position|occupation/.test(allText)) return 'jobTitle';
            
            // Поля URL и веб-сайтов
            if (type === 'url' || /url|website|site|link/.test(allText)) return 'url';
            
            // Поля имени пользователя
            if (/username|login|user/.test(allText)) return 'username';
            
            // Текстовые области и описания
            if (element.tagName === 'TEXTAREA' || /description|about|bio|details/.test(allText)) {
              if (/comment|review|feedback/.test(allText)) return 'comment';
              if (/message|note|text/.test(allText)) return 'message';
              return 'description';
            }
            
            // По умолчанию
            return 'generic';
          }

          function getFieldLabel(element) {
            // Поиск связанного ярлыка (label)
            const labels = document.querySelectorAll('label');
            for (let label of labels) {
              if (label.getAttribute('for') === element.id || label.contains(element)) {
                return label.textContent || '';
              }
            }
            
            // Поиск ближайшего текста в родительском элементе
            const parent = element.parentElement;
            if (parent) {
              const textNodes = [];
              for (let node of parent.childNodes) {
                if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
                  textNodes.push(node.textContent.trim());
                }
              }
              return textNodes.join(' ');
            }
            
            return '';
          }

          function fillField(element, value) {
            // Установка значения в поле формы
            element.value = value;
            
            // Инициируем события для обновления состояния формы
            element.dispatchEvent(new Event('input', { bubbles: true }));
            element.dispatchEvent(new Event('change', { bubbles: true }));
            element.dispatchEvent(new Event('blur', { bubbles: true }));
            
            // Совместимость с React/Vue фреймворками
            try {
              const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
              nativeInputValueSetter.call(element, value);
              element.dispatchEvent(new Event('input', { bubbles: true }));
            } catch (e) {
              // Пропускаем ошибки совместимости
            }
          }

          function fillSelectField(element) {
            const options = element.querySelectorAll('option');
            if (options.length > 1) {
              const randomIndex = Math.floor(Math.random() * (options.length - 1)) + 1;
              element.selectedIndex = randomIndex;
              element.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }

          function fillCheckboxField(element) {
            element.checked = Math.random() > 0.5;
            element.dispatchEvent(new Event('change', { bubbles: true }));
          }

          function fillRadioField(element) {
            const radioGroup = document.querySelectorAll(`input[name="${element.name}"]`);
            if (radioGroup.length > 0) {
              const randomRadio = radioGroup[Math.floor(Math.random() * radioGroup.length)];
              randomRadio.checked = true;
              randomRadio.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }

          // Главная функция для заполнения всех полей на странице
          function fillAllFields() {
            const fields = document.querySelectorAll('input, textarea, select');
            let filledCount = 0;

            fields.forEach(field => {
              if (field.type === 'hidden' || field.disabled || field.readOnly) {
                return;
              }

              try {
                if (field.tagName === 'SELECT') {
                  fillSelectField(field);
                  filledCount++;
                } else if (field.type === 'checkbox') {
                  fillCheckboxField(field);
                  filledCount++;
                } else if (field.type === 'radio') {
                  fillRadioField(field);
                  filledCount++;
                } else if (field.tagName === 'INPUT' || field.tagName === 'TEXTAREA') {
                  const fieldType = detectFieldType(field);
                  const value = generators[fieldType] ? generators[fieldType]() : generators.generic();
                  fillField(field, value);
                  filledCount++;
                }
              } catch (error) {
                console.log('Error filling field:', error);
              }
            });

            // Отображаем результат заполнения
            const notification = document.createElement('div');
            notification.style.cssText = `
              position: fixed;
              top: 20px;
              right: 20px;
              background: #34c759;
              color: white;
              padding: 12px 16px;
              border-radius: 8px;
              font-size: 14px;
              font-weight: 500;
              z-index: 10000;
              box-shadow: 0 4px 12px rgba(0,0,0,${isDarkTheme ? '0.4' : '0.2'});
            `;
            notification.textContent = `${i18n.t('Filled')} ${filledCount} ${i18n.t('fields')}`;
            document.body.appendChild(notification);

            setTimeout(() => {
              if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
              }
            }, 3000);
          }

          // Инициализация процесса заполнения форм
          fillAllFields();
        }
      }).then(() => {
        showNotification(i18n.t('Fake Filler enabled'), 'success');
      }).catch(() => {
        showNotification(i18n.t('Error filling fields'), 'error');
      });
    });
  }
}

const fakeFiller = new FakeFiller();