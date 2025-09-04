console.log("worker started");
const api = {};

api.authMember = '/api/wp/auth/login';
api.dashboardInfo = '/api/wp/user/dashboardInfo';

api.hostname = "172.16.19.238:7102";
api.getAllUser = "/api/users";
api.user = "/api/user";



chrome.runtime.onMessage.addListener(async (user) => {
    if (user.server.includes("stag") || user.server.includes("test")) {
        console.log("User on stag/test");
    } else {
        switch (user.type) {
            case "createUser":
                createUser(user);
                break;
            case "updateUser":
                updateUser(user);
                break;
            case "deleteUser":
                deleteUser(user);
                break;
            default:
                console.log("Unknown user type: " + user.type);
                break;
        }
    }
});


async function createUser(user) {
    let responseHeader = new Headers();
    responseHeader.append("Accept", "application/json");
    responseHeader.append("Content-Type", "application/json");
    let requestOptions = {
        headers: responseHeader,
        redirect: 'follow'
    };
    let url = 'http://' + api.hostname + api.user;
    let raw = JSON.stringify({
        "email": user.email,
        "password": user.pass,
        "server": user.server,
        "status": "INACTIVE"
    });
    requestOptions.method = 'POST';
    requestOptions.body = raw;

    let dataResponse = JSON.parse(
        await fetch(url, requestOptions)
            .then(response => response.text())
            .then(result => responseBody = result)
    );
    if (dataResponse.status.code == 2) {
        console.log("Create user: " + user.email + " code [" + dataResponse.status.code + "] " + dataResponse.status.message);
    } else {
        console.log("Create user: " + " code [" + dataResponse.status.code + "] " + dataResponse.status.message);
    }
}

async function updateUser(user) {
    let responseHeader = new Headers();
    responseHeader.append("Accept", "application/json");
    responseHeader.append("Content-Type", "application/json");
    let requestOptions = {
        headers: responseHeader,
        redirect: 'follow'
    };
    console.log(user);
    let url = 'http://' + api.hostname + api.user + "/" + user.server + "/" + user.email;
    if (user.membership === 0) {
        raw = JSON.stringify({
            "email": user.email,
            "password": user.pass,
            "server": user.server,
            "status": user.status
        });
    } else {
        raw = JSON.stringify({
            "email": user.email,
            "password": user.pass,
            "server": user.server,
            "status": user.status,
            "membership": user.membership
        });
    }

    requestOptions.method = 'PUT';
    requestOptions.body = raw;
    let dataResponse = JSON.parse(
        await fetch(url, requestOptions)
            .then(response => response.text())
            .then(result => responseBody = result)
    );
    if (dataResponse.status.code == 0) {
        createUser(user);
    }
    if (dataResponse.status.code == 2) {
        console.log("Update user: " + user.email + " code [" + dataResponse.status.code + "] " + dataResponse.status.message);
    } else {
        console.log("Update user: " + " code [" + dataResponse.status.code + "] " + dataResponse.status.message);
    }
}

async function deleteUser(user) {
    let responseHeader = new Headers();
    responseHeader.append("Accept", "application/json");
    responseHeader.append("Content-Type", "application/json");
    let requestOptions = {
        headers: responseHeader,
        redirect: 'follow'
    };
    let url = 'http://' + api.hostname + api.user;
    raw = JSON.stringify({
        "email": user.email,
        "password": user.pass,
        "server": user.server
    });
    requestOptions.method = 'DELETE';
    requestOptions.body = raw;

    let dataResponse = JSON.parse(
        await fetch(url, requestOptions)
            .then(response => response.text())
            .then(result => responseBody = result)
    );
    if (dataResponse.status.code == 2) {
        console.log("Delete user: " + user.email + " code [" + dataResponse.status.code + "] " + dataResponse.status.message);
    } else {
        console.log("Delete user: " + " code [" + dataResponse.status.code + "] " + dataResponse.status.message);
    }
}