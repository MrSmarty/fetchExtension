const methodVal = document.getElementById("method");
const bodyVal = document.getElementById("json");
const urlInput = document.getElementById("page");
const headersContainer = document.getElementById("headersContainer");
const addHeaderBtn = document.getElementById("addHeaderBtn");

document.addEventListener("DOMContentLoaded", function () {
  load();

  const fetchButton = document.getElementById("fetchButton");
  fetchButton.addEventListener("click", f);

  const URLButton = document.getElementById("resetURLButton");
  URLButton.addEventListener("click", resetURL);

  const prettifyButton = document.getElementById("prettifyButton");
  prettifyButton.addEventListener("click", prettify);

  addHeaderBtn.addEventListener("click", () => {
    addHeaderRow();
  });

  document.querySelectorAll("#commonHeaders li").forEach((li) => {
    li.style.cursor = "pointer";
    li.addEventListener("click", () => {
      addHeaderRow(li.textContent, "");
    });
  });
});

function resetURL() {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    const activeTab = tabs[0];
    document.getElementById("page").value = new URL(activeTab.url);
  });
}

function addHeaderRow(key = "", value = "") {
  const row = document.createElement("div");
  row.className = "header-row";

  const keyInput = document.createElement("input");
  keyInput.placeholder = "Header name";
  keyInput.value = key;
  keyInput.id = "headerKey";

  const valueInput = document.createElement("input");
  valueInput.placeholder = "Header value";
  valueInput.value = value;
  valueInput.id = "headerValue";

  const removeBtn = document.createElement("button");
  removeBtn.textContent = "x";
  removeBtn.addEventListener("click", () => row.remove());

  row.append(keyInput, valueInput, removeBtn);
  headersContainer.appendChild(row);
}

function getHeadersFromUI() {
  const headers = {};

  document.querySelectorAll(".header-row").forEach((row) => {
    const [keyInput, valueInput] = row.querySelectorAll("input");

    const key = keyInput.value.trim();
    const value = valueInput.value.trim();

    if (key && value) {
      headers[key] = value;
    }
  });

  return headers;
}

async function f() {
  prettify();
  console.log(urlInput.value);

  const body = bodyVal.value.trim();
  const method = methodVal.value;

  const options = { method };

  if (method !== "GET" && body && body !== "{}") {
    options.body = body;
    // if (!options.headers["Content-Type"]) {
    //   options.headers["Content-Type"] = "application/json";
    // }
  }

  try {
    const response = await fetch(urlInput.value, options);
    const text = await response.text();

    console.log("Fetched data:", text);

    document.getElementById("data").value = text.trim();
    document.getElementById(
      "response"
    ).value = `Status: ${response.status} ${response.statusText}`;
  } catch (error) {
    console.error("Error fetching data:", error);
    document.getElementById("response").value = error.toString();
  }

  store();
}

function prettify() {
  var ugly = document.getElementById("json").value;
  if (ugly.trim() === "") {
    return;
  }
  var obj = JSON.parse(ugly);
  var pretty = JSON.stringify(obj, undefined, 4);
  document.getElementById("json").value = pretty;
}

function store() {
  chrome.storage.local.set({
    method: methodVal.value,
    body: bodyVal.value,
    page: urlInput.value,
  });
}

function load() {
  chrome.storage.local.get(["method", "body", "page"], function (result) {
    console.log("Loaded settings:", result);
    document.getElementById("method").value = result.method || "GET";
    document.getElementById("json").value = result.body || "{}";
    document.getElementById("page").value = result.page || "";
  });
}
