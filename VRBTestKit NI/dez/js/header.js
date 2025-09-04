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

async function getData(func) {
    let tabSettings = {};
    tabSettings.active = true;
    tabSettings.currentWindow = true;
    tabSettings.url = config.dezsite2;
    let [tab] = await chrome.tabs.query(tabSettings);
    if ([tab] != "") {
        let tabExecute = {};
        tabExecute.target = { tabId: tab.id };
        tabExecute.function = func;
        tabExecute.args = [config];

        chrome.scripting.executeScript(tabExecute,
            (injectionResults) => {
                for (const frameResult of injectionResults) {
                    localStorage.setItem('email', frameResult.result);
                    navigator.clipboard.writeText(frameResult.result);
                    console.log("get -> " + frameResult.result);
                }
            });
    }
}