// Admin page: adds or removes the example shops and designs
import { loadDemoData, findDemoData, clearDemoData } from "../db.js";
import { DEMO_SHOPS, DEMO_DESIGNS } from "../demo-data.js";
import { openPage, askUser, setBusy, toast, plural } from "../ui.js";

openPage("super_admin", async ({ user }, content) => {
  let demo = await findDemoData();
  const draw = () => {
    const loaded = demo.shops.length + demo.designs.length > 0;
    content.innerHTML = `<h1>Demo data</h1>
      <p class="gap">Example shops and designs, so the website and the app have something to show.</p>
      <p class="gap" id="now"><strong>In the database now:</strong> ${plural(demo.shops.length, "example shop")}, ${plural(demo.designs.length, "design")} and ${plural(demo.orders.length, "order")} for those shops.</p>
      <div class="button-row gap"><button class="btn" id="load" ${loaded ? "disabled" : ""}>Load demo data</button>
        <button class="btn btn-outline" id="clear" ${loaded ? "" : "disabled"}>Clear demo data</button></div>
      <p class="muted gap">${loaded ? "To load it again, clear it first." : `This adds ${DEMO_SHOPS.length} shops and ${DEMO_DESIGNS.length} designs.`}</p>`;
    document.getElementById("load").addEventListener("click", (e) => run(e.target, "Loading", () => loadDemoData(user.uid, DEMO_SHOPS, DEMO_DESIGNS), "Demo data loaded"));
    document.getElementById("clear").addEventListener("click", async (e) => {
      demo = await findDemoData().catch(() => demo);        // count again, a customer may have ordered since
      const answer = await askUser({ title: "Clear demo data?", yes: "Clear demo data",
        text: `This deletes ${plural(demo.shops.length, "example shop")}, ${plural(demo.designs.length, "design")} and ${plural(demo.orders.length, "order")} placed with those shops. It cannot be undone. Real shops are not touched.` });
      if (answer === "yes") run(e.target, "Clearing", () => clearDemoData(demo), "Demo data cleared");
    });
  };
  async function run(button, busyText, work, done) {
    setBusy(button, true, busyText);
    try { await work(); demo = await findDemoData(); draw(); toast(done); }
    catch (error) { console.warn(error); setBusy(button, false); toast("That did not work. Please try again.", "error"); }
  }
  draw();
});
