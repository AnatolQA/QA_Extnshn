class EmailGenerator {
  generateEmail(isProd = false) {
    chrome.storage.sync.get(['tabSettings'], (data) => {
      const settings = data.tabSettings || {};
      const suffix = settings.emailSuffix || 'de';
      const domain = isProd ? `${suffix}@auto.nada` : `${suffix}@mailto.plus`;
      const email = formatDate(new Date()) + domain;
      
      this.lastGeneratedEmail = email;
      
      if (this.onEmailGenerated) {
        this.onEmailGenerated(email);
      }
    });
    
    return this.lastGeneratedEmail || formatDate(new Date()) + 'de@mailto.plus';
  }
  
  generateEmailAsync(isProd = false) {
    return new Promise((resolve) => {
      chrome.storage.sync.get(['tabSettings'], (data) => {
        const settings = data.tabSettings || {};
        const suffix = settings.emailSuffix || 'de';
        const domain = isProd ? `${suffix}@auto.nada` : `${suffix}@mailto.plus`;
        const email = formatDate(new Date()) + domain;
        resolve(email);
      });
    });
  }

  copyToClipboard(email) {
    return navigator.clipboard.writeText(email);
  }

  insertIntoActiveTab(email) {
    return new Promise((resolve, reject) => {
      if (!SecurityManager.checkRateLimit('insertEmail', 5, 10000)) {
        reject(new Error('Rate limit exceeded'));
        return;
      }
      
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length > 0 && SecurityManager.isSafeTab(tabs[0])) {
          const safeEmail = SecurityManager.validateInput(email, 100);
          chrome.scripting.executeScript({
            target: { tabId: tabs[0].id },
            function: this.insertEmailIntoNamedInput,
            args: [safeEmail],
          }).then((results) => {
            if (results && results[0] && results[0].result) {
              resolve();
            } else {
              reject(new Error("Email field not found on page"));
            }
          }).catch(reject);
        } else {
          reject(new Error("Unsafe tab or no active tab"));
        }
      });
    });
  }

  insertEmailIntoNamedInput(email) {
    setTimeout(() => {
      const selectors = [
        'input[name="email"]',
        'input[data-testid*="email"]',
        'input.q-field__native[name="email"]',
        'input[type="email"]',
        'input[id*="email"]',
        'input[class*="email"]',
        'input[placeholder*="email"]',
        'input[autocomplete="email"]'
      ];
      
      let emailField = null;
      
      for (let i = 0; i < selectors.length; i++) {
        emailField = document.querySelector(selectors[i]);
        if (emailField && !emailField.disabled && !emailField.readOnly) {
          break;
        }
      }
      
      if (emailField) {
        emailField.focus();
        emailField.value = email;
        emailField.dispatchEvent(new Event('input', { bubbles: true }));
        emailField.dispatchEvent(new Event('change', { bubbles: true }));
        emailField.dispatchEvent(new Event('blur', { bubbles: true }));
      }
    }, 500);
    
    return true;
  }
}

const emailGenerator = new EmailGenerator();