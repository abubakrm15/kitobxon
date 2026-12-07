/* ---------- Yordamchi funksiyalar ---------- */

function saqla(kalit, qiymat) {
    try {
        localStorage.setItem(kalit, JSON.stringify(qiymat));
    } catch (xato) { /* localStorage mavjud emas */ }
}

function oqi(kalit, boshlangich) {
    try {
        const qiymat = JSON.parse(localStorage.getItem(kalit));
        return qiymat === null ? boshlangich : qiymat;
    } catch (xato) {
        return boshlangich;
    }
}

function narxFormat(son) {
    return son.toLocaleString("ru-RU").replace(/ /g, " ") + " so'm";
}

/* ---------- Xabarnoma (toast) ---------- */

const toastBox = document.getElementById("toastBox");

function xabar(matn) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = matn;
    toastBox.appendChild(toast);

    setTimeout(function () {
        toast.classList.add("toast-chiqish");
        setTimeout(function () {
            toast.remove();
        }, 300);
    }, 2400);
}

/* ---------- Mavzu (kun / tun) ---------- */

const themeBtn = document.getElementById("mavzuBtn");

if (localStorage.getItem("mavzu") === "tun") {
    document.body.classList.add("tun");
}

themeBtn.addEventListener("click", function () {
    document.body.classList.toggle("tun");

    if (document.body.classList.contains("tun")) {
        localStorage.setItem("mavzu", "tun");
    } else {
        localStorage.setItem("mavzu", "kun");
    }
});

/* ---------- Sarlavha: scroll soyasi va faol menyu ---------- */

const header = document.getElementById("shapka");
const navLinks = document.querySelectorAll(".menyu-link");
const sections = Array.from(navLinks).map(function (link) {
    return document.querySelector(link.getAttribute("href"));
});

function skrollHolati() {
    header.classList.toggle("shapka-soya", window.scrollY > 10);

    let joriy = 0;
    sections.forEach(function (section, index) {
        if (section && section.getBoundingClientRect().top <= 140) {
            joriy = index;
        }
    });

    navLinks.forEach(function (link, index) {
        link.classList.toggle("menyu-faol", index === joriy);
    });
}

window.addEventListener("scroll", skrollHolati, { passive: true });
skrollHolati();

/* ---------- Kitoblarni books.json dan yuklash ---------- */

const kitoblarIch = document.getElementById("kitoblarIch");
const sevimliIkon =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">' +
    '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/></svg>';

