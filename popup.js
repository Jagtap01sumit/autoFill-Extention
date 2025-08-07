chrome.storage.local.get("forms", (result) => {
  const formSelector = document.getElementById("formSelector");
  const forms = result.forms || {};

  Object.keys(forms).forEach((formName) => {
    const option = document.createElement("option");
    option.value = formName;
    option.textContent = formName;
    formSelector.appendChild(option);
  });
});
document.getElementById("addFormDataBtn").addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: "add-new-form" });
  });
});

// Object.entries(formData).forEach(([key, value]) => {
//   const field = document.querySelector(`[name="${key}"]`);
//   if (field) {
//     if (field.tagName === "SELECT") {
//       field.value = value;
//       field.dispatchEvent(new Event("change", { bubbles: true }));
//     } else {
//       field.value = value;
//       field.dispatchEvent(new Event("input", { bubbles: true }));
//     }
//   }
// });

document.getElementById("autofillBtn").addEventListener("click", async () => {
  const selectedForm = document.getElementById("formSelector").value;
  if (!selectedForm) return alert("Please select a form profile.");

  chrome.storage.local.get("forms", async (result) => {
    const testData = result.forms[selectedForm];
    if (!testData) return alert("Form not found.");

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (data) => {
        for (let key in data) {
          const input = document.querySelector(`[name="${key}"]`);
          if (input) {
            input.value = data[key];
            input.dispatchEvent(new Event("input", { bubbles: true }));
          }
        }
      },
      args: [testData],
    });
  });
});

document.getElementById("openEditor").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"],
  });
});
