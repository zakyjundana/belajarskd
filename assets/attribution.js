(function () {
  try {
    var pattern = /^[A-Za-z0-9._~-]{1,64}$/;
    var data = {};
    var found = false;

    function collect(search) {
      var params = new URLSearchParams(search || "");
      ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (key) {
        if (data[key]) return;
        var value = params.get(key);
        if (value && pattern.test(value.trim())) {
          data[key] = value.trim();
          found = true;
        }
      });
    }

    collect(location.search);
    // The middleware sends anonymous visitors to /account.html?next=<path?query>;
    // campaign parameters travel inside that next target and must survive the hop.
    var next = new URLSearchParams(location.search).get("next");
    if (next) {
      try {
        var target = new URL(next, location.origin);
        collect(target.search);
      } catch (error) { /* malformed next target */ }
    }
    if (!found) return;
    if (localStorage.getItem("bskd.attribution")) return;
    try {
      if (document.referrer) data.referrer_host = new URL(document.referrer).hostname.slice(0, 120);
    } catch (error) { /* ignore malformed referrer */ }
    localStorage.setItem("bskd.attribution", JSON.stringify(data));
  } catch (error) { /* storage unavailable: skip attribution */ }
})();
