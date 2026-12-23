// Browsers block this site's code when a page is opened by double-clicking it.
// This small script explains what to do instead of showing a broken page.
if (location.protocol === "file:") {
  document.addEventListener("DOMContentLoaded", function () {
    document.body.innerHTML =
      '<main class="container section"><h1>Please open this site another way</h1>' +
      '<p style="margin-top:16px">Close this page and double-click <strong>START_WEBSITE.bat</strong> in the website folder. ' +
      "You need Node.js on your computer.</p></main>";
  });
}
