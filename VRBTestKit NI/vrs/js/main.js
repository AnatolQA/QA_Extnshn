console.log("Script popup started");

id('email').addEventListener("click", async () => { copyEmail(); });
id('block').addEventListener("click", async () => { runScript(blockUsers); });
id('delete').addEventListener("click", async () => { runScript(delUser); });
id('parseToken').addEventListener("click", async () => { runScript(displayToken); });
id('manual').addEventListener("click", async () => { generateUser(); });
id('auto').addEventListener("click", async () => {
    let tabSettings = {};
    tabSettings.active = true;
    tabSettings.currentWindow = true;
    let [tab] = await chrome.tabs.query(tabSettings);

    let tabExecute = {};
    tabExecute.target = { tabId: tab.id };
    tabExecute.function = generateUserAuto;
    tabExecute.args = [config];


    chrome.scripting.executeScript(tabExecute);
    window.close();
});

function test() {
    alert('No function');
}

function copyEmail() {
    navigator.clipboard.writeText(id('email').innerText);
}

function generateUser() {
    const c = new Date();
    let minutes, day, month, seconds, hours;
    c.getMonth() < 9 ? month = '0' + (c.getMonth() + 1) : month = c.getMonth() + 1;
    c.getDate() < 10 ? day = '0' + c.getDate() : day = c.getDate();
    c.getMinutes() < 10 ? minutes = '0' + c.getMinutes() : minutes = c.getMinutes();
    c.getSeconds() < 10 ? seconds = '0' + c.getSeconds() : seconds = c.getSeconds();
    c.getHours() < 10 ? hours = '0' + c.getHours() : hours = c.getHours();
    user = `${c.getFullYear()}_${month}_${day}_${hours}_${minutes}_${seconds}${config.mail.prefix}${config.mail.domain}`;
    navigator.clipboard.writeText(user).then(console.log('Copy -> ' + user));
    setUser(set, user);
    async function setUser(func, user) {
        let tabSettings = {};
        tabSettings.active = true;
        tabSettings.currentWindow = true;
        let [tab] = await chrome.tabs.query(tabSettings);

        let tabExecute = {};
        tabExecute.target = { tabId: tab.id };
        tabExecute.function = func;
        tabExecute.args = [config, user];

        chrome.scripting.executeScript(tabExecute,
            (injectionResults) => {
                for (const frameResult of injectionResults)
                    user = frameResult.result;
                if (user != 0 && user != null) {
                    addDB(user);
                }
            });
    }
    function set(config, user) {
        let inputEmail = id('email');
        if (config.vrbsite.includes(window.location.hostname) && (window.location.pathname == '/join-now/') && inputEmail) {
            id('hit-to-join').addEventListener('click', () => {
                localStorage.setItem(config.name + '_email', id('email').value);
                let user = {
                    type: 'createUser',
                    email: id('email').value,
                    pass: id('password').value,
                    server: window.location.hostname
                }
                chrome.runtime.sendMessage(user);
            });
        } 
    }
}

function generateUserAuto() {
    let url = new URL(window.location.href);
    let inputEmail = document.querySelector("input[name='email']");
    let inputPass = document.querySelector("input[type='password']");
    
    const c = new Date();
    let minutes, day, month, seconds, hours;
    c.getMonth() < 9 ? month = '0' + (c.getMonth() + 1) : month = c.getMonth() + 1;
    c.getDate() < 10 ? day = '0' + c.getDate() : day = c.getDate();
    c.getMinutes() < 10 ? minutes = '0' + c.getMinutes() : minutes = c.getMinutes();
    c.getSeconds() < 10 ? seconds = '0' + c.getSeconds() : seconds = c.getSeconds();
    c.getHours() < 10 ? hours = '0' + c.getHours() : hours = c.getHours();
    userData = `${c.getFullYear()}_${month}_${day}_${hours}_${minutes}_${seconds}${config.mail.prefix}${config.mail.domain}`;

    if ((url.pathname.includes("join-now") || url.pathname.includes("tokens")) && inputEmail) {
        console.log('Create user ' + userData);

        function sendChange(target, val) {
            var lastValue = target.value;
            target.value = val;
            var event = new Event('input', {
                bubbles: true
            });
            event.simulated = true;
            target._valueTracker && target._valueTracker.setValue(lastValue);
            target.dispatchEvent(event);
        }

        function sendBlur(target) {
            target.dispatchEvent(new FocusEvent('blur', {
                'bubbles': true,
                'cancelable': false
            }));
        }
        sendBlur(inputEmail);
        sendChange(inputEmail, userData);
        sendBlur(inputPass);
        sendChange(inputPass, userData);

        let joinNowButton = id('hit-to-join');
        let joinNowCheckbox = id('emailMarketing');
        let tokensButton = document.querySelector("button[type='submit']");
        let tokensCheckbox = document.querySelector("label[class~='form__checkbox']");

        if (joinNowButton) {
            joinNowCheckbox.checked = true;
            joinNowButton.click();
        } else {
            tokensCheckbox.classList.add("is-checked");
            tokensButton.click();
        }

        localStorage.setItem(config.name + '_email', userData);
        let user = {
            type: 'createUser',
            email: userData,
            pass: userData,
            server: window.location.hostname
        }
        chrome.runtime.sendMessage(user);
    } else {
        alert(config.name + ": -> Go to Join Now Page");
    }
}

async function blockUsers(config) {
    let UserData = localStorage.getItem(config.name + '_email');
    let i = 1;
    let code;
    do {
        let responseHeader = new Headers();
        responseHeader.append("Accept", "application/json");
        responseHeader.append("Content-Type", "application/json");
        let raw = JSON.stringify({
            "email": UserData,
            "password": UserData
        });

        let requestOptions = {
            method: 'POST',
            headers: responseHeader,
            body: raw,
            redirect: 'follow'
        };
        let url = 'https://' + window.location.hostname + api.vrb.authMember;
        let dataResponse = JSON.parse(
            await fetch(url, requestOptions)
                .then(response => response.text())
                .then(result => responseBody = result)
        );
        console.log('AuthMember №' + i + '\n' + UserData + ': \n [' + ' Status: ' + dataResponse.status.code + ' Message: ' + dataResponse.status.message + ']');
        i++;
        code = dataResponse.status.code;
    } while (code == 1);
}

async function delUser(config) {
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
    let url = 'https://' + window.location.hostname + api.vrb.removeUser;
    dataResponse = JSON.parse(
        await fetch(url, requestOptions)
            .then(response => response.text())
            .then(result => responseBody = result)
    );

    if (dataResponse.status.code == 1) {
        let user = {
            type: 'deleteUser',
            email: localStorage.getItem(config.name + '_email'),
            pass: localStorage.getItem(config.name + '_email'),
            server: window.location.hostname
        }
        chrome.runtime.sendMessage(user);
        console.log('Remove User ' + localStorage.getItem(config.name + '_email') + ': \n [' + ' Status: ' + dataResponse.status.code + ' Message: ' + dataResponse.status.message + '] \n Please, check email.');
    }
    if (dataResponse.status.code == 2) {
        console.log('Do not remove user \n ' + localStorage.getItem(config.name + '_email') + ': \n [' + ' Status: ' + dataResponse.status.code + ' Message: ' + dataResponse.status.message + ']');
    }

}

function displayToken() {
    function getCookie(name) {
        let matches = document.cookie.match(new RegExp(
            "(?:^|; )" + name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, '\\$1') + "=([^;]*)"
        ));
        return matches ? decodeURIComponent(matches[1]) : undefined;
    }

    function b64DecodeUnicode(str) {
        return decodeURIComponent(
            atob(str).replace(/(.)/g, function (m, p) {
                var code = p.charCodeAt(0).toString(16).toUpperCase();
                if (code.length < 2) {
                    code = "0" + code;
                }
                return "%" + code;
            })
        );
    }

    function base64_url_decode(str) {
        var output = str.replace(/-/g, "+").replace(/_/g, "/");
        switch (output.length % 4) {
            case 0:
                break;
            case 2:
                output += "==";
                break;
            case 3:
                output += "=";
                break;
            default:
                throw "Illegal base64url string!";
        }

        try {
            return b64DecodeUnicode(output);
        } catch (err) {
            return atob(output);
        }
    }

    function jwtDecode(token, options) {
        options = options || {};
        var pos = options.header === true ? 0 : 1;
        try {
            return base64_url_decode(token.split(".")[pos]);
        } catch (e) {
            console.log(e.message);
        }
    }

    function parseDate(date) {
        let prsdate = new Date(date * 1000);
        return prsdate;
    }

    let atoken = getCookie('atoken');
    if (atoken != undefined) {
        let token = JSON.parse(jwtDecode(atoken));
        const options = {
            hour: 'numeric',
            minute: 'numeric',
            second: 'numeric',
            hours12: 'false',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            timeZone: 'Europe/Kaliningrad'
        };
        switch (token.usc) {
            case 1:
                token.usc = "INACTIVE (" + token.usc + ")";
                break;
            case 100:
                token.usc = "ACTIVE (" + token.usc + ")";
                break;
            case 200:
                token.usc = "CANCEL (" + token.usc + ")";
                break;
            case 300:
                token.usc = "EXPIRED (" + token.usc + ")";
                break;
        }
        token.nbf = parseDate(token.nbf).toLocaleDateString('ru-RU', options);
        token.exp = parseDate(token.exp).toLocaleDateString('ru-RU', options);
        token.iat = parseDate(token.iat).toLocaleDateString('ru-RU', options);
        alert(
            "usc: " + token.usc + "\n" +
            "ue: " + token.ue + "\n" +
            "udn: " + token.udn + "\n" +
            "iat: " + token.iat + "\n" +
            "exp: " + token.exp + "\n" +
            "partners: " + token.partners + "\n" +
            "vra: " + token.vra + "\n" +
            "iss: " + token.iss + "\n" +
            "jti: " + token.jti + "\n" +
            "nbf: " + token.nbf + "\n" +
            "mtr: " + token.mtr
        );
    } else {
        alert(atoken);
    }  
}
