for (const demo of document.querySelectorAll("[data-replay]")) {
  const steps = Array.from(demo.querySelectorAll(".journal-steps li"));
  const controls = document.createElement("div");
  controls.className = "journal-controls";
  const previous = document.createElement("button");
  const next = document.createElement("button");
  const progress = document.createElement("output");
  for (const [button, label] of [[previous, "Previous"], [next, "Next"]]) {
    button.className = "button";
    button.type = "button";
    button.textContent = label;
  }
  let current = 0;
  function showStep(index) {
    current = Math.max(0, Math.min(steps.length - 1, index));
    steps.forEach((step, i) => { step.hidden = i !== current; });
    previous.setAttribute("aria-disabled", String(current === 0));
    next.setAttribute("aria-disabled", String(current === steps.length - 1));
    progress.textContent = `Step ${current + 1} of ${steps.length}`;
  }
  previous.addEventListener("click", () => showStep(current - 1));
  next.addEventListener("click", () => showStep(current + 1));
  controls.append(previous, progress, next);
  demo.append(controls);
  showStep(0);
}


if ("IntersectionObserver" in window) { const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle("flow-in-view",e.isIntersecting)),{threshold:.35}); document.querySelectorAll(".case-flow").forEach(e=>observer.observe(e)); }
const disconnect=document.getElementById("lab-disconnect"); if(disconnect){
  const get=id=>document.getElementById(id), ball=get("lab-ball"), reconnect=get("lab-reconnect"), reset=get("lab-reset"), log=get("lab-log"); let server=10,client=10,connected=true;
  function render(message){get("lab-server").textContent=server;get("lab-client").textContent=client;get("lab-missed").textContent=server-client;disconnect.disabled=!connected;reconnect.disabled=connected;log.textContent=message;}
  disconnect.addEventListener("click",()=>{connected=false;render("Fan disconnected at "+client+". The server keeps committing balls.");});
  ball.addEventListener("click",()=>{server++;if(connected)client=server;render("Committed ball "+server+(connected?"; delivered live.":"; saved for replay."));});
  reconnect.addEventListener("click",()=>{let from=client+1,missed=server-client;client=server;connected=true;render(missed?"Replayed "+missed+" committed events in order ("+from+"–"+server+"). Live stream resumed.":"No missed events. Live stream resumed.");});
  reset.addEventListener("click",()=>{server=client=10;connected=true;render("Connected. Both cursors are at 10.");});
}
