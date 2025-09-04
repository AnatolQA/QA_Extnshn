const config = {};
const api = {};
const mail = {};
config.mail = {};
api.vrb = {};
api.dez = {};
api.vrp = {};
api.vrs = {};

config.mail.prefix = 'ni';
config.mail.domain = '@mailto.plus';

config.name = 'VRP_QA_Kit'; m 
config.vrbsite = [
    'vrbangers.com',
    'vrbtrans.com',
    'vrbgay.com',
    'vrconk.com',
    'blowvr.com',
    'stag.vrbangers.com',
    'test.vrbangers.com',
    'testgt.vrbangers.com',
    'stag1.vrbangers.com',
    'stag2.vrbangers.com',
    'stag.blowvr.com',
    'test.blowvr.com',
    'stag.vrconk.com',
    'test.vrconk.com'
];
config.vrbsite2 = [
    '*://vrbangers.com/*',
    '*://vrbtrans.com/*',
    '*://vrbgay.com/*',
    '*://vrconk.com/*',
    '*://stag.vrbangers.com/*',
    '*://test.vrbangers.com/*',
    '*://testgt.vrbangers.com/*',
    '*://stag1.vrbangers.com/*',
    '*://stag2.vrbangers.com/*',
    '*://*.blowvr.com/*',
    '*://blowvr.com/*',
    '*://test.vrconk.com/*',
    '*://stag.vrconk.com/*'
];
config.dezsite = [
    'dezyred.com',
    'stag.dezyred.com',
    'test.dezyred.com'
];
config.dezsite2 = [
    '*://dezyred.com/*',
    '*://stag.dezyred.com/*',
    '*://test.dezyred.com/*'
];


api.vrb.authMember = '/api/wp/auth/login';
api.vrb.dashboardInfo = '/api/wp/user/dashboardInfo';
api.vrb.transaction = '/api/payment/sync-handler/epoch';
api.vrb.removeUser = '/api/wp/auth/initAccountRemoval';

api.dez.regMember = 'auth/registry';
api.dez.authMember = '/api/vrb/auth/login';
api.dez.userInfo = '/api/playa/v1/account/user-summary';
api.dez.removeUser = '/api/vrb/auth/init-account-removal';

api.getAllUser = "/api/users";
api.user = "/api/user";
api.updateUser = "/api/user/";

const paymentConfig = {
    'Epoch': {
        success: {
            name: 'QA User',
            cardnum: '4121371122223333',
            cvv2: '412',
            expmonth: '05',
            expyear: '2030',
            zip: '236019',
            submitButton: '#SubmitButton'
        },
        decline: {
            name: 'QA User',
            cardnum: '5453010000056663',
            cvv2: '111',
            expmonth: '04',
            expyear: '2026',
            zip: '236042',
            submitButton: '#SubmitButton'
        }
    },
    'CCbill': {
        success: {
            customer_fname: 'QA',
            customer_lname: 'User',
            zipcode: '236019',
            credit_card: '4444444444446666',
            cvv2: '388',
            exp_month: '05',
            exp_year: '2030',
            name_on_card: 'QA User',
            submitComplete: 'input[name=submitComplete]'
        },
        decline: {
            customer_fname: 'QA',
            customer_lname: 'User',
            zipcode: '236001',
            credit_card: '4444444444444455',
            cvv2: '222',
            exp_month: '05',
            exp_year: '2030',
            name_on_card: 'QA User',
            submitComplete: 'input[name=submitComplete]'
        }
    },
    'Segpay': {
        success: {
            FirstNameInput: 'QA',
            LastNameInput: 'User',
            CreditCardInputNumeric: '4444333322221111',
            CVVInputNumeric: '412',
            CCExpMonthDDL: '05',
            CCExpYearDDL: '2030',
            EMailInput: 'tester@blondmail.com',
            ZipInput: '236001',
            submitButton: '#SecurePurchaseButton'
        },
        decline: {
            FirstNameInput: 'QA',
            LastNameInput: 'User',
            CreditCardInputNumeric: '4444444444444455',
            CVVInputNumeric: '666',
            CCExpMonthDDL: '06',
            CCExpYearDDL: '2026',
            EMailInput: 'tester@blondmail.com',
            ZipInput: '236001',
            submitButton: '#SecurePurchaseButton'
        }
    }
};