function matnTozala(matn) {
    const el = document.createElement("div");
    el.textContent = matn;
    return el.innerHTML.replace(/"/g, "&quot;");
}

function kitobKartasi(k) {
    const yulduz = "★".repeat(k.baho) + "☆".repeat(5 - k.baho);
    const teg = k.teg
        ? '<span class="teg' + (k.teg.tur === "bestseller" ? "" : " teg-" + k.teg.tur) + '">' + matnTozala(k.teg.matn) + "</span>"
        : "";
    const eski = k.eskiNarx ? '<span class="narx-eski">' + k.eskiNarx.toLocaleString("ru-RU").replace(/ /g, " ") + "</span>" : "";

    return (
        '<article class="kitob" data-id="' + k.id + '" data-tur="' + matnTozala(k.tur) + '">' +
            '<div class="kitob-rasm">' + teg +
                '<button class="like" data-id="' + k.id + '" aria-label="Sevimlilarga qo\'shish">' + sevimliIkon + "</button>" +
                '<img src="' + matnTozala(k.rasm) + '" alt="' + matnTozala(k.nom) + '" class="muqova" loading="lazy">' +
            "</div>" +
            '<div class="kitob-ich">' +
                '<div class="baho" data-baho="' + k.baho + '">' + yulduz + ' <span class="baho-son">(' + k.sharhlar + ")</span></div>" +
                '<h3 class="kitob-nom">' + matnTozala(k.nom) + "</h3>" +
                '<p class="kitob-muallif">' + matnTozala(k.muallif) + "</p>" +
                '<div class="kitob-past">' +
                    '<div class="narx"><span class="narx-hozir">' + narxFormat(k.narx) + "</span>" + eski + "</div>" +
                    '<button class="savat-btn" data-id="' + k.id + '" aria-label="Savatga qo\'shish">+</button>' +
                "</div>" +
            "</div>" +
        "</article>"
    );
}

try {
    const javob = await fetch("books.json");

    if (!javob.ok) {
        throw new Error("books.json topilmadi");
    }

    const malumot = await javob.json();
    kitoblarIch.innerHTML = malumot.kitoblar.map(kitobKartasi).join("");
} catch (xato) {
    kitoblarIch.innerHTML =
        '<p class="yuklanmoqda">Kitoblarni yuklab bo\'lmadi. Saytni server orqali oching (masalan, Live Server).</p>';
}

/* ---------- Kitoblar ro'yxati: filtr + qidiruv ---------- */

const tabButtons = document.querySelectorAll(".tab");
const books = document.querySelectorAll(".kitob");
const categoryCards = document.querySelectorAll(".tur");
const searchForm = document.getElementById("qidiruvForma");
const searchInput = document.getElementById("qidiruvInput");
const emptyState = document.getElementById("bosh-natija");

let joriyFiltr = "hammasi";
let qidiruvMatni = "";

function kitoblarniKorsat() {
    let korinadigan = 0;

    books.forEach(function (book) {
        const nom = book.querySelector(".kitob-nom").textContent.toLowerCase();
        const muallif = book.querySelector(".kitob-muallif").textContent.toLowerCase();

        const turMos = joriyFiltr === "hammasi" || book.dataset.tur === joriyFiltr;
        const qidiruvMos = nom.includes(qidiruvMatni) || muallif.includes(qidiruvMatni);
        const korinsin = turMos && qidiruvMos;

        book.classList.toggle("yashirin", !korinsin);
        if (korinsin) {
            korinadigan++;
        }
    });

    emptyState.classList.toggle("bosh-natija-korinadi", korinadigan === 0);
}

function filtrniTanla(filtr) {
    joriyFiltr = filtr;

    tabButtons.forEach(function (tab) {
        tab.classList.toggle("tab-faol", tab.dataset.filtr === filtr);
    });

    kitoblarniKorsat();
}

tabButtons.forEach(function (tab) {
    tab.addEventListener("click", function () {
        filtrniTanla(tab.dataset.filtr);
    });
});

categoryCards.forEach(function (card) {
    card.addEventListener("click", function () {
        const tur = card.dataset.tur;
        const tabBor = Array.from(tabButtons).some(function (tab) {
            return tab.dataset.filtr === tur;
        });

        // Tabda yo'q kategoriya (tarix, ilmiy) uchun hammasi ko'rsatiladi
        filtrniTanla(tabBor ? tur : "hammasi");

        if (!tabBor) {
            xabar("Bu kategoriya tez orada to'ldiriladi");
        }
    });
});

searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    document.getElementById("kitoblar").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", function () {
    qidiruvMatni = searchInput.value.trim().toLowerCase();
    kitoblarniKorsat();
});

document.getElementById("hammasi").addEventListener("click", function () {
    searchInput.value = "";
    qidiruvMatni = "";
    filtrniTanla("hammasi");
});

document.getElementById("tozalash").addEventListener("click", function () {
    searchInput.value = "";
    qidiruvMatni = "";
    filtrniTanla("hammasi");
});

/* ---------- Fikrlar lentasi ---------- */

const reviewsList = document.getElementById("fikrLenta");
const reviews = reviewsList.querySelectorAll(".fikr");

reviews.forEach(function (review) {
    const copy = review.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    reviewsList.appendChild(copy);
});

/* ---------- Sevimlilar ---------- */

const wishButtons = document.querySelectorAll(".like");
const wishlistCount = document.getElementById("likeSon");
let wishlist = oqi("sevimlilar", []);

