import { appTitle, bootStatusLabel } from "./app";

const root = document.querySelector<HTMLDivElement>("#app");
if (root) {
  const heading = document.createElement("h1");
  heading.textContent = appTitle;
  const status = document.createElement("p");
  status.id = "status";
  status.textContent = bootStatusLabel("idle");
  root.append(heading, status);
}
