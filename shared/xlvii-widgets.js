(() => {
  const CFG = window.XLVII_CONFIG || { prices: {}, founding: {}, email: "business@fortyseven.co.za" };

  const currencyPromise = (async () => {
    try {
      const params = new URLSearchParams(location.search);
      const override = (params.get("currency") || "").toUpperCase();
      if (override === "ZAR" || override === "USD") {
        localStorage.setItem("xlvii_currency", override);
        return override;
      }
      const saved = (localStorage.getItem("xlvii_currency") || "").toUpperCase();
      if (saved === "ZAR" || saved === "USD") return saved;
      const cached = (sessionStorage.getItem("xlvii_currency_auto") || "").toUpperCase();
      if (cached === "ZAR" || cached === "USD") return cached;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1500);
      try {
        const response = await fetch("https://www.cloudflare.com/cdn-cgi/trace", {
          cache: "no-store",
          signal: controller.signal
        });
        clearTimeout(timer);
        const text = await response.text();
        const locLine = text.split(/\r?\n/).find(line => line.startsWith("loc="));
        if (locLine) {
          const currency = locLine.slice(4).trim() === "ZA" ? "ZAR" : "USD";
          sessionStorage.setItem("xlvii_currency_auto", currency);
          return currency;
        }
      } catch (_) {}
      clearTimeout(timer);

      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const languages = navigator.languages || [navigator.language];
      if (timeZone === "Africa/Johannesburg" ||
          languages.some(language => ["en-ZA", "af-ZA", "zu-ZA"].includes(String(language).toLowerCase().replace(/_/g, "-")))) {
        return "ZAR";
      }
      return "USD";
    } catch (_) {
      return "USD";
    }
  })();

  function formatPrice(key, currency) {
    if (key === "S5") return "Request a quote";
    const price = CFG.prices && CFG.prices[key];
    if (!price) return "";
    const amount = currency === "ZAR" ? price.ZAR : price.USD;
    const formatted = currency === "ZAR"
      ? `R${amount.toLocaleString("en-ZA")}`
      : `$${amount.toLocaleString("en-US")}`;
    return `${price.from ? "From " : ""}${formatted}`;
  }

  function addStylesheet() {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/shared/xlvii-widgets.css";
    document.head.appendChild(link);
  }

  if (!document.querySelector('link[href="/shared/xlvii-widgets.css"]')) addStylesheet();

  document.documentElement.style.scrollPaddingBottom = "72px";
  document.body.style.paddingBottom = "calc(64px + env(safe-area-inset-bottom))";
  if (location.pathname === "/" || location.pathname.endsWith("/index.html") && location.pathname.split("/").length === 2) {
    document.body.classList.add("xlvii-home");
  }
  if (location.pathname.includes("/timbur_2D_configurator/")) document.body.classList.add("xlvii-timbur");
  if (location.pathname.includes("/GoodKnightBedding_2D_Configurator/")) document.body.classList.add("xlvii-good-knight");
  if (location.pathname.includes("/Dekara-Designs/")) document.body.classList.add("xlvii-dekara");
  if (location.pathname.includes("/Municipal_Back_Up-")) document.body.classList.add("xlvii-municipal");

  currencyPromise.then(currency => {
    document.querySelectorAll("[data-xlvii-price]").forEach(element => {
      const text = formatPrice(element.dataset.xlviiPrice, currency);
      element.textContent = text;
      element.title = element.dataset.xlviiPrice === "S5"
        ? "Request a quote"
        : "Indicative pricing, subject to confirmation";
      element.style.visibility = "visible";
      element.classList.add("xlvii-price");
    });
  });

  const expires = CFG.founding && CFG.founding.expires;
  const foundingActive = expires && new Date() < new Date(`${expires}T23:59:59`);
  if (foundingActive && document.body.dataset.xlviiFounding !== "off") {
    document.querySelectorAll("[data-xlvii-founding-line]").forEach(element => {
      const currency = localStorage.getItem("xlvii_currency") || sessionStorage.getItem("xlvii_currency_auto");
      element.textContent = currency === "USD" ? CFG.founding.textUSD : CFG.founding.textZAR;
    });
  }

  const mailto = `mailto:${CFG.email || "business@fortyseven.co.za"}?subject=${encodeURIComponent(`Consultation request - ${document.title}`)}`;

  function track(method) {
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: "xlvii_cta_click", method, page: location.pathname });
    }
  }

  function openMail() {
    track("email");
    location.href = mailto;
  }

  let popover = null;
  let lastTrigger = null;

  function closePopover(returnFocus = true) {
    if (!popover) return;
    popover.hidden = true;
    const floatButton = document.querySelector(".xlvii-float");
    if (floatButton) floatButton.setAttribute("aria-expanded", "false");
    if (returnFocus && lastTrigger) lastTrigger.focus();
  }

  function openPopover(trigger) {
    if (popover) closePopover(false);
    popover = document.createElement("div");
    popover.className = "xlvii-popover";
    popover.setAttribute("role", "dialog");
    popover.setAttribute("aria-label", "Book a consultation");
    lastTrigger = trigger;

    if (CFG.bookingUrl) {
      const link = document.createElement("a");
      link.href = CFG.bookingUrl;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "Book a time";
      link.dataset.method = "book";
      popover.appendChild(link);
    }
    if (CFG.whatsappUrl) {
      const link = document.createElement("a");
      link.href = CFG.whatsappUrl;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "WhatsApp";
      link.dataset.method = "whatsapp";
      popover.appendChild(link);
    }
    const emailLink = document.createElement("a");
    emailLink.href = mailto;
    emailLink.textContent = "Email";
    emailLink.dataset.method = "email";
    popover.appendChild(emailLink);

    popover.addEventListener("click", event => {
      const link = event.target.closest("a");
      if (!link) return;
      track(link.dataset.method);
      closePopover(false);
    });
    document.body.appendChild(popover);
    popover.querySelector("a").focus();
  }

  const floatButton = document.createElement("button");
  floatButton.type = "button";
  floatButton.className = "xlvii-float";
  floatButton.setAttribute("aria-haspopup", "dialog");
  floatButton.setAttribute("aria-expanded", "false");
  floatButton.setAttribute("aria-label", "Book a consultation");
  floatButton.innerHTML = `<span class="xlvii-long">Book a consultation</span><span class="xlvii-short" hidden>Book a call</span>`;
  floatButton.addEventListener("click", () => {
    if (!CFG.bookingUrl && !CFG.whatsappUrl) openMail();
    else if (popover && !popover.hidden) closePopover();
    else {
      floatButton.setAttribute("aria-expanded", "true");
      openPopover(floatButton);
    }
  });
  document.body.appendChild(floatButton);

  const media = matchMedia("(max-width: 480px)");
  function resizeLabel() {
    floatButton.querySelector(".xlvii-long").hidden = media.matches;
    floatButton.querySelector(".xlvii-short").hidden = !media.matches;
  }
  resizeLabel();
  media.addEventListener("change", resizeLabel);

  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-xlvii-book]");
    if (trigger) {
      event.preventDefault();
      if (!CFG.bookingUrl && !CFG.whatsappUrl) openMail();
      else openPopover(trigger);
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && popover && !popover.hidden) {
      closePopover();
      floatButton.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("click", event => {
    if (popover && !popover.hidden &&
        !popover.contains(event.target) &&
        !event.target.closest(".xlvii-float") &&
        !event.target.closest("[data-xlvii-book]")) closePopover();
  });

  document.querySelectorAll(".xlvii-ribbon").forEach(ribbon => {
    ribbon.setAttribute("role", "region");
    ribbon.setAttribute("aria-label", "XLVII portfolio demo");
    ribbon.innerHTML = `
      <div class="xlvii-ribbon-left">
        <button type="button" class="xlvii-ribbon-toggle" aria-expanded="false" style="all:unset;display:block;cursor:pointer;width:100%">
          <span class="xlvii-ribbon-label">XLVII portfolio demo</span>
          <span class="xlvii-ribbon-line">${ribbon.dataset.line || ""}</span>
        </button>
        <p class="xlvii-small-print">Pricing is indicative and subject to confirmation once your scope is agreed. Excludes VAT, domain, hosting and third-party licences.</p>
      </div>
      <div class="xlvii-ribbon-right">
        <span class="xlvii-ribbon-chip" data-xlvii-price="${ribbon.dataset.priceKey || ""}" title="Indicative pricing, subject to confirmation"></span>
        <a href="/index.html#pricing">Details</a>
      </div>
    `;
    const toggle = ribbon.querySelector(".xlvii-ribbon-toggle");
    toggle.title = ribbon.dataset.line || "Expand demo details";
    toggle.setAttribute("aria-label", `Demo result: ${ribbon.dataset.line || "Expand details"}`);
    toggle.addEventListener("click", () => {
      if (!matchMedia("(max-width: 480px)").matches) return;
      const expanded = ribbon.classList.toggle("is-expanded");
      toggle.setAttribute("aria-expanded", String(expanded));
      toggle.setAttribute("aria-label", `${expanded ? "Collapse" : "Expand"} demo details: ${ribbon.dataset.line || ""}`);
    });
  });

  if (document.body.dataset.xlviiFounding !== "off") {
    currencyPromise.then(currency => {
      document.querySelectorAll("[data-xlvii-founding-line]").forEach(element => {
        element.textContent = currency === "USD" ? CFG.founding.textUSD : CFG.founding.textZAR;
        element.hidden = !foundingActive;
      });
    });
  }
})();