function sevimlilarniYangila() {
    wishlistCount.textContent = wishlist.length;

    wishButtons.forEach(function (button) {
        button.classList.toggle("like-faol", wishlist.includes(button.dataset.id));
    });

    saqla("sevimlilar", wishlist);
}

wishButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const id = button.dataset.id;
        const nom = button.closest(".kitob").querySelector(".kitob-nom").textContent;

        if (wishlist.includes(id)) {
            wishlist = wishlist.filter(function (item) {
                return item !== id;
            });
            xabar("«" + nom + "» sevimlilardan olib tashlandi");
        } else {
            wishlist.push(id);
            xabar("«" + nom + "» sevimlilarga qo'shildi");
        }

        sevimlilarniYangila();
    });
});

/* ---------- Savat ---------- */

const addButtons = document.querySelectorAll(".savat-btn");
const cartCount = document.getElementById("savatSon");
const cartBtn = document.getElementById("savatBtn");
const drawer = document.getElementById("savatPanel");
const overlay = document.getElementById("qoplama");
const cartItems = document.getElementById("savatRoyxat");
const cartTotalEl = document.getElementById("savatJami");
const cartEmpty = document.getElementById("savatBosh");
const cartFooter = document.getElementById("savatPast");

// Kitob ma'lumotlarini sahifadan o'qib olamiz
const katalog = {};

books.forEach(function (book) {
    const narxMatn = book.querySelector(".narx-hozir").textContent;

    katalog[book.dataset.id] = {
        id: book.dataset.id,
        nom: book.querySelector(".kitob-nom").textContent,
        muallif: book.querySelector(".kitob-muallif").textContent,
        rasm: book.querySelector(".muqova").getAttribute("src"),
        narx: parseInt(narxMatn.replace(/\D/g, ""), 10)
    };
});

// savat: { kitobId: soni }
let savat = oqi("savat", {});

Object.keys(savat).forEach(function (id) {
    if (!katalog[id]) {
        delete savat[id];
    }
});

function savatniChiz() {
    const idlar = Object.keys(savat);
    let jami = 0;
    let son = 0;

    cartItems.innerHTML = "";

    idlar.forEach(function (id) {
        const kitob = katalog[id];
        const miqdor = savat[id];
        jami += kitob.narx * miqdor;
        son += miqdor;

        const qator = document.createElement("li");
        qator.className = "savat-element";
        qator.innerHTML =
            '<img class="savat-rasm" src="' + kitob.rasm + '" alt="">' +
            '<div class="savat-malumot">' +
                '<h4 class="savat-nom"></h4>' +
                '<p class="savat-muallif"></p>' +
                '<div class="savat-qator">' +
                    '<div class="miqdor">' +
                        '<button type="button" data-amal="kam" aria-label="Kamaytirish">−</button>' +
                        '<span>' + miqdor + '</span>' +
                        '<button type="button" data-amal="kop" aria-label="Ko\'paytirish">+</button>' +
                    '</div>' +
                    '<strong class="savat-narx">' + narxFormat(kitob.narx * miqdor) + '</strong>' +
                '</div>' +
            '</div>' +
            '<button type="button" class="savat-ochir" data-amal="ochir" aria-label="O\'chirish">&times;</button>';

        qator.querySelector(".savat-nom").textContent = kitob.nom;
        qator.querySelector(".savat-muallif").textContent = kitob.muallif;
        qator.dataset.id = id;
        cartItems.appendChild(qator);
    });

    cartCount.textContent = son;
    cartTotalEl.textContent = narxFormat(jami);
    cartEmpty.hidden = idlar.length > 0;
    cartFooter.hidden = idlar.length === 0;

    addButtons.forEach(function (button) {
        button.classList.toggle("savat-btn-faol", Boolean(savat[button.dataset.id]));
    });

    saqla("savat", savat);
}

function savatniOch() {
    drawer.classList.add("savat-ochiq");
    overlay.classList.add("qoplama-ochiq");
    document.body.classList.add("qulf");
}

function savatniYop() {
    drawer.classList.remove("savat-ochiq");
    overlay.classList.remove("qoplama-ochiq");
    document.body.classList.remove("qulf");
}

addButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const id = button.dataset.id;
        savat[id] = (savat[id] || 0) + 1;
        savatniChiz();
        xabar("«" + katalog[id].nom + "» savatga qo'shildi");
    });
});

cartItems.addEventListener("click", function (event) {
    const amal = event.target.closest("[data-amal]");
    if (!amal) {
        return;
    }

    const id = amal.closest(".savat-element").dataset.id;

    if (amal.dataset.amal === "kop") {
        savat[id]++;
    } else if (amal.dataset.amal === "kam") {
        savat[id]--;
        if (savat[id] <= 0) {
            delete savat[id];
        }
    } else {
        delete savat[id];
    }

    savatniChiz();
});

cartBtn.addEventListener("click", savatniOch);
overlay.addEventListener("click", savatniYop);
document.getElementById("savatYopish").addEventListener("click", savatniYop);

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        savatniYop();
    }
});

document.getElementById("buyurtmaBtn").addEventListener("click", function () {
    savat = {};
    savatniChiz();
    savatniYop();
    xabar("Buyurtmangiz qabul qilindi! Tez orada aloqaga chiqamiz.");
});

document.getElementById("savatTozalash").addEventListener("click", function () {
    savat = {};
    savatniChiz();
});

sevimlilarniYangila();
savatniChiz();
kitoblarniKorsat();

/* ---------- Aksiya taymeri ---------- */

const taymerKun = document.getElementById("kun");
const taymerSoat = document.getElementById("soat");
const taymerDaqiqa = document.getElementById("daqiqa");
const taymerSoniya = document.getElementById("soniya");

// Aksiya tugash vaqti brauzerda saqlanadi, tugasa yangi hafta boshlanadi
const HAFTA = 7 * 24 * 60 * 60 * 1000;
let tugash = oqi("aksiyaTugash", 0);

if (tugash < Date.now()) {
    tugash = Date.now() + 3 * 24 * 60 * 60 * 1000 + 12 * 60 * 60 * 1000;
    saqla("aksiyaTugash", tugash);
}

function ikki(son) {
    return String(son).padStart(2, "0");
}

function taymerniYangila() {
    let qoldi = tugash - Date.now();

    if (qoldi <= 0) {
        tugash = Date.now() + HAFTA;
        saqla("aksiyaTugash", tugash);
        qoldi = HAFTA;
    }

    const jamiSoniya = Math.floor(qoldi / 1000);

    taymerKun.textContent = ikki(Math.floor(jamiSoniya / 86400));
    taymerSoat.textContent = ikki(Math.floor((jamiSoniya % 86400) / 3600));
    taymerDaqiqa.textContent = ikki(Math.floor((jamiSoniya % 3600) / 60));
    taymerSoniya.textContent = ikki(jamiSoniya % 60);
}

taymerniYangila();
setInterval(taymerniYangila, 1000);

/* ---------- Obuna formasi ---------- */

document.getElementById("obunaForma").addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("obunaEmail");
    xabar("Rahmat! " + email.value + " manzilingizga chegirma kodi yuborildi.");
    email.value = "";
});

/* ---------- Yuqoriga tugmasi ---------- */

document.getElementById("tepaga").addEventListener("click", function (event) {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- Bo'limlar paydo bo'lishi ---------- */

const animBlocks = document.querySelectorAll(".bolim-bosh, .tur, .kitob, .muallif, .afzallik, .aksiya-ich, .obuna-quti");

if ("IntersectionObserver" in window) {
    const kuzatuvchi = new IntersectionObserver(function (yozuvlar) {
        yozuvlar.forEach(function (yozuv) {
            if (yozuv.isIntersecting) {
                yozuv.target.classList.add("korindi");
                kuzatuvchi.unobserve(yozuv.target);
            }
        });
    }, { threshold: 0.12 });

    animBlocks.forEach(function (blok) {
        blok.classList.add("paydo");
        kuzatuvchi.observe(blok);
    });
}
