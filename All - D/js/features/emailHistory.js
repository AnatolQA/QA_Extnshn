// Управление историей email
class EmailHistory {
  constructor() {
    this.emailHistory = [];
    this.loadHistory();
  }

  loadHistory() {
    chrome.storage.sync.get("emailHistory", (data) => {
      this.emailHistory = data.emailHistory || [];
      this.updateUI();
    });
  }

  addEmail(email) {
    this.emailHistory.push(email);
    if (this.emailHistory.length > 10) {
      this.emailHistory.shift();
    }
    this.saveHistory();
    this.updateUI();
  }

  saveHistory() {
    chrome.storage.sync.set({ emailHistory: this.emailHistory });
  }

  updateUI() {
    const historyContainer = document.getElementById("emailHistoryList");
    if (!historyContainer) return;
    
    historyContainer.innerHTML = "";

    if (this.emailHistory.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.textContent = 'History is empty';
      emptyMsg.style.textAlign = 'center';
      emptyMsg.style.color = '#86868b';
      emptyMsg.style.padding = '20px';
      historyContainer.appendChild(emptyMsg);
      return;
    }

    for (let i = this.emailHistory.length - 1; i >= 0; i--) {
      const btn = document.createElement("button");
      btn.textContent = this.emailHistory[i];
      
      if (i === this.emailHistory.length - 1) {
        btn.classList.add('latest-email');
      }

      btn.addEventListener("click", () => {
        navigator.clipboard.writeText(this.emailHistory[i]).then(() => {
          showNotification(i18n.t('Email copied!'), 'success');
        }).catch(() => {
          showNotification(i18n.t('Copy error!'), 'error');
        });
      });
      historyContainer.appendChild(btn);
    }
  }
}

const emailHistoryManager = new EmailHistory();