if (document.getElementById("form-editor")) {
  alert("Form editor is already open.");
  return;
}

const editor = document.createElement("div");
editor.id = "form-editor";
editor.style = `
  position: fixed;
  bottom: 10px;
  right: 10px;
  background: white;
  border: 1px solid gray;
  padding: 10px;
  z-index: 99999;
  width: 300px;
  max-height: 400px;
  overflow: auto;
  box-shadow: 0 2px 10px rgba(0,0,0,0.3);
`;

editor.innerHTML = `
  <h4>📝 Create Form Profile</h4>
  <div id="fields"></div>
  <button id="addField">Add Field</button>
  <input type="text" id="formName" placeholder="Form Name" style="width:100%; margin-top:10px;" />
  <button id="saveProfile" style="margin-top:10px;">Save</button>
  <button id="closeEditor" style="margin-top:10px;">Close</button>
`;

document.body.appendChild(editor);

const fieldsDiv = document.getElementById("fields");

function addFieldRow(name = "", value = "") {
  const row = document.createElement("div");
  row.style = "margin-bottom: 5px;";
  row.innerHTML = `
    <input placeholder="field name" value="${name}" style="width: 45%;" />
    <input placeholder="value" value="${value}" style="width: 45%;" />
    <button style="width: 10%;">❌</button>
  `;
  row.querySelector("button").onclick = () => row.remove();
  fieldsDiv.appendChild(row);
}

document.getElementById("addField").onclick = () => addFieldRow();

document.getElementById("saveProfile").onclick = () => {
  const rows = fieldsDiv.querySelectorAll("div");
  const formName = document.getElementById("formName").value.trim();

  if (!formName) return alert("Enter a form name!");

  const data = {};
  rows.forEach((row) => {
    const inputs = row.querySelectorAll("input");
    const key = inputs[0].value.trim();
    const val = inputs[1].value.trim();
    if (key) data[key] = val;
  });

  chrome.storage.local.get("forms", (result) => {
    const forms = result.forms || {};
    forms[formName] = data;
    chrome.storage.local.set({ forms }, () => {
      alert("✅ Saved as: " + formName);
    });
  });
};

document.getElementById("closeEditor").onclick = () => editor.remove();

// Add default first row
addFieldRow();
document.addEventListener("DOMContentLoaded", () => {
  const formSelector = document.getElementById("formSelector");

  // Load saved form names into dropdown
  chrome.storage.local.get("forms", (result) => {
    const forms = result.forms || {};
    Object.keys(forms).forEach((name) => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      formSelector.appendChild(option);
    });
  });

  // Autofill selected form
  document.getElementById("autofillBtn").addEventListener("click", () => {
    const selectedForm = formSelector.value;
    if (!selectedForm) return alert("Please select a form profile");

    chrome.storage.local.get("forms", (result) => {
      const formData = result.forms[selectedForm];
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: "autofill",
          data: formData,
        });
      });
    });
  });

  // Trigger form data UI on the page
  document.getElementById("addFormDataBtn").addEventListener("click", () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, { action: "add-new-form" });
    });
  });
});
