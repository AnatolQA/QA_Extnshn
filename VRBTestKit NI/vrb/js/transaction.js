id('initial').addEventListener("click", async () => { runScript(InitialRecurring); });
id('reccuring').addEventListener("click", async () => { runScript(Reccuring); });
id('onetime').addEventListener("click", async () => { runScript(OneTime); });
id('cancel').addEventListener("click", async () => { runScript(Cancel); });
id('refund').addEventListener("click", async () => { runScript(Refund); });

id('xsale').addEventListener("click", async () => {
        let tabSettings = {};
        tabSettings.active = true;
        tabSettings.currentWindow = true;
        tabSettings.url = config.vrbsite2;
        let [tab] = await chrome.tabs.query(tabSettings);
        if ([tab] !== "") {
            let tabExecute = {};
            tabExecute.target = { tabId: tab.id };
            tabExecute.function = Xsale;
            tabExecute.args = [config];

            chrome.scripting.executeScript(tabExecute,
                (injectionResults) => {
                    for (const frameResult of injectionResults)
                        navigator.clipboard.writeText(frameResult.result);
                });
        }

});

async function InitialRecurring(config) {
    if (localStorage.getItem(config.name + '_email') != null && localStorage.getItem(config.name + '_pi_code') != null && localStorage.getItem(config.name + '_member_id') != null) {
        let member_id = localStorage.getItem(config.name + '_member_id');
        let picode = localStorage.getItem(config.name + '_pi_code');
        let username = localStorage.getItem(config.name + '_email');
        let transaction_id = localStorage.getItem(config.name + '_transaction_id');

        let transaction_data = "";
        var date = new Date();
        transaction_data += formatDate(date);

        function formatDate(date) {
            var year = date.getFullYear();
            var month = date.getMonth() + 1;
            if (month < 10) month = '0' + month;
            var day = date.getDate();
            if (day < 10) day = '0' + day;
            var hours = date.getHours();
            if (hours < 10) hours = '0' + hours;
            var minuts = date.getMinutes();
            if (minuts < 10) minuts = '0' + minuts;
            var seconds = date.getSeconds();
            if (seconds < 10) seconds = '0' + seconds;
            return year + "-" + month + "-" + day + " " + hours + ":" + minuts + ":" + seconds
        }

        let responseHeader = new Headers();
        responseHeader.append("Content-Type", "application/x-www-form-urlencoded");

        let requestOptions = {
            method: 'POST',
            headers: responseHeader,
            body: new URLSearchParams({
                'ets_transaction_id': transaction_id,
                'ets_member_idx': member_id,
                'ets_transaction_date': transaction_data,
                'ets_transaction_type': 'I',
                'ets_co_code': 'VRB',
                'ets_pi_code': picode,
                'ets_reseller_code': 'a',
                'ets_transaction_amount': '30',
                'ets_payment_type': 'B',
                'ets_pst_type': 'PP',
                'ets_username': username,
                'ets_password': username,
                'ets_email': username,
                'ets_ref_trans_ids': '0',
                'ets_country': 'RU',
                'ets_state': '',
                'ets_postalcode': '236000',
                'ets_city': '',
                'ets_street': '',
                'ets_ipaddr': '195.135.215.247',
                'ets_firstname': 'Tester',
                'ets_lastname': 'User',
                'ets_initdate': '',
                'ets_password_expire': '',
                'ets_currency': 'USD',
                'ets_amountlocal': '30',
                'ets_mastercode': 'M-607039',
                'ets_site_subcat': ''
            }),
        };

        let url = 'https://' + window.location.hostname + api.vrb.transaction;
        dataResponse = JSON.parse(
            await fetch(url, requestOptions)
                .then(response => response.text())
                .then(result => responseBody = result)
        );

        if (dataResponse.status === "ok") {
            localStorage.setItem(config.name + '_memberStatus', 'Initial Reccuring');
            localStorage.setItem(config.name + '_lastDataPlus', transaction_id);
            let user = {
                type: 'updateUser',
                email: username,
                pass: username,
                server: window.location.hostname,
                status: 'ACTIVE',
                membership: 0
            }
            chrome.runtime.sendMessage(user);
            console.log('Initial Recurring-> [' + dataResponse.status + ']');
        } else {
            console.warn('Initial Recurring not working.');
        }
    } else {
        if (localStorage.getItem(config.name + '_email') === "Guest") {
            let userd = prompt("Email not found \nEnter please:");
            if (userd === null || userd === "") {
                console.warn("Email not enter");
            } else {
                localStorage.setItem(config.name + '_email', userd);
            }
        } else if (localStorage.getItem(config.name + '_member_id') === null && localStorage.getItem(config.name + '_membership_uuid') === null) {
            auth();
        } else if (localStorage.getItem(config.name + '_pi_code') === null) {
            let picode = prompt("Picode not found \nEnter please:");
            if (picode === null || picode === "") {
                console.warn("Pi code not enter");
            } else {
                localStorage.setItem(config.name + '_pi_code', picode);
                Initial(config);
            }
        }
    }
}

async function OneTime(config) {
    if (localStorage.getItem(config.name + '_email') != null && localStorage.getItem(config.name + '_pi_code') != null && localStorage.getItem(config.name + '_member_id') != null) {
        let member_id = localStorage.getItem(config.name + '_member_id');
        let picode = localStorage.getItem(config.name + '_pi_code');
        let username = localStorage.getItem(config.name + '_email');
        // let transaction_id = member_id + "i" + Math.floor(Math.random(1, 100) * 100);
        let transaction_id = localStorage.getItem(config.name + '_transaction_id');

        let transaction_data = "";
        var date = new Date();
        transaction_data += formatDate(date);

        function formatDate(date) {
            var year = date.getFullYear();
            var month = date.getMonth() + 1;
            if (month < 10) month = '0' + month;
            var day = date.getDate();
            if (day < 10) day = '0' + day;
            var hours = date.getHours();
            if (hours < 10) hours = '0' + hours;
            var minuts = date.getMinutes();
            if (minuts < 10) minuts = '0' + minuts;
            var seconds = date.getSeconds();
            if (seconds < 10) seconds = '0' + seconds;
            return year + "-" + month + "-" + day + " " + hours + ":" + minuts + ":" + seconds
        }

        let responseHeader = new Headers();
        responseHeader.append("Content-Type", "application/x-www-form-urlencoded");

        let requestOptions = {
            method: 'POST',
            headers: responseHeader,
            body: new URLSearchParams({
                "ets_transaction_type": "O",
                "ets_email": username,
                "ets_username": username,
                "ets_member_idx": member_id,
                "ets_transaction_id": transaction_id,
                "ets_pi_code": picode,
                "ets_transaction_amount": "30",
                "ets_amountlocal": "30",
                "ets_transaction_date": transaction_data,
                "ets_reseller_code": "a",
                "ets_prepaid": "",
                "ets_street": "",
                "ets_city": "",
                "ets_country": "US",
                "ets_firstname": "QA",
                "ets_lastname": "Tester",
                "ets_postalcode": "",
                "ets_state": "",
                "ets_site_subcat": "",
                "ets_ref_trans_ids": "0",
                "ets_ipaddr": "32.220.181.17",
                "ets_password": "",
                "ets_user1": "",
                "ets_password_expire": "2051-03-16 19:48:26",
                "ets_co_code": "VRB",
                "ets_currency": "USD",
                "ets_mastercode": "M-607039",
                "ets_pst_type": "PP",
                "ets_payment_type": "B"
            }),
        };

        let url = 'https://' + window.location.hostname + api.vrb.transaction;
        dataResponse = JSON.parse(
            await fetch(url, requestOptions)
                .then(response => response.text())
                .then(result => responseBody = result)
        );

        if (dataResponse.status === "ok") {
            localStorage.setItem(config.name + '_memberStatus', 'Initial Reccuring');
            localStorage.setItem(config.name + '_lastDataPlus', transaction_id);
            let user = {
                type: 'updateUser',
                email: username,
                pass: username,
                server: window.location.hostname,
                status: 'ACTIVE',
                membership: 0
            }
            chrome.runtime.sendMessage(user);
            console.log('Onetime -> [' + dataResponse.status + ']');
        } else {
            console.warn('Onetime not working.');
        }
    } else {
        if (localStorage.getItem(config.name + '_email') === "Guest") {
            let userd = prompt("Email not found \nEnter please:");
            if (userd === null || userd === "") {
                console.warn("Email not enter");
            } else {
                localStorage.setItem(config.name + '_email', userd);
            }
        } else if (localStorage.getItem(config.name + '_member_id') === null && localStorage.getItem(config.name + '_membership_uuid') === null) {
            auth();
        } else if (localStorage.getItem(config.name + '_pi_code') === null) {
            let picode = prompt("Picode not found \nEnter please:");
            if (picode === null || picode === "") {
                console.warn("Pi code not enter");
            } else {
                localStorage.setItem(config.name + '_pi_code', picode);
                Initial(config);
            }
        }
    }
}

async function Reccuring(config) {
    if (localStorage.getItem(config.name + '_email') != null && localStorage.getItem(config.name + '_pi_code') != null && localStorage.getItem(config.name + '_member_id') != null) {
        let member_id = localStorage.getItem(config.name + '_member_id');
        let picode = localStorage.getItem(config.name + '_pi_code');
        let username = localStorage.getItem(config.name + '_email');
        let transaction_id = member_id + "n" + Math.floor(Math.random(1, 100) * 100);
        let transaction_data = "";
        var date = new Date();
        transaction_data += formatDate(date);

        function formatDate(date) {
            var year = date.getFullYear();
            var month = date.getMonth() + 1;
            if (month < 10) month = '0' + month;
            var day = date.getDate();
            if (day < 10) day = '0' + day;
            var hours = date.getHours();
            if (hours < 10) hours = '0' + hours;
            var minuts = date.getMinutes();
            if (minuts < 10) minuts = '0' + minuts;
            var seconds = date.getSeconds();
            if (seconds < 10) seconds = '0' + seconds;
            return year + "-" + month + "-" + day + " " + hours + ":" + minuts + ":" + seconds
        }
        let responseHeader = new Headers();
        responseHeader.append("Content-Type", "application/x-www-form-urlencoded");

        let requestOptions = {
            method: 'POST',
            headers: responseHeader,
            body: new URLSearchParams({
                'ets_transaction_id': transaction_id,
                'ets_member_idx': member_id,
                'ets_transaction_date': transaction_data,
                'ets_transaction_type': 'N',
                'ets_co_code': 'VRB',
                'ets_pi_code': picode,
                'ets_reseller_code': 'a',
                'ets_transaction_amount': '30',
                'ets_payment_type': 'B',
                'ets_pst_type': 'PP',
                'ets_username': username,
                'ets_password': username,
                'ets_email': username,
                'ets_ref_trans_ids': '0',
                'ets_country': 'RU',
                'ets_state': '',
                'ets_postalcode': '236000',
                'ets_city': '',
                'ets_street': '',
                'ets_ipaddr': '195.135.215.247',
                'ets_firstname': 'Tester',
                'ets_lastname': 'User',
                'ets_initdate': '',
                'ets_password_expire': '',
                'ets_currency': 'USD',
                'ets_amountlocal': '30',
                'ets_mastercode': 'M-607039',
                'ets_site_subcat': ''
            }),
        };

        let url = 'https://' + window.location.hostname + api.vrb.transaction;
        dataResponse = JSON.parse(
            await fetch(url, requestOptions)
                .then(response => response.text())
                .then(result => responseBody = result)
        );

        if (dataResponse.status === "ok") {
            localStorage.setItem(config.name + '_memberStatus', 'Reccuring');
            localStorage.setItem(config.name + '_lastDataPlus', transaction_id);
            localStorage.setItem(config.name + '_transaction_id', transaction_id);
            let user = {
                type: 'updateUser',
                email: username,
                pass: username,
                server: window.location.hostname,
                status: 'ACTIVE',
                membership: 0
            }
            chrome.runtime.sendMessage(user);
            console.log('Reccuring -> [' + dataResponse.status + ']');
        } else {
            console.warn('Reccuring not working.');
        }
    } else {
        if (localStorage.getItem(config.name + '_email') === "Guest") {
            let userd = prompt("Email not found \nEnter please:");
            if (userd === null || userd === "") {
                console.warn("Email not enter");
            } else {
                localStorage.setItem(config.name + '_email', userd);
            }
        } else if (localStorage.getItem(config.name + '_member_id') === null && localStorage.getItem(config.name + '_membership_uuid') === null) {
            auth();
        } else if (localStorage.getItem(config.name + '_pi_code') === null) {
            let picode = prompt("Picode not found \nEnter please:");
            if (picode === null || picode === "") {
                console.warn("Pi code not enter");
            } else {
                localStorage.setItem(config.name + '_pi_code', picode);
                Reccuring(config);
            }
        }
    }
}

async function Cancel(config) {
    if (localStorage.getItem(config.name + '_email') != null && localStorage.getItem(config.name + '_pi_code') != null && localStorage.getItem(config.name + '_member_id') != null) {
        let member_id = localStorage.getItem(config.name + '_member_id');
        let picode = localStorage.getItem(config.name + '_pi_code');
        let transaction_data = "";
        var date = new Date();
        transaction_data += formatDate(date);

        function formatDate(date) {
            var year = date.getFullYear();
            var month = date.getMonth() + 1;
            if (month < 10) month = '0' + month;
            var day = date.getDate();
            if (day < 10) day = '0' + day;
            var hours = date.getHours();
            if (hours < 10) hours = '0' + hours;
            var minuts = date.getMinutes();
            if (minuts < 10) minuts = '0' + minuts;
            var seconds = date.getSeconds();
            if (seconds < 10) seconds = '0' + seconds;
            return year + "-" + month + "-" + day + " " + hours + ":" + minuts + ":" + seconds
        }

        let responseHeader = new Headers();
        responseHeader.append("Content-Type", "application/x-www-form-urlencoded");

        let requestOptions = {
            method: 'POST',
            headers: responseHeader,
            body: new URLSearchParams({
                'mcs_or_idx': member_id,
                'mcs_canceldate': transaction_data,
                'mcs_cocode': 'VRB',
                'mcs_picode': picode,
                'mcs_reseller': 'a',
                'mcs_signupdate': transaction_data,
                'mcs_email': 'Tester',
                'mcs_username': 'User',
                'mcs_reason': 'Test Reason',
                'mcs_passwordremovaldate': transaction_data,
                'mcs_memberstype': 'T',
                'mcs_site_subcat': 'null',
                'mcs_source': 'MC'
            }),
        };

        let url = 'https://' + window.location.hostname + api.vrb.transaction;
        dataResponse = JSON.parse(
            await fetch(url, requestOptions)
                .then(response => response.text())
                .then(result => responseBody = result)
        );

        if (dataResponse.status === "ok") {
            localStorage.setItem(config.name + '_memberStatus', 'Cancel');
            console.log('Cancel -> [' + dataResponse.status + ']');
        } else {
            console.warn('Cancel not working.');
        }
    } else {
        if (localStorage.getItem(config.name + '_email') === "Guest") {
            let userd = prompt("Email not found \nEnter please:");
            if (userd === null || userd === "") {
                console.warn("Email not enter");
            } else {
                localStorage.setItem(config.name + '_email', userd);
            }
        } else if (localStorage.getItem(config.name + '_member_id') === null && localStorage.getItem(config.name + '_membership_uuid') === null) {
            auth();
        } else if (localStorage.getItem(config.name + '_pi_code') === null) {
            let picode = prompt("Picode not found \nEnter please:");
            if (picode === null || picode === "") {
                console.warn("Pi code not enter");
            } else {
                localStorage.setItem(config.name + '_pi_code', picode);
                Cancel(config);
            }
        }
    }
}

async function Refund(config) {
    if (localStorage.getItem(config.name + '_email') != null && localStorage.getItem(config.name + '_pi_code') != null && localStorage.getItem(config.name + '_member_id') != null) {
        let member_id = localStorage.getItem(config.name + '_member_id');
        let picode = localStorage.getItem(config.name + '_pi_code');
        let username = localStorage.getItem(config.name + '_email');
        let transaction_id = member_id + "-R";
        let lastdataplus = localStorage.getItem(config.name + '_lastDataPlus');

        let transaction_data = "";
        var date = new Date();
        transaction_data += formatDate(date);

        function formatDate(date) {
            var year = date.getFullYear();
            var month = date.getMonth() + 1;
            if (month < 10) month = '0' + month;
            var day = date.getDate();
            if (day < 10) day = '0' + day;
            var hours = date.getHours();
            if (hours < 10) hours = '0' + hours;
            var minuts = date.getMinutes();
            if (minuts < 10) minuts = '0' + minuts;
            var seconds = date.getSeconds();
            if (seconds < 10) seconds = '0' + seconds;
            return year + "-" + month + "-" + day + " " + hours + ":" + minuts + ":" + seconds
        }

        let responseHeader = new Headers();
        responseHeader.append("Content-Type", "application/x-www-form-urlencoded");

        let requestOptions = {
            method: 'POST',
            headers: responseHeader,
            body: new URLSearchParams({
                'ets_transaction_id': transaction_id,
                'ets_member_idx': member_id,
                'ets_transaction_date': transaction_data,
                'ets_transaction_type': 'C',
                'ets_co_code': 'VRB',
                'ets_pi_code': picode,
                'ets_reseller_code': 'a',
                'ets_transaction_amount': '-30',
                'ets_payment_type': 'A',
                'ets_pst_type': 'MC',
                'ets_username': username,
                'ets_password': username,
                'ets_email': username,
                'ets_ref_trans_ids': lastdataplus,
                'ets_country': 'RU',
                'ets_state': '',
                'ets_postalcode': '236000',
                'ets_city': '',
                'ets_street': '',
                'ets_ipaddr': '195.135.215.247',
                'ets_firstname': 'Tester',
                'ets_lastname': 'User',
                'ets_initdate': '',
                'ets_password_expire': '',
                'ets_currency': 'USD',
                'ets_amountlocal': '-30',
                'ets_mastercode': 'M-607039',
                'ets_site_subcat': ''
            }),
        };

        let url = 'https://' + window.location.hostname + api.vrb.transaction;
        dataResponse = JSON.parse(
            await fetch(url, requestOptions)
                .then(response => response.text())
                .then(result => responseBody = result)
        );

        if (dataResponse.status === "ok") {
            localStorage.setItem(config.name + '_memberStatus', 'Refund');
            let user = {
                type: 'updateUser',
                email: username,
                pass: username,
                server: window.location.hostname,
                status: 'EXPIRED',
                membership: 0
            }
            chrome.runtime.sendMessage(user);
            console.log('Refund -> [' + dataResponse.status + ']');
        } else {
            console.warn('Refund not working.');
        }
    } else {
        if (localStorage.getItem(config.name + '_email') === "Guest") {
            let userd = prompt("Email not found \nEnter please:");
            if (userd === null || userd === "") {
                console.warn("Email not enter");
            } else {
                localStorage.setItem(config.name + '_email', userd);
            }
        } else if (localStorage.getItem(config.name + '_member_id') === null && localStorage.getItem(config.name + '_membership_uuid') === null) {
            auth();
        } else if (localStorage.getItem(config.name + '_pi_code') === null) {
            let picode = prompt("Picode not found \nEnter please:");
            if (picode === null || picode === "") {
                console.warn("Pi code not enter");
            } else {
                localStorage.setItem(config.name + '_pi_code', picode);
                Refund(config);
            }
        }
    }
}

async function Xsale(config) {
    let member_id = '8800' + Math.floor(Math.random(10, 100) * 100) + Math.floor(Math.random(10, 100) * 100) + Math.floor(Math.random(10, 100) * 100);
    let picode = 'fallbackpicode123';
    let transaction_id = member_id + "i" + Math.floor(Math.random(1, 100) * 100);
    let transaction_data = "";
    let username = "";
    var date = new Date();
    transaction_data += formatDate(date);
    username += formatDate(date).replace(/[-\s:]/g, '_') + config.mail.prefix + config.mail.domain;

    function formatDate(date) {
        var year = date.getFullYear();
        var month = date.getMonth() + 1;
        if (month < 10) month = '0' + month;
        var day = date.getDate();
        if (day < 10) day = '0' + day;
        var hours = date.getHours();
        if (hours < 10) hours = '0' + hours;
        var minuts = date.getMinutes();
        if (minuts < 10) minuts = '0' + minuts;
        var seconds = date.getMilliseconds();
        if (seconds < 10) seconds = '0' + seconds;
        return year + "-" + month + "-" + day + " " + hours + ":" + minuts + ":" + seconds
    }

    let responseHeader = new Headers();
    responseHeader.append("Content-Type", "application/x-www-form-urlencoded");
    let requestOptions = {
        method: 'POST',
        headers: responseHeader,
        body: new URLSearchParams({
            'ets_transaction_id': transaction_id,
            'ets_member_idx': member_id,
            'ets_transaction_date': transaction_data,
            'ets_transaction_type': 'I',
            'ets_co_code': 'VRB',
            'ets_pi_code': picode,
            'ets_reseller_code': 'a',
            'ets_transaction_amount': '100',
            'ets_payment_type': 'B',
            'ets_pst_type': 'PP',
            'ets_username': username,
            'ets_password': username,
            'ets_email': username,
            'ets_ref_trans_ids': '0',
            'ets_country': 'RU',
            'ets_state': '',
            'ets_postalcode': '236000',
            'ets_city': '',
            'ets_street': '',
            'ets_ipaddr': '195.135.215.247',
            'ets_firstname': 'Tester',
            'ets_lastname': 'User',
            'ets_initdate': '',
            'ets_password_expire': '',
            'ets_currency': 'USD',
            'ets_amountlocal': '100',
            'ets_mastercode': 'M-607039',
            'ets_site_subcat': ''
        }),
    };

    let url = 'https://' + window.location.hostname + api.vrb.transaction;
    dataResponse = JSON.parse(
        await fetch(url, requestOptions)
            .then(response => response.text())
            .then(result => responseBody = result)
    );

    if (dataResponse.status === "ok") {
        localStorage.setItem(config.name + '_email', username);
        localStorage.setItem(config.name + '_transaction_id', transaction_id);
        localStorage.setItem(config.name + '_lastDataPlus', transaction_id);
        console.log(`CREATE ${username} (xsale) -> [${dataResponse.status}]`);
    } else {
        console.warn('XSALE not working.');
    }
    return username;
}

async function auth() {
    let responseHeader = new Headers();
    responseHeader.append("Accept", "application/json");
    responseHeader.append("Content-Type", "application/json");
    let raw = JSON.stringify({
        "email": localStorage.getItem(config.name + '_email'),
        "password": localStorage.getItem(config.name + '_email')
    });

    let requestOptions = {
        method: 'POST',
        headers: responseHeader,
        body: raw,
        redirect: 'follow'
    };
    let url1 = 'https://' + window.location.hostname + api.vrb.authMember;
    dataResponse = JSON.parse(
        await fetch(url1, requestOptions)
            .then(response => response.text())
            .then(result => responseBody = result)
    );

    console.log('AuthMember ' + localStorage.getItem(config.name + '_username') + ': \n [' + ' Status: ' + dataResponse.status.code + ' Message: ' + dataResponse.status.message + ']');
    if (dataResponse.status.code === 1 || dataResponse.status.code === 450) {
        localStorage.setItem(config.name + '_memberStatusCode', JSON.parse(responseBody).status.code);
        localStorage.setItem(config.name + '_memberStatusMessage', JSON.parse(responseBody).status.message);
        localStorage.setItem(config.name + '_aToken', JSON.parse(responseBody).data.token.atoken);
        localStorage.setItem(config.name + '_rToken', JSON.parse(responseBody).data.token.rtoken);
        let atokensh = JSON.parse(responseBody).data.token.atoken;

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
        let url2 = 'https://' + window.location.hostname + api.vrb.dashboardInfo;
        dataResponse = JSON.parse(
            await fetch(url2, requestOptions)
                .then(response => response.text())
                .then(result => responseBody = result)
        );
        if (dataResponse.status.code === 1) {
            let member_id = JSON.parse(responseBody).data.info.member_id;
            let membership_uuid = JSON.parse(responseBody).data.info.membership_uuid;
            localStorage.setItem(config.name + '_member_id', member_id);
            localStorage.setItem(config.name + '_membership_uuid', membership_uuid);
            let user = {
                type: 'updateUser',
                email: dataResponse.data.info.email,
                pass: localStorage.getItem(qaConfig.name + '_email'),
                server: window.location.hostname,
                status: dataResponse.data.info.status,
                membership: member_id
            }
            chrome.runtime.sendMessage(user);
            console.log('Member_id, Membership_id load on LocalStorage.\nClick transaction again');
        } else {
            console.warn('[Dashboard Info] > [' + dataResponse.status.message + ':' + dataResponse.status.code + ']');
        }

    } else {
        console.log("Don't work Dashboard Info");
    }
}
