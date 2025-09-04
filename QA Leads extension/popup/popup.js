document.querySelectorAll('.column button').forEach(button => {
    button.addEventListener('click', function() {
        const jobName = this.id;
        this.disabled = true;

        // Обработка всех кнопок Page Speed
        if (jobName.endsWith('_PAGE_SPEED_DESKTOP') || jobName.endsWith('_PAGE_SPEED_MOBILE')) {
            handlePageSpeedButton(this, jobName);
            return;
        }

        const contourMap = {
            'VRC': 'prodVRC',
            'VRBS': 'prodVRBS',
            'VRBT': 'prodVRBT',
            'VRBG': 'prodVRBG',
            'Blow': 'prodBlow',
            'ARPorn': 'prodARPorn',
            'Dezyred': 'prodDezyred',
            'Unzip': 'prodApi',
            'VRP_D': 'prod',
            'VRP_T': 'prod',
            'VRP_M': 'prod'
        };
        const contourValue = contourMap[jobName] || jobName;

        const credentials = 'ci_cd:119182145cf614922a750cc348bd364302';
        const base64Credentials = btoa(credentials);

        fetch(`https://qajenkins.vrbangers.com/job/${jobName}/lastBuild/api/json?tree=number,building,result`, {
            method: 'GET',
            headers: {
                'Authorization': `Basic ${base64Credentials}`
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.building) {
                this.textContent = 'The task is active, please wait for completion';
                this.classList.add('loading');

                setTimeout(() => {
                    this.textContent = getButtonDisplayName(jobName);
                    this.classList.remove('loading', 'success', 'active');
                    this.disabled = false;
                }, 10000);
            } else {
                this.textContent = 'Process started';
                this.classList.add('loading');

                let params;
                if (jobName === 'Dezyred' || jobName === 'Unzip') {
                    params = new URLSearchParams({
                        'CONTOUR': contourValue,
                        'DEVICE': 'DESKTOP',
                        'MANAGE_RUNNING': 'true',
                        'NO_BROWSER_NO_SCROLLBAR': 'true',
                        'TEST_CHANNEL_MOD': 'false',
                        'PATH_PAGE_SPEED': 'mainPage',
                        'IS_PREPARED_PAGE_SPEED': 'false',
                        'PROFILE': 'prod-tests'
                    });
                } else if (jobName === 'VRP_D' || jobName === 'VRP_T' || jobName === 'VRP_M') {
                    const deviceMap = {
                        'VRP_D': 'DESKTOP',
                        'VRP_T': 'TABLET',
                        'VRP_M': 'MOBILE'
                    };
                    params = new URLSearchParams({
                        'CONTOUR': contourValue,
                        'DEVICE': deviceMap[jobName],
                        'MANAGE_RUNNING': 'true',
                        'TEST_CHANNEL_MOD': 'false',
                        'PATH_PAGE_SPEED': 'mainPage',
                        'PROFILE': 'prodUF-tests'
                    });
                } else {
                    params = new URLSearchParams({
                        'CONTOUR': contourValue,
                        'DEVICE': 'DESKTOP',
                        'MANAGE_RUNNING': 'true',
                        'NO_BROWSER_NO_SCROLLBAR': 'true',
                        'SEND_REPORT_MOD': 'false',
                        'SCHEDULE_MODE': 'false',
                        'PAGE_SPEED': 'mainPage',
                        'IS_PREPARED_PAGE_SPEED': 'false',
                        'PROFILE': 'all-api'
                    });
                }

                fetch(`https://qajenkins.vrbangers.com/job/${jobName}/buildWithParameters`, {
                    method: 'POST',
                    mode: 'cors',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'Authorization': `Basic ${base64Credentials}`
                    },
                    body: params
                })
                .then(() => {
                    setTimeout(() => {
                        fetch(`https://qajenkins.vrbangers.com/job/${jobName}/lastBuild/api/json?tree=number,building,result`, {
                            method: 'GET',
                            headers: {
                                'Authorization': `Basic ${base64Credentials}`
                            }
                        })
                        .then(response => response.json())
                        .then(verifyData => {
                            if (verifyData.building) {
                                this.textContent = 'The task has been started successfully';
                                this.classList.remove('loading');
                                this.classList.add('success');
                            } else {
                                this.textContent = 'Startup error';
                            }

                            setTimeout(() => {
                                this.textContent = getButtonDisplayName(jobName);
                                this.classList.remove('loading', 'success', 'active');
                                this.disabled = false;
                            }, 10000);
                        });
                    }, 10000);
                })
                .catch(error => {
                    console.error(`Error starting task ${jobName}:`, error);
                    this.textContent = 'Error starting task';
                    setTimeout(() => {
                        this.textContent = getButtonDisplayName(jobName);
                        this.disabled = false;
                    }, 10000);
                });
            }
        })
        .catch(error => {
            console.error(`Error while checking task ${jobName}:`, error);
            this.textContent = 'Communication error';
            setTimeout(() => {
                this.textContent = getButtonDisplayName(jobName);
                this.disabled = false;
            }, 10000);
        });
    });
});

function handlePageSpeedButton(button, jobName) {
    const credentials = 'ci_cd:119182145cf614922a750cc348bd364302';
    const base64Credentials = btoa(credentials);
    
    // Определяем контур и устройство на основе ID кнопки
    const service = jobName.split('_')[0];
    const device = jobName.endsWith('_DESKTOP') ? 'DESKTOP' : 'MOBILE';
    
    const contourMap = {
        'VRC': 'prodVRC',
        'VRBS': 'prodVRBS',
        'VRBT': 'prodVRBT',
        'VRBG': 'prodVRBG',
        'BLOW': 'prodBlow',
        'ARPORN': 'prodARPorn',
        'DEZYRED': 'prodDezyred',
        'UNZIP': 'prodUnzip',
        'VRP': 'prod'
    };
    const contourValue = contourMap[service] || 'prodVRC';

    button.textContent = 'Process started';
    button.classList.add('loading');

    // Формируем параметры запроса
    const params = new URLSearchParams({
        'CONTOUR': contourValue,
        'DEVICE': device,
        'MANAGE_RUNNING': 'true',
        'NO_BROWSER_NO_SCROLLBAR': 'true',
        'PAGE_SPEED': 'mainPage',
        'SOFT_API_CHECK': 'false',
        'ADVANCED_LOG_MODE': 'false'
    });

    // Для Unzip всегда используем api-page-speed-tests
    if (service === 'UNZIP') {
        params.append('P', 'api-page-speed-tests');
    } else {
        params.append('P', 'api-page-speed');
    }

    fetch(`https://qajenkins.vrbangers.com/job/page_speed/buildWithParameters`, {
        method: 'POST',
        mode: 'cors',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Basic ${base64Credentials}`
        },
        body: params
    })
    .then(() => {
        setTimeout(() => {
            fetch(`https://qajenkins.vrbangers.com/job/page_speed/lastBuild/api/json?tree=number,building,result`, {
                method: 'GET',
                headers: {
                    'Authorization': `Basic ${base64Credentials}`
                }
            })
            .then(response => response.json())
            .then(verifyData => {
                if (verifyData.building) {
                    button.textContent = 'Task started successfully';
                    button.classList.remove('loading');
                    button.classList.add('success');
                } else {
                    button.textContent = 'Startup error';
                }

                setTimeout(() => {
                    button.textContent = jobName.split('_').join(' ');
                    button.classList.remove('loading', 'success', 'active');
                    button.disabled = false;
                }, 10000);
            });
        }, 10000);
    })
    .catch(error => {
        console.error(`Error starting task ${jobName}:`, error);
        button.textContent = 'Error starting task';
        setTimeout(() => {
            button.textContent = jobName.split('_').join(' ');
            button.disabled = false;
        }, 10000);
    });
}

function getButtonDisplayName(jobName) {
    const displayNames = {
        'VRP_D': 'VRP Desktop',
        'VRP_T': 'VRP Tablet',
        'VRP_M': 'VRP Mobile',
        'VRC': 'VRC',
        'VRBS': 'VRBS',
        'VRBT': 'VRBT',
        'VRBG': 'VRBG',
        'Blow': 'Blow',
        'ARPorn': 'ARPorn',
        'Dezyred': 'Dezyred',
        'Unzip': 'Unzip',
        'VRC_PAGE_SPEED_DESKTOP': 'VRC PAGE SPEED DESKTOP',
        'VRC_PAGE_SPEED_MOBILE': 'VRC PAGE SPEED MOBILE',
        'VRBS_PAGE_SPEED_DESKTOP': 'VRBS PAGE SPEED DESKTOP',
        'VRBS_PAGE_SPEED_MOBILE': 'VRBS PAGE SPEED MOBILE',
        'VRBT_PAGE_SPEED_DESKTOP': 'VRBT PAGE SPEED DESKTOP',
        'VRBT_PAGE_SPEED_MOBILE': 'VRBT PAGE SPEED MOBILE',
        'VRBG_PAGE_SPEED_DESKTOP': 'VRBG PAGE SPEED DESKTOP',
        'VRBG_PAGE_SPEED_MOBILE': 'VRBG PAGE SPEED MOBILE',
        'BLOW_PAGE_SPEED_DESKTOP': 'BLOW PAGE SPEED DESKTOP',
        'BLOW_PAGE_SPEED_MOBILE': 'BLOW PAGE SPEED MOBILE',
        'ARPORN_PAGE_SPEED_DESKTOP': 'ARPorn PAGE SPEED DESKTOP',
        'ARPORN_PAGE_SPEED_MOBILE': 'ARPorn PAGE SPEED MOBILE',
        'DEZYRED_PAGE_SPEED_DESKTOP': 'DEZYRED PAGE SPEED DESKTOP',
        'DEZYRED_PAGE_SPEED_MOBILE': 'DEZYRED PAGE SPEED MOBILE',
        'UNZIP_PAGE_SPEED_DESKTOP': 'UNZIP PAGE SPEED DESKTOP',
        'UNZIP_PAGE_SPEED_MOBILE': 'UNZIP PAGE SPEED MOBILE',
        'VRP_PAGE_SPEED_DESKTOP': 'VRP PAGE SPEED DESKTOP',
        'VRP_PAGE_SPEED_MOBILE': 'VRP PAGE SPEED MOBILE'
    };
    return displayNames[jobName] || jobName;
}