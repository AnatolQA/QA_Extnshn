function id(elem) {
    return document.getElementById(elem);
}

async function runScript(func) {
    let tabSettings = {};
    tabSettings.active = true;
    tabSettings.currentWindow = true;
    let [tab] = await chrome.tabs.query(tabSettings);

    let tabExecute = {};
    tabExecute.target = { tabId: tab.id };
    tabExecute.function = func;
    tabExecute.args = [config];


    chrome.scripting.executeScript(tabExecute);
}

async function runScript2(func) {
    let tabSettings = {};
    tabSettings.active = true;
    tabSettings.currentWindow = true;
    tabSettings.url = config.vrbsite2;
    let [tab] = await chrome.tabs.query(tabSettings);
    if ([tab] != "") {
        let tabExecute = {};
        tabExecute.target = { tabId: tab.id };
        tabExecute.function = func;
        tabExecute.args = [config];

        chrome.scripting.executeScript(tabExecute,
            (injectionResults) => {
                for (const frameResult of injectionResults)
                    tok = frameResult.result;
                if (tok != 0 && tok != null) {
                    id('email').innerText = tok.ue;
                    localStorage.setItem('email', tok.ue);
                    localStorage.setItem('username', tok.udn);
                    switch (tok.usc) {
                        case 1:
                            id('status').innerText = "INACTIVE";
                            localStorage.setItem('status', 1);
                            break;
                        case 100:
                            id('status').innerText = "ACTIVE";
                            localStorage.setItem('status', 100);
                            break;
                        case 200:
                            id('status').innerText = "CANCEL";
                            localStorage.setItem('status', 200);
                            break;
                        case 300:
                            id('status').innerText = "EXPIRED";
                            localStorage.setItem('status', 300);
                            break;
                    }
                    id('tokenStart').innerText = tok.nbf;
                    id('tokenEnd').innerText = tok.exp;
                } else {
                    id('email').innerText = "Guest";
                }
            });
    }
}

function parseJWT(config) {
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
        localStorage.setItem(config.name + '_username', token.udn);
        localStorage.setItem(config.name + '_status', token.usc);
        localStorage.setItem(config.name + '_email', token.ue);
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

        token.nbf = parseDate(token.nbf).toLocaleDateString('ru-RU', options);
        token.exp = parseDate(token.exp).toLocaleDateString('ru-RU', options);
        return token;
    } else {
        localStorage.setItem(config.name + '_username', "Guest");
        localStorage.setItem(config.name + '_status', 0);
        // localStorage.setItem(config.name + '_email', "Guest");
        return 0;
    }
}

document.addEventListener("DOMContentLoaded", function () {
    runScript2(parseJWT);
}, false);