// PIG TOURNAMENT — licznik odwiedzin, data i płynne przewijanie do kotwic
(function () {
  // licznik odwiedzin (żart, zapisany w przeglądarce)
  var licznik = document.getElementById("licznik");
  var gosc = document.getElementById("gosc");
  try {
    var n = parseInt(localStorage.getItem("pig_licznik") || "0", 10);
    if (!n) n = 1336;
    n += 1;
    localStorage.setItem("pig_licznik", String(n));
    if (licznik) licznik.textContent = ("00000000" + n).slice(-8);
    if (gosc) gosc.textContent = String(n);
  } catch (e) {
    if (licznik) licznik.textContent = "00001337";
  }

  // dzisiejsza data
  var data = document.getElementById("data");
  if (data) {
    try {
      data.textContent = new Date().toLocaleDateString("pl-PL", {
        day: "numeric", month: "long", year: "numeric"
      });
    } catch (e) {
      data.textContent = "22 grudnia 2026";
    }
  }

  // rok w stopce
  var rok = document.getElementById("rok");
  if (rok) rok.textContent = String(new Date().getFullYear());

  // płynne przewijanie do kotwic
  var links = document.querySelectorAll('a[href^="#"]');
  Array.prototype.forEach.call(links, function (a) {
    a.addEventListener("click", function (ev) {
      var id = a.getAttribute("href").slice(1);
      var cel = document.getElementById(id);
      if (cel) {
        ev.preventDefault();
        cel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
})();
