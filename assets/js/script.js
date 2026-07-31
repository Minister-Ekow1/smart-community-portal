/*=========================================
SMART COMMUNITY PORTAL
Main JavaScript
=========================================*/

const body = document.body;
const themeBtn = document.getElementById("themeBtn");

// Load saved theme
if (localStorage.getItem("theme") === "dark") {
    body.classList.add("dark");

    if (themeBtn) {
        themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
}

if (themeBtn) {

    themeBtn.addEventListener("click", () => {

        body.classList.toggle("dark");

        const dark = body.classList.contains("dark");

        localStorage.setItem("theme", dark ? "dark" : "light");

        themeBtn.innerHTML = dark
            ? '<i class="fa-solid fa-sun"></i>'
            : '<i class="fa-solid fa-moon"></i>';

    });

}

const menuBtn = document.getElementById("menuBtn");
const nav = document.querySelector("nav");

if (menuBtn && nav) {

    menuBtn.addEventListener("click", () => {

        nav.classList.toggle("active");

        menuBtn.innerHTML = nav.classList.contains("active")
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';

    });

}

const header = document.querySelector("header");

window.addEventListener("scroll", () => {

    if (!header) return;

    if (window.scrollY > 50) {

        header.style.boxShadow = "0 10px 25px rgba(0,0,0,.15)";

    } else {

        header.style.boxShadow = "";

    }

});

document.querySelectorAll("nav a").forEach(link => {

    link.addEventListener("click", () => {

        if (nav) {

            nav.classList.remove("active");

        }

        if (menuBtn) {

            menuBtn.innerHTML =
                '<i class="fa-solid fa-bars"></i>';

        }

    });

});

const revealElements = document.querySelectorAll(

    ".service-card, .project-card, .event-card, .announcement-item, .stat-card, .contact-card, .faq-item"

);

const reveal = () => {

    const trigger = window.innerHeight * 0.9;

    revealElements.forEach(el => {

        const top = el.getBoundingClientRect().top;

        if (top < trigger) {

            el.style.opacity = 1;

            el.style.transform = "translateY(0)";

        }

    });

};

revealElements.forEach(el => {

    el.style.opacity = 0;

    el.style.transform = "translateY(40px)";

    el.style.transition = ".6s ease";

});

window.addEventListener("scroll", reveal);

window.addEventListener("load", reveal);

document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener("click", function (e) {

        const target = document.querySelector(this.getAttribute("href"));

        if (!target) return;

        e.preventDefault();

        target.scrollIntoView({

            behavior: "smooth"

        });

    });

});

document.querySelectorAll("form").forEach(form => {

    form.addEventListener("submit", function (e) {

        const required = form.querySelectorAll("[required]");

        let valid = true;

        required.forEach(field => {

            if (field.value.trim() === "") {

                valid = false;

                field.style.borderColor = "#D32F2F";

            } else {

                field.style.borderColor = "";

            }

        });

        if (!valid) {

            e.preventDefault();

            alert("Please complete all required fields.");

        }

    });

});

const backTop = document.createElement("button");

backTop.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';

backTop.id = "backTop";

document.body.appendChild(backTop);

backTop.style.cssText = `
position:fixed;
bottom:30px;
right:30px;
width:50px;
height:50px;
border:none;
border-radius:50%;
background:#00695C;
color:#fff;
font-size:18px;
cursor:pointer;
display:none;
box-shadow:0 10px 20px rgba(0,0,0,.2);
z-index:999;
`;

window.addEventListener("scroll", () => {

    if (window.scrollY > 400) {

        backTop.style.display = "block";

    } else {

        backTop.style.display = "none";

    }

});

backTop.addEventListener("click", () => {

    window.scrollTo({

        top:0,

        behavior:"smooth"

    });

});

document.querySelectorAll(".faq-item h3").forEach(title => {

    title.style.cursor = "pointer";

    const answer = title.nextElementSibling;

    if (answer) {

        answer.style.display = "none";

    }

    title.addEventListener("click", () => {

        if (!answer) return;

        answer.style.display =
            answer.style.display === "block"
            ? "none"
            : "block";

    });

});

document.querySelectorAll(".project-card img").forEach(img => {

    img.addEventListener("mouseenter", () => {

        img.style.transform = "scale(1.08)";

    });

    img.addEventListener("mouseleave", () => {

        img.style.transform = "scale(1)";

    });

});

console.log(
    "%cSmart Community Portal Loaded Successfully",
    "color:#00695C;font-size:16px;font-weight:bold;"
);