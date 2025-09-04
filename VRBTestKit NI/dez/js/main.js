id('block').addEventListener("click", async () => { runScript(blockUsers); });
id('getEmail').addEventListener("click", async () => { getData(getEmail); });
id('delete').addEventListener("click", async () => { runScript(delUser); });
id('manual').addEventListener("click", async () => { generateUser(); });

function test() {
    alert('No function');
}

function generateUser() {
    const c = new Date();
    let minutes, day, month, seconds, hours;
    c.getMonth() < 9 ? month = '0' + (c.getMonth() + 1) : month = c.getMonth() + 1;
    c.getDate() < 10 ? day = '0' + c.getDate() : day = c.getDate();
    c.getMinutes() < 10 ? minutes = '0' + c.getMinutes() : minutes = c.getMinutes();
    c.getSeconds() < 10 ? seconds = '0' + c.getSeconds() : seconds = c.getSeconds();
    c.getHours() < 10 ? hours = '0' + c.getHours() : hours = c.getHours();
    user = `${c.getFullYear()}-${month}-${day}.${hours}-${minutes}-${seconds}${mail.prefix}${mail.domain}`;
    navigator.clipboard.writeText(user).then(console.log('Copy -> ' + user));
}

async function getEmail(config) {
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

    // function jwtDecode(token, options) {
    //     options = options || {};
    //     var pos = options.header === true ? 0 : 1;
    //     try {
    //         return base64_url_decode(token.split(".")[pos]);
    //     } catch (e) {
    //         console.log(e.message);
    //     }
    // }

    let atoken = getCookie('stag-atoken');

    if (atoken == undefined) {
        atoken = getCookie('test-atoken');
    }
    if (atoken == undefined) {
        atoken = getCookie('prod-atoken');
    }

    let responseHeaders = new Headers();
    responseHeaders.append("Authorization", "Bearer " + atoken);

    let requestOptions = {
        credentials: 'include',
        method: 'GET',
        headers: responseHeaders,
        redirect: 'follow'
    };
    let url = 'https://' + window.location.hostname + dez.username;
    let dataResponse = JSON.parse(
        await fetch(url, requestOptions)
            .then(response => response.text())
            .then(result => responseBody = result)
    );
    if (dataResponse.status.code == 200) {
        let username = JSON.parse(responseBody).data.user.userName;
        let email = JSON.parse(responseBody).data.user.userEmail;
        localStorage.setItem(config.name + '_username', username);
        localStorage.setItem(config.name + '_email', email);
        console.log(email);
    } else {
        console.warn('[USERNAME] > [' + dataResponse.status.message + ':' + dataResponse.status.code + ']');
    }
    return localStorage.getItem(config.name + '_email');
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
        let url = 'https://' + window.location.hostname + api.dez.authMember;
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
