id('success').addEventListener("click", async () => { runScript(handleSuccessPayment); } );
id('decline').addEventListener("click", async () => { runScript(handleDeclinePayment); } );



function handleSuccessPayment() {
    const href = window.location.href;
    const paymentSystems = {
        'wnu.com': {
            name: 'Epoch',
            selector: (selName) => document.querySelector(`#${selName}`),
            submitButton: paymentConfig['Epoch'].success.submitButton
        },
        'bill.ccbill.com': {
            name: 'CCbill',
            selector: (selName) => document.querySelector(`input[name=${selName}]`),
            submitButton: paymentConfig['CCbill'].success.submitButton
        },
        'secure2.segpay.com': {
            name: 'Segpay',
            selector: (selName) => document.querySelector(`#${selName}`),
            submitButton: paymentConfig['Segpay'].success.submitButton
        }
    };

    for (const [url, config] of Object.entries(paymentSystems)) {
        if (href.includes(url)) {
            console.log(`Script by VRBTestKit: OK [SuccessPayment]`);

            Object.entries(config).forEach(([key, value]) => {
                if (key === 'selector') {
                    Object.entries(paymentConfig[config.name].success).forEach(([selector, value]) => {
                        try {
                            value = config.selector(selector);
                            if (value) {
                                value.value = paymentConfig[config.name].success[selector];
                            }
                        } catch {
                            console.log('name on card not found');
                        }
                    });
                }
            });

            document.querySelector(config.submitButton).click();
            return;
        }
    }

    alert(`[${config.name}]: -> Перейти к платежным системам`);
}

function handleDeclinePayment() {
    const href = window.location.href;
    const paymentSystems = {
        'wnu.com': {
            name: 'Epoch',
            selector: (selName) => document.querySelector(`#${selName}`),
            submitButton: paymentConfig['Epoch'].decline.submitButton
        },
        'bill.ccbill.com': {
            name: 'CCbill',
            selector: (selName) => document.querySelector(`input[name=${selName}]`),
            submitButton: paymentConfig['CCbill'].decline.submitButton
        },
        'secure2.segpay.com': {
            name: 'Segpay',
            selector: (selName) => document.querySelector(`#${selName}`),
            submitButton: paymentConfig['Segpay'].decline.submitButton
        }
    };

    for (const [url, config] of Object.entries(paymentSystems)) {
        if (href.includes(url)) {
            console.log(`Script by VRP_QA_Kit: OK [SuccessPayment]`);

            Object.entries(config).forEach(([key, value]) => {
                if (key === 'selector') {
                    Object.entries(paymentConfig[config.name].decline).forEach(([selector, value]) => {
                        try {
                            value = config.selector(selector);
                            if (value) {
                                value.value = paymentConfig[config.name].decline[selector];
                            }
                        } catch {
                            console.log('name on card not found');
                        }
                    });
                }
            });

            document.querySelector(config.submitButton).click();
            return;
        }
    }

    alert(`[${config.name}]: -> Перейти к платежным системам`);
}