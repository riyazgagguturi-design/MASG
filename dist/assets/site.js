const navigation = document.querySelector(".navigation");
const services = document.querySelector(".service-menu");
const compact = window.matchMedia("(max-width: 820px)");

function updateNavigation() {
  navigation.open = !compact.matches;
  services.open = false;
}

updateNavigation();
compact.addEventListener("change", updateNavigation);

navigation.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (services.open) {
    services.open = false;
    services.querySelector("summary").focus();
  } else if (compact.matches && navigation.open) {
    navigation.open = false;
    navigation.querySelector("summary").focus();
  }
});

document.addEventListener("click", (event) => {
  if (!services.contains(event.target)) services.open = false;
  if (compact.matches && !navigation.contains(event.target)) navigation.open = false;
});
