tabManager.init();

logVersion();
document.addEventListener('DOMContentLoaded', () => {
  const versionElement = document.getElementById('extensionVersion');
  if (versionElement) {
    versionElement.textContent = getVersion();
  }
});
document.getElementById("generateEmail").addEventListener("click", async () => {
  const email = await emailGenerator.generateEmailAsync();

  emailGenerator.copyToClipboard(email).then(() => {
    showNotification(i18n.t("Email copied!"), 'success');
  }).catch(() => {
    showNotification(i18n.t("Copy error!"), 'error');
  });
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs.length > 0) {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        function: (email) => {
          setTimeout(() => {
            const emailField = document.querySelector('input[name="email"]') || 
                             document.querySelector('input[type="email"]') ||
                             document.querySelector('input[data-testid*="email"]') ||
                             document.querySelector('input.q-field__native[name="email"]') ||
                             document.querySelector('#email') ||
                             document.querySelector('.email');
            if (emailField) {
              emailField.focus();
              emailField.value = email;
              emailField.dispatchEvent(new Event("input", { bubbles: true }));
              emailField.dispatchEvent(new Event("change", { bubbles: true }));
              emailField.dispatchEvent(new Event("blur", { bubbles: true }));
            }
          }, 100);
        },
        args: [email]
      }).then(() => {
        showNotification(i18n.t("Email inserted"), 'success');
      }).catch(() => {});
    }
  });

  emailHistoryManager.addEmail(email);
});


document.getElementById("createUserOnStag").addEventListener("click", async () => {
  const email = await emailGenerator.generateEmailAsync();
  
  emailGenerator.copyToClipboard(email).then(() => {
    setStatus("statusMessage", i18n.t("Email copied!"));
  }).catch(() => {
    setStatus("statusMessage", i18n.t("Copy error!"));
  });
  
  incognitoManager.openStagWindow(email);
});


document.getElementById("createUserOnProd").addEventListener("click", async () => {
  const email = await emailGenerator.generateEmailAsync(true);
  
  emailGenerator.copyToClipboard(email).then(() => {
    setStatus("statusMessage", i18n.t("Email copied!"));
  }).catch(() => {
    setStatus("statusMessage", i18n.t("Copy error!"));
  });
  
  incognitoManager.openProdWindow(email);
});


document.getElementById("fillPaymentForm").addEventListener("click", () => {
  paymentFormFiller.fillForm();
});


document.getElementById("pixelPerfectBtn").addEventListener("click", () => {
  console.log('Pixel Perfect button clicked');
  showNotification(i18n.t('Pixel Perfect enabled'), 'success');
  pixelPerfect.toggle();
});


document.getElementById("rulerBtn").addEventListener("click", () => {
  ruler.toggle();
});


document.getElementById("fakeFillerBtn").addEventListener("click", () => {
  fakeFiller.toggle();
});


document.getElementById("colorPickerBtn").addEventListener("click", () => {
  colorPicker.toggle();
});




document.getElementById("settingsBtn").addEventListener("click", () => {
  settingsManager.toggleSettings();
});

