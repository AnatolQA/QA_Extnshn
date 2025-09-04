// Заполнение формы оплаты
class PaymentFormFiller {
  constructor() {
    this.paymentData = {
      fullName: "test",
      cardNumber: "4121371122223333",
      cvv2: "412",
      expMonth: "04",
      expYear: "2035",
      zip: "123456"
    };
  }

  fillForm() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length > 0) {
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          function: this.insertPaymentData,
          args: [this.paymentData]
        }).then(() => {
          setStatus("paymentStatusMessage", "Payment data inserted!");
        }).catch(() => {
          setStatus("paymentStatusMessage", "Payment data insert error!");
        });
      } else {
        setStatus("paymentStatusMessage", "Active tab not found!");
      }
    });
  }

  insertPaymentData(paymentData) {
    const fields = [
      { selector: 'input[name="PaymentPanelList:1:PaymentPanel:FullNamePanel:name"]', value: paymentData.fullName },
      { selector: 'input[name="PaymentPanelList:1:PaymentPanel:CreditCardNumberPanel:cardnum"]', value: paymentData.cardNumber },
      { selector: 'input[name="PaymentPanelList:1:PaymentPanel:CVVPanel:cvv2"]', value: paymentData.cvv2 },
      { selector: 'select[name="PaymentPanelList:1:PaymentPanel:ExpirationPanel:expmonth"]', value: paymentData.expMonth },
      { selector: 'select[name="PaymentPanelList:1:PaymentPanel:ExpirationPanel:expyear"]', value: paymentData.expYear },
      { selector: 'input[name="PaymentPanelList:1:PaymentPanel:PostalCodePanel:zip"]', value: paymentData.zip }
    ];

    fields.forEach(field => {
      const element = document.querySelector(field.selector);
      if (element) {
        element.value = field.value;
        element.dispatchEvent(new Event("input", { bubbles: true }));
        element.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }
}

const paymentFormFiller = new PaymentFormFiller();