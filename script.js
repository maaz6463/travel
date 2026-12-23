const $ = id => document.getElementById(id);

// Data: name, type, icon, price per person per day (PKR)
const places = [
  ["Hunza","mountain","🏔️",9000], ["Skardu","mountain","⛰️",10000],
  ["Istanbul","city","🕌",30000], ["Dubai","city","🏙️",35000],
  ["Maldives","beach","🏝️",55000], ["Phuket","beach","🏖️",28000]
];
const money = n => "PKR " + n.toLocaleString("en-US");

// 1. Destination cards, search and filters
let type = "all";
function showCards() {
  const word = $("search").value.trim().toLowerCase();
  const list = places.filter(p => (type === "all" || p[1] === type) && p[0].toLowerCase().includes(word));
  $("cards").innerHTML = list.map(p => `
    <article class="card">
      <div class="pic ${p[1]}-type">${p[2]}</div>
      <div class="info"><h3>${p[0]}</h3><p>From ${money(p[3])} per day</p>
      <button class="btn" data-place="${p[0]}">Plan trip</button></div>
    </article>`).join("");
  $("empty").hidden = list.length > 0;
}
$("search").addEventListener("input", showCards);
document.querySelectorAll(".filters button").forEach(b => b.onclick = () => {
  document.querySelector(".filters .active").classList.remove("active");
  b.classList.add("active");
  type = b.dataset.type;
  showCards();
});

// 2. Cost calculator
places.forEach(p => $("place").add(new Option(p[0])));
function calculate() {
  const price = places.find(p => p[0] === $("place").value)[3];
  const people = Math.min(20, Math.max(1, Math.floor(+$("people").value) || 1));
  const days = +$("days").value;
  $("dayText").textContent = days + " days";
  $("total").textContent = money(price * people * days);
}
["place","people","days"].forEach(id => $(id).addEventListener("input", calculate));
$("cards").addEventListener("click", e => {
  if (!e.target.dataset.place) return;
  $("place").value = e.target.dataset.place;
  calculate();
  $("calc").scrollIntoView();
});

// 3. Typing animation
let word = 0, letter = 0, step = 1;
function type_() {
  const text = places[word][0];
  letter += step;
  $("typed").textContent = text.slice(0, letter);
  let wait = 130;
  if (letter === text.length) { step = -1; wait = 1400; }
  if (letter === 0) { step = 1; word = (word + 1) % places.length; }
  setTimeout(type_, wait);
}

// 4. Scroll reveal and counters
const watcher = new IntersectionObserver(items => items.forEach(i => {
  if (i.isIntersecting) i.target.classList.add("show");
}), { threshold: 0.1 });
document.querySelectorAll(".reveal").forEach(s => watcher.observe(s));
document.querySelectorAll("[data-count]").forEach(el => {
  let n = 0;
  const end = +el.dataset.count;
  const timer = setInterval(() => {
    n = Math.min(end, n + Math.ceil(end / 60));
    el.textContent = n + "+";
    if (n === end) clearInterval(timer);
  }, 30);
});

// 5. Review slider (sample reviews)
const reviews = ["“Hunza was beautiful and well planned.” Ayesha", "“Easy booking and a great hotel.” Bilal", "“Our family loved Istanbul.” Sara"];
let r = 0;
function nextReview() {
  const box = $("review");
  box.textContent = reviews[r++ % reviews.length];
  box.getAnimations().forEach(a => { a.cancel(); a.play(); });
}
setInterval(nextReview, 4000);

// 6. Booking popup and mobile menu
$("date").min = new Date().toISOString().split("T")[0];
$("form").addEventListener("submit", e => {
  e.preventDefault();
  $("popupText").textContent = "Thank you, " + $("name").value + "!";
  $("popup").hidden = false;
  e.target.reset();
});
$("close").onclick = () => $("popup").hidden = true;
$("menuBtn").onclick = () => $("nav").classList.toggle("open");
$("nav").onclick = () => $("nav").classList.remove("open");

showCards(); calculate(); type_(); nextReview();
