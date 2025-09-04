let donate = document.getElementById("check");
if (donate) {
    donate.addEventListener("click", calculate);
}
function calculate() {
    let sumPrivate = toToken(document.getElementById("donate").value);

    let krug1 = document.getElementById("krug1");
    let krug2 = document.getElementById("krug2");
    let krug3 = document.getElementById("krug3");

    let amount = document.getElementById("amount");

    if(sumPrivate < 16) {
        krug1.innerText = "60";
        krug2.innerText = "90";
        krug3.innerText = "120";
        amount.innerText = "30";
    }

    if(sumPrivate >= 16 && sumPrivate <= 80) {
        let k1 = Math.floor((sumPrivate/100) * 15 );
        let k2 = Math.floor((sumPrivate/100) * 20 );
        let k3 = Math.floor((sumPrivate/100) * 25 );
        let am = Math.floor((sumPrivate/100) * 25 );

        krug1.innerText = toCoin(k1) + "";
        krug2.innerText = toCoin(k2) + "";
        krug3.innerText = toCoin(k3) + "";

        amount.innerText = toCoin(am) + "";
    }

    if(sumPrivate >= 81 && sumPrivate <= 400) {
        let k1 = roundDownToMultiple(Math.floor((sumPrivate/100) * 15 ));
        let k2 = roundDownToMultiple(Math.floor((sumPrivate/100) * 20 ));
        let k3 = roundDownToMultiple(Math.floor((sumPrivate/100) * 25 ));
        let am = Math.floor((sumPrivate/100) * 25 );

        krug1.innerText = toCoin(k1) + "";
        krug2.innerText = toCoin(k2) + "";
        krug3.innerText = toCoin(k3) + "";

        amount.innerText = toCoin(am) + "";
    }

    if(sumPrivate >= 401 ) {
        krug1.innerText = "3000";
        krug2.innerText = "3750";
        krug3.innerText = "4500";

        let am = Math.floor((sumPrivate/100) * 25 );
        amount.innerText = toCoin(am) + "";
    }
}

function toCoin(amount) {
    return amount * 30;
}

function toToken(amount) {
    Number(amount);
    return amount / 30;
}

function roundDownToMultiple(number) {
    return Math.floor(number / 5) * 5;
}
