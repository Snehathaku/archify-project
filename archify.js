function asObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function parseArchitecture(input) {
  const model = JSON.parse(input);
  validateArchitecture(model);
  return model;
}

export function validateArchitecture(model) {
  if (!asObject(model)) {
    throw new Error("Architecture must be a JSON object.");
  }

  if (!Array.isArray(model.components) || model.components.length === 0) {
    throw new Error("Architecture requires a non-empty components array.");
  }

  if (!Array.isArray(model.connections)) {
    throw new Error("Architecture requires a connections array.");
  }

  const ids = new Set();
  for (const component of model.components) {
    if (!asObject(component) || typeof component.id !== "string" || component.id.trim() === "") {
      throw new Error("Each component needs a non-empty string id.");
    }
    if (ids.has(component.id)) {
      throw new Error(`Duplicate component id: ${component.id}`);
    }
    ids.add(component.id);
  }

  for (const connection of model.connections) {
    if (
      !asObject(connection) ||
      typeof connection.from !== "string" ||
      typeof connection.to !== "string"
    ) {
      throw new Error("Each connection needs string from/to fields.");
    }
    if (!ids.has(connection.from) || !ids.has(connection.to)) {
      throw new Error(`Connection references unknown component: ${connection.from} -> ${connection.to}`);
    }
  }
}

function polarLayout(model, width, height) {
  const radius = Math.min(width, height) * 0.34;
  const centerX = width / 2;
  const centerY = height / 2;
  const map = new Map();
  model.components.forEach((component, index) => {
    const angle = (2 * Math.PI * index) / model.components.length - Math.PI / 2;
    map.set(component.id, {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle)
    });
  });
  return map;
}

export function renderArchitecture(model, options) {
  const { container, titleElement, detailsElement } = options;
  const width = 980;
  const height = 560;
  const nodeWidth = 150;
  const nodeHeight = 54;
  const positions = polarLayout(model, width, height);
  const ns = "http://www.w3.org/2000/svg";

  container.innerHTML = "";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "560");

  const defs = document.createElementNS(ns, "defs");
  defs.innerHTML =
    '<marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#6b7280"></path></marker>';
  svg.appendChild(defs);

  const edgeElements = [];
  const edgeByNode = new Map();
  const registerNodeEdge = (nodeId, edge) => {
    const list = edgeByNode.get(nodeId) ?? [];
    list.push(edge);
    edgeByNode.set(nodeId, list);
  };

  model.connections.forEach((connection) => {
    const source = positions.get(connection.from);
    const target = positions.get(connection.to);
    const line = document.createElementNS(ns, "line");
    line.classList.add("edge");
    line.setAttribute("x1", `${source.x}`);
    line.setAttribute("y1", `${source.y}`);
    line.setAttribute("x2", `${target.x}`);
    line.setAttribute("y2", `${target.y}`);
    svg.appendChild(line);
    edgeElements.push(line);
    registerNodeEdge(connection.from, line);
    registerNodeEdge(connection.to, line);

    if (connection.label) {
      const text = document.createElementNS(ns, "text");
      text.setAttribute("x", `${(source.x + target.x) / 2}`);
      text.setAttribute("y", `${(source.y + target.y) / 2 - 7}`);
      text.setAttribute("font-size", "12");
      text.setAttribute("text-anchor", "middle");
      text.textContent = connection.label;
      svg.appendChild(text);
    }
  });

  model.components.forEach((component) => {
    const point = positions.get(component.id);
    const group = document.createElementNS(ns, "g");
    const rect = document.createElementNS(ns, "rect");
    rect.classList.add("node");
    rect.setAttribute("x", `${point.x - nodeWidth / 2}`);
    rect.setAttribute("y", `${point.y - nodeHeight / 2}`);
    rect.setAttribute("width", `${nodeWidth}`);
    rect.setAttribute("height", `${nodeHeight}`);
    rect.setAttribute("rx", "10");
    rect.setAttribute("ry", "10");

    const label = document.createElementNS(ns, "text");
    label.setAttribute("x", `${point.x}`);
    label.setAttribute("y", `${point.y}`);
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("dominant-baseline", "middle");
    label.setAttribute("font-size", "13");
    label.textContent = component.label ?? component.id;

    group.appendChild(rect);
    group.appendChild(label);
    group.addEventListener("click", () => {
      for (const element of container.querySelectorAll(".node.active")) {
        element.classList.remove("active");
      }
      for (const edge of edgeElements) {
        edge.classList.remove("active");
      }
      rect.classList.add("active");
      for (const edge of edgeByNode.get(component.id) ?? []) {
        edge.classList.add("active");
      }
      const links = model.connections
        .filter((c) => c.from === component.id || c.to === component.id)
        .map((c) => `${c.from} → ${c.to}${c.label ? ` (${c.label})` : ""}`);
      detailsElement.textContent = links.length
        ? `${component.label ?? component.id}: ${links.join(", ")}`
        : `${component.label ?? component.id}: no connected links`;
    });

    svg.appendChild(group);
  });

  titleElement.textContent = model.name ? `Architecture diagram: ${model.name}` : "Architecture diagram";
  detailsElement.textContent = "Select a component to view connected links.";
  container.appendChild(svg);
}
