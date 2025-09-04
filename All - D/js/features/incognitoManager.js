// Управление incognito окнами
class IncognitoManager {
  openStagWindow(email) {
    const stagUrl = settingsManager.getUrl('stagUrl');
    const stagMailhog = settingsManager.getUrl('stagMailhog');
    
    console.log('Opening stag window with:', { stagUrl, stagMailhog });
    
    if (!stagUrl || stagUrl.trim() === '') {
      console.error('Staging URL not configured');
      showNotification('Please configure Staging URL in settings', 'error');
      return;
    }
    
    chrome.windows.create({ 
      url: stagUrl, 
      incognito: true 
    }, (newWindow) => {
      if (chrome.runtime.lastError) {
        console.error('Error creating window:', chrome.runtime.lastError);
        showNotification('Error creating window', 'error');
        return;
      }
      const tabId = newWindow.tabs[0].id;
      
      chrome.tabs.onUpdated.addListener(function listener(updatedTabId, info) {
        if (updatedTabId === tabId && info.status === 'complete') {
          chrome.scripting.executeScript({
            target: { tabId: tabId },
            function: (email) => {
              // Устанавливаем куку для текущего домена
              try {
                document.cookie = "AGE_AGREEMENT_ACCEPTED=true; path=/";
                console.log('Cookie set for current domain');
              } catch (e) {
                console.error('Failed to set cookie:', e);
              }
              
              setTimeout(() => {
                const emailField = document.querySelector('input[name="email"]');
                if (emailField) {
                  emailField.focus();
                  emailField.value = email;
                  emailField.dispatchEvent(new Event("input", { bubbles: true }));
                  emailField.dispatchEvent(new Event("change", { bubbles: true }));
                  emailField.dispatchEvent(new Event("blur", { bubbles: true }));
                }
              }, 1000);
            },
            args: [email]
          });
          
          setTimeout(() => {
            if (stagMailhog && stagMailhog.trim() !== '') {
              chrome.tabs.create({ 
                url: stagMailhog, 
                windowId: newWindow.id 
              }, (tab) => {
                if (chrome.runtime.lastError) {
                  console.error('Error creating MailHog tab:', chrome.runtime.lastError);
                }
              });
            } else {
              console.warn('Staging MailHog URL not configured');
            }
          }, 500);
          
          chrome.tabs.onUpdated.removeListener(listener);
        }
      });
    });
  }

  openProdWindow(email) {
    const prodUrl = settingsManager.getUrl('prodUrl');
    const prodMailhog = settingsManager.getUrl('prodMailhog');
    
    console.log('Opening prod window with:', { prodUrl, prodMailhog });
    
    if (!prodUrl || prodUrl.trim() === '') {
      console.error('Production URL not configured');
      showNotification('Please configure Production URL in settings', 'error');
      return;
    }
    
    chrome.windows.create({ 
      url: prodUrl, 
      incognito: true 
    }, (newWindow) => {
      if (chrome.runtime.lastError) {
        console.error('Error creating window:', chrome.runtime.lastError);
        showNotification('Error creating window', 'error');
        return;
      }
      const tabId = newWindow.tabs[0].id;
      
      chrome.tabs.onUpdated.addListener(function listener(updatedTabId, info) {
        if (updatedTabId === tabId && info.status === 'complete') {
          chrome.scripting.executeScript({
            target: { tabId: tabId },
            function: (email) => {
              // Устанавливаем куку для текущего домена
              try {
                document.cookie = "AGE_AGREEMENT_ACCEPTED=true; path=/";
                console.log('Cookie set for current domain');
              } catch (e) {
                console.error('Failed to set cookie:', e);
              }
              
              setTimeout(() => {
                const emailField = document.querySelector('input[name="email"]') || 
                                 document.querySelector('input[type="email"]') ||
                                 document.querySelector('#email') ||
                                 document.querySelector('.email');
                if (emailField) {
                  emailField.focus();
                  emailField.value = email;
                  emailField.dispatchEvent(new Event("input", { bubbles: true }));
                  emailField.dispatchEvent(new Event("change", { bubbles: true }));
                  emailField.dispatchEvent(new Event("blur", { bubbles: true }));
                }
              }, 2000);
            },
            args: [email]
          });
          
          setTimeout(() => {
            if (prodMailhog && prodMailhog.trim() !== '') {
              chrome.tabs.create({ 
                url: prodMailhog, 
                windowId: newWindow.id 
              }, (tab) => {
                if (chrome.runtime.lastError) {
                  console.error('Error creating MailHog tab:', chrome.runtime.lastError);
                }
              });
            } else {
              console.warn('Production MailHog URL not configured');
            }
          }, 500);
          
          chrome.tabs.onUpdated.removeListener(listener);
        }
      });
    });
  }

  openCleanIncognitoWindow(urls, cookieUrl) {
    chrome.windows.create({ url: urls, incognito: true }, (newWindow) => {
      chrome.cookies.getAll({ url: cookieUrl }, (cookies) => {
        cookies.forEach((cookie) => {
          let url = "https://" + cookie.domain.replace(/^\./, "");
          chrome.cookies.remove({ url: url, name: cookie.name });
        });
      });
      setStatus("statusMessage", "Incognito окно открыто");
    });
  }
}

const incognitoManager = new IncognitoManager();