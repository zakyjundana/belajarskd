(function () {
  try {
    var params = new URLSearchParams(location.search);
    var pattern = /^[A-Za-z0-9._~-]{1,64}$/;
    var data = {};
    var found = false;
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (key) {
      var value = params.get(key);
      if (value && pattern.test(value.trim())) {
        data[key] = value.trim();
        found = true;
      }
    });
    if (!found) return;
    if (localStorage.getItem("bskd.attribution")) return;
    try {
      if (document.referrer) data.referrer_host = new URL(document.referrer).hostname.slice(0, 120);
    } catch (error) { /* ignore malformed referrer */ }
    localStorage.setItem("bskd.attribution", JSON.stringify(data));
  } catch (error) { /* storage unavailable: skip attribution */ }
})();
