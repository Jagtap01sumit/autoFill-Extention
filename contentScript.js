chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "add-new-form") {
    showFormSaveUI();
  }
});

function showFormSaveUI() {
  if (document.getElementById("formSaverUI")) return;

  const container = document.createElement("div");
  container.id = "formSaverUI";
  container.style.position = "fixed";
  container.style.top = "20px";
  container.style.right = "20px";
  container.style.background = "white";
  container.style.border = "1px solid #ccc";
  container.style.padding = "15px";
  container.style.zIndex = 999999;
  container.style.width = "300px";
  container.style.boxShadow = "0 0 10px rgba(0,0,0,0.2)";
  container.style.borderRadius = "8px";

  container.innerHTML = `
    <h4>📝 Save Form Profile</h4>
    <input type="text" id="profileName" placeholder="Enter profile name" style="width: 100%; padding: 5px;" />
    <div id="fieldsContainer" style="max-height: 200px; overflow-y: auto; margin-top: 10px;"></div>
    <button id="addFieldBtn" style="margin-top: 10px; width: 100%;">➕ Add Field</button>
    <button id="saveFormBtn" style="margin-top: 10px; width: 100%;">💾 Save</button>
    <button id="closeFormBtn" style="margin-top: 10px; width: 100%;">❌ Close</button>
  `;

  document.body.appendChild(container);

  const fieldsContainer = container.querySelector("#fieldsContainer");

  const addField = (name = "", value = "") => {
    const div = document.createElement("div");
    div.style.display = "flex";
    div.style.marginBottom = "5px";

    div.innerHTML = `
      <input type="text" placeholder="Field name" value="${name}" style="flex: 1; padding: 4px;" />
      <input type="text" placeholder="Value" value="${value}" style="flex: 1; padding: 4px; margin-left: 5px;" />
    `;

    fieldsContainer.appendChild(div);
  };

  container.querySelector("#addFieldBtn").addEventListener("click", () => {
    addField();
  });

  container.querySelector("#saveFormBtn").addEventListener("click", () => {
    const profileName = container.querySelector("#profileName").value.trim();
    if (!profileName) return alert("Please enter a profile name");

    const inputs = fieldsContainer.querySelectorAll("div");
    const data = {};

    inputs.forEach((div) => {
      const [nameInput, valueInput] = div.querySelectorAll("input");
      const key = nameInput.value.trim();
      const val = valueInput.value.trim();
      if (key) data[key] = val;
    });

    chrome.storage.local.get("forms", (result) => {
      const forms = result.forms || {};
      forms[profileName] = data;
      chrome.storage.local.set({ forms }, () => {
        alert("Form profile saved!");
        container.remove();
      });
    });
  });

  container.querySelector("#closeFormBtn").addEventListener("click", () => {
    container.remove();
  });
}
