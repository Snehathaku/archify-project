import { parseArchitecture, renderArchitecture } from "./archify.js";

const samples = {
  threeTier: {
    name: "Three-tier web app",
    components: [
      { id: "user", label: "User" },
      { id: "web", label: "Web Frontend" },
      { id: "api", label: "API Service" },
      { id: "db", label: "Database" },
      { id: "cache", label: "Cache" }
    ],
    connections: [
      { from: "user", to: "web", label: "HTTPS" },
      { from: "web", to: "api", label: "REST" },
      { from: "api", to: "db", label: "SQL" },
      { from: "api", to: "cache", label: "Read/Write" }
    ]
  },
  eventDriven: {
    name: "Event-driven pipeline",
    components: [
      { id: "client", label: "Client App" },
      { id: "ingest", label: "Ingestion Service" },
      { id: "queue", label: "Message Queue" },
      { id: "worker", label: "Worker" },
      { id: "warehouse", label: "Data Warehouse" }
    ],
    connections: [
      { from: "client", to: "ingest", label: "Events" },
      { from: "ingest", to: "queue", label: "Publish" },
      { from: "queue", to: "worker", label: "Consume" },
      { from: "worker", to: "warehouse", label: "Load" }
    ]
  }
};

const sampleSelect = document.getElementById("sampleSelect");
const diagramInput = document.getElementById("diagramInput");
const renderBtn = document.getElementById("renderBtn");
const loadSampleBtn = document.getElementById("loadSampleBtn");
const canvas = document.getElementById("canvas");
const error = document.getElementById("error");
const diagramTitle = document.getElementById("diagramTitle");
const details = document.getElementById("details");

function loadSample() {
  diagramInput.value = JSON.stringify(samples[sampleSelect.value], null, 2);
  error.textContent = "";
}

function renderFromInput() {
  try {
    const model = parseArchitecture(diagramInput.value);
    error.textContent = "";
    renderArchitecture(model, { container: canvas, titleElement: diagramTitle, detailsElement: details });
  } catch (err) {
    error.textContent = err instanceof Error ? err.message : "Failed to render diagram.";
  }
}

loadSample();
renderFromInput();

sampleSelect.addEventListener("change", loadSample);
loadSampleBtn.addEventListener("click", () => {
  loadSample();
  renderFromInput();
});
renderBtn.addEventListener("click", renderFromInput);
