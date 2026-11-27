const button = document.getElementById("generate");
const status = document.getElementById("status");
const filesOutput = document.getElementById("files");
const preview = document.getElementById("preview");
button.addEventListener("click", async () => {
  const idea = document.getElementById("idea").value.trim();
  if (!idea) { status.textContent = "Describe your app first."; return; }
  button.disabled = true;
  status.textContent = "Generating...";
  try {
    const response = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idea })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Generation failed.");
    filesOutput.textContent = data.files.map(file => file.path + "\n" + file.content).join("\n\n---\n\n");
    const html = data.files.find(file => file.path === "index.html");
    if (html) preview.srcdoc = html.content;
    status.textContent = "Generated " + data.files.length + " file(s). Review before using them.";
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
