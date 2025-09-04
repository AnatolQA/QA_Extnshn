const qaConfig = {};
const qaApi = {};
const dez = {};
qaConfig.name = 'VRP_QA_Kit';

qaConfig.vrbsite = [
    'vrbangers.com',
    'vrbtrans.com',
    'vrbgay.com',
    'vrconk.com',
    'stag.vrbangers.com',
    'stag.vrconk.com',
    'stag.blowvr.com',
    'test.vrbangers.com',
    'testgt.vrbangers.com',
    'test.vrconk.com',
    'test.blowvr.com',
    'stag1.vrbangers.com',
    'stag2.vrbangers.com',
    'blowvr.com'
];

qaConfig.dezsite = [
    'dezyred.com',
    'stag.dezyred.com',
    'test.dezyred.com'
];

qaConfig.vrpsite = [
    'www.vrporn.com',
    'sg.vrporn.com',
    't.vrporn.com',
    'd.vrporn.com'
];

qaConfig.vrssite = [
    'www.vrsmash.com',
    'stage.vrsmash.com',
    'test.vrsmash.com',
    'dev.vrsmash.com'
];

qaApi.authMember = '/api/wp/auth/login';
qaApi.dashboardInfo = '/api/wp/user/dashboardInfo';
qaApi.qaInfo = '/api/qa/info';

dez.username = '/api/vrb/account/username';

let url = new URL(window.location.href);

if (url.searchParams.get('pi_code')) {
    localStorage.setItem(qaConfig.name + '_pi_code', url.searchParams.get('pi_code'));
    localStorage.setItem(qaConfig.name + '_transaction_id', url.searchParams.get('transaction_id'));
    localStorage.setItem(qaConfig.name + '_email', url.searchParams.get('email'));
}

if (qaConfig.vrbsite.includes(url.hostname) && (url.pathname === '/payment/')) {
    if (localStorage.getItem(qaConfig.name + '_email') != null) {
        auth();
    } else {
        console.debug("User Not Found on LocalStorage!");
    }
}

function id(elem) {
    return document.getElementById(elem);
}

async function auth() {
    let responseHeader = new Headers();
    responseHeader.append("Accept", "application/json");
    responseHeader.append("Content-Type", "application/json");
    let raw = JSON.stringify({
        "email": localStorage.getItem(qaConfig.name + '_email'),
        "password": localStorage.getItem(qaConfig.name + '_email')
    });
    console.log("Email -> " + localStorage.getItem(qaConfig.name + '_email'));
    let requestOptions = {
        method: 'POST',
        headers: responseHeader,
        body: raw,
        redirect: 'follow'
    };
    let url1 = 'https://' + window.location.hostname + qaApi.authMember;
    dataResponse = JSON.parse(
        await fetch(url1, requestOptions)
            .then(response => response.text())
            .then(result => responseBody = result)
    );

    console.log('AuthMember ' + localStorage.getItem(qaConfig.name + '_email') + ': \n [' + ' Status: ' + dataResponse.status.code + ' Message: ' + dataResponse.status.message + ']');
    if (dataResponse.status.code === 1 || dataResponse.status.code === 450 || dataResponse.status.code === 460) {
        localStorage.setItem(qaConfig.name + '_memberStatusCode', JSON.parse(responseBody).status.code);
        localStorage.setItem(qaConfig.name + '_memberStatusMessage', JSON.parse(responseBody).status.message);
        localStorage.setItem(qaConfig.name + '_aToken', JSON.parse(responseBody).data.token.atoken);
        localStorage.setItem(qaConfig.name + '_rToken', JSON.parse(responseBody).data.token.rtoken);
        let atokensh = JSON.parse(responseBody).data.token.atoken;
        let rtokensh = JSON.parse(responseBody).data.token.rtoken;

        //DashboardInfo
        let responseHeaders = new Headers();
        responseHeaders.append("Accept", "application/json");
        responseHeaders.append("Content-Type", "application/json");
        responseHeaders.append("Authorization", "Bearer " + atokensh);

        let requestOptions = {
            credentials: 'include',
            method: 'GET',
            headers: responseHeaders,
            redirect: 'follow'
        };
        let url2 = 'https://' + window.location.hostname + qaApi.dashboardInfo;
        dataResponse = JSON.parse(
            await fetch(url2, requestOptions)
                .then(response => response.text())
                .then(result => responseBody = result)
        );
        if (dataResponse.status.code === 1) {
            let member_id = JSON.parse(responseBody).data.info.member_id;
            let membership_uuid = JSON.parse(responseBody).data.info.membership_uuid;
            localStorage.setItem(qaConfig.name + '_member_id', member_id);
            localStorage.setItem(qaConfig.name + '_membership_uuid', membership_uuid);

            let user = {
                type: 'updateUser',
                email: dataResponse.data.info.email,
                pass: localStorage.getItem(qaConfig.name + '_email'),
                server: window.location.hostname,
                status: dataResponse.data.info.status,
                membership: member_id
            }
            chrome.runtime.sendMessage(user);
            console.log('Member_id, Membership_id load on LocalStorage.');
        } else {
            console.warn('[Dashboard Info] > [' + dataResponse.status.message + ':' + dataResponse.status.code + ']');
        }

    } else {
        console.log("Don't work Dashboard Info");
        console.warn('[Dashboard Info] > [' + dataResponse.status.message + ':' + dataResponse.status.code + ']');
    }
}
