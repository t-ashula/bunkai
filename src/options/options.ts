const ttlInput = document.getElementById("ttl") as HTMLInputElement;
const status = document.getElementById("status")!;

chrome.storage.local.get(["opt:ttlMinutes"]).then((v) => {
  const minutes = Number(v["opt:ttlMinutes"]) || 1440;
  ttlInput.value = String(minutes);
});

document.getElementById("save")!.addEventListener("click", async () => {
  const minutes = Math.max(1, Number(ttlInput.value) || 1440);
  await chrome.storage.local.set({ "opt:ttlMinutes": minutes });
  status.textContent = "Saved.";
  setTimeout(() => (status.textContent = ""), 1500);
});
