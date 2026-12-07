(() => {
  const home = document.createElement("xlvii-home");
  const shadow = home.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        position: fixed;
        z-index: 2147483647;
        top: max(12px, env(safe-area-inset-top));
        right: max(12px, env(safe-area-inset-right));
        display: block;
        font-family: Montserrat, system-ui, sans-serif;
      }

      a {
        display: inline-flex;
        min-height: 52px;
        align-items: center;
        gap: 10px;
        padding: 7px 16px 7px 8px;
        border: 1px solid rgba(255, 255, 255, .36);
        border-radius: 999px;
        background: #7d12ff;
        color: #fff;
        font-size: 13px;
        font-weight: 600;
        line-height: 1.2;
        text-decoration: none;
        transition: background-color .15s ease, transform .15s ease;
      }

      a:hover {
        background: #4a0a99;
        transform: translateY(-1px);
      }

      a:focus-visible {
        outline: 3px solid #b98cff;
        outline-offset: 3px;
      }

      img {
        width: 36px;
        height: 36px;
        flex: none;
        border-radius: 50%;
        background: #7d12ff;
        mix-blend-mode: multiply;
      }

      span {
        font-family: "JetBrains Mono", ui-monospace, monospace;
        letter-spacing: .02em;
        text-transform: uppercase;
      }

      @media (max-width: 480px) {
        a {
          min-height: 46px;
          gap: 8px;
          padding: 6px 12px 6px 6px;
          font-size: 11px;
        }

        img {
          width: 32px;
          height: 32px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        a {
          transition: none;
        }
      }
    </style>
    <a href="/" aria-label="Return to the XLVII home page">
      <img src="/images/xlvii-mark.png" alt="">
      <span>Return home</span>
    </a>
  `;
  document.body.appendChild(home);

  const positionHomeButton = () => {
    const ribbon = document.querySelector(".xlvii-ribbon");
    const top = ribbon ? ribbon.getBoundingClientRect().bottom + 12 : maxSafeInset();
    home.style.top = `${top}px`;
  };

  function maxSafeInset() {
    return 12;
  }

  positionHomeButton();
  addEventListener("resize", positionHomeButton);
  const ribbon = document.querySelector(".xlvii-ribbon");
  if (ribbon && "ResizeObserver" in window) {
    new ResizeObserver(positionHomeButton).observe(ribbon);
  }
})();
