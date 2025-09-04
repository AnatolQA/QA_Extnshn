id('success').addEventListener("click", async () => { runScript(getSuccessPayment); } );
id('decline').addEventListener("click", async () => { runScript(getDeclinePayment); } );

function getSuccessPayment() {
    if (window.location.href.indexOf('wnu.com') > -1) {
        console.log("Script by VRBTestKit: OK [SuccessPayment]");
        document.querySelector('#name').value = 'Custom_Tester User';
        document.querySelector('#cardnum').value = '4121371122223333';
        document.querySelector('#cvv2').value = '412';
        document.querySelector('#expmonth').value = '05';
        document.querySelector('#expyear').value = '2030';
        document.querySelector('#zip').value = '236001';
        document.querySelector('#SubmitButton').click();
    } else if (window.location.href.indexOf('bill.ccbill.com') > -1) {
        console.log("Script by VRBTestKit: OK [SuccessPayment]");
        document.querySelector('input[name=customer_fname]').value = 'Tester';
        document.querySelector('input[name=customer_lname]').value = 'User';
        document.querySelector('input[name=zipcode]').value = '236001';
        document.querySelector('input[name=credit_card]').value = '4444444444446666';
        document.querySelector('input[name=cvv2]').value = '388';
        document.querySelector('select[name=exp_month]').value = '05';
        document.querySelector('select[name=exp_year]').value = '2030';
        try { 
            document.querySelector('input[name=name_on_card]').value = 'Tester User';
        } catch {
            cobsole.log('name on card not found');
        }
        document.querySelector('input[name=submitComplete]').click();
    } else {
        alert("["+ config.name + "]: -> Go to Payment Systems");
    }
}

function getDeclinePayment() {
    if (window.location.href.indexOf('wnu.com') > -1) {
        console.log("Script by VRBTestKit: OK [DeclinePayment]");
        document.querySelector('#name').value = 'Custom_Tester User';
        document.querySelector('#cardnum').value = '5453010000056663';
        document.querySelector('#cvv2').value = '111';
        document.querySelector('#expmonth').value = '04';
        document.querySelector('#expyear').value = '2024';
        document.querySelector('#zip').value = '236001';
        document.querySelector('#SubmitButton').click();
    } else if (window.location.href.indexOf('bill.ccbill.com') > -1) {
        console.log("Script by VRBTestKit: OK [SuccessPayment]");
        document.querySelector('input[name=customer_fname]').value = 'Tester';
        document.querySelector('input[name=customer_lname]').value = 'User';
        document.querySelector('input[name=zipcode]').value = '236001';
        document.querySelector('input[name=credit_card]').value = '4444444444444455';
        document.querySelector('input[name=cvv2]').value = '222';
        document.querySelector('select[name=exp_month]').value = '05';
        document.querySelector('select[name=exp_year]').value = '2030';
        try { 
            document.querySelector('input[name=name_on_card]').value = 'Tester User';
        } catch {
            console.log('name on card not found');
        }
        document.querySelector('input[name=submitComplete]').click();
    } else {
        alert("["+ config.name + "]: -> Go to Payment Systems");
    }
}