/* 무료 맛보기판 이메일 신청 칸 — 소개 페이지와 성향 테스트가 같이 쓴다.
   OPEN 전: 신청을 받아 두고 12월 22일에 보낸다. OPEN 뒤: 받는 대로 보낸다(보내는 일은 book_free_send.py). */
(function () {
  var OPEN = "2026-12-22T08:00:00+09:00";
  var FORM = "https://docs.google.com/forms/d/e/1FAIpQLSfQkyl7-CLDNnOyaxNDpeV-a5BYpqIbybWA_85sFv09NfNLGA/formResponse";
  var root = new URL(".", document.currentScript.src).href;
  function isOpen() { return Date.now() >= Date.parse(OPEN); }
  window.BOOK_OPEN = isOpen();
  window.BOOK_SALE = Date.now() < Date.parse("2027-01-05T00:00:00+09:00");   // 유페이퍼 오픈가 4,410원: 12월 22일~1월 4일
  window.freeForm = function (box, from) {
    var open = isOpen();
    box.innerHTML =
      '<form class="mailbox" novalidate>' +
      '<label class="ml" for="fm-mail">' + (open ? "흐름 열 가지와 첫 장면, 무료로 먼저 읽어 보세요" : "지금 신청하시면 12월 22일에 보내 드려요") + '</label>' +
      (open ? '<p class="ms">신청하시면 이 자리에서 바로 받고, 메일로도 보내 드려요. PDF와 EPUB 두 가지예요.</p>' : '') +
      '<input id="fm-mail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="이메일 주소">' +
      '<label class="ck"><input id="fm-ok" type="checkbox"><span>이메일 수집·이용에 동의해요 (필수)</span></label>' +
      '<p class="mn">무료판을 보내 드리는 데만 쓰고 2027년 1월 31일에 지워요. 구글 설문지에 저장돼요. 동의하지 않으셔도 되지만, 그러면 무료판을 보내 드릴 수 없어요.</p>' +
      '<label class="ck"><input id="fm-news" type="checkbox"><span>다음 책과 할인 소식도 받을게요 (선택, 광고 수신 동의)</span></label>' +
      '<p class="mn">고르시면 그만 받겠다고 하실 때까지 이메일을 보관해요.</p>' +
      '<button class="btn primary" type="submit">' + (open ? "무료 맛보기 받기" : "22일에 무료판 받기") + '</button>' +
      '<p class="me" role="alert"></p></form>';
    var f = box.firstChild, q = function (s) { return f.querySelector(s); }, mail = q("#fm-mail"), err = q(".me"), btn = q("button");
    function direct() {   // 구글이 거절해도 이 화면은 알 수 없어서, 설문지에서 직접 신청하는 길을 둔다
      var p = document.createElement("p"), a = document.createElement("a"); a.href = FORM.replace("formResponse", "viewform"); a.target = "_blank"; a.rel = "noopener"; a.className = "mdirect"; a.textContent = "잘 됐는지 걱정되면 구글 설문지에서 직접 신청하기";
      p.appendChild(a); return p;
    }
    function bad(t, el) { err.textContent = t; if (el) el.focus(); }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var m = mail.value.trim();
      if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[A-Za-z]{2,}$/.test(m)) return bad("이메일 주소를 다시 봐 주세요. 예: name@example.com", mail);
      if (!q("#fm-ok").checked) return bad("‘이메일 수집·이용에 동의해요’를 눌러 주셔야 보내 드릴 수 있어요.", q("#fm-ok"));
      err.textContent = ""; btn.disabled = true; btn.textContent = "신청하는 중";
      open = isOpen();   // 화면을 열어 둔 채 22일 08시를 넘긴 사람도 바로 받는다
      var d = new URLSearchParams();
      d.set("entry.511425248", m); d.set("entry.69789453", "동의"); d.set("entry.1275481742", q("#fm-news").checked ? "받음" : "안 받음"); d.set("entry.1861095062", from() || "direct");
      fetch(FORM, { method: "POST", mode: "no-cors", body: d }).then(function () {
        if (window.gtag) window.gtag("event", "free_signup", { src: from() || "direct" });
        var ok = document.createElement("div"), b = document.createElement("b"), p = document.createElement("p");
        ok.className = "mailok"; ok.setAttribute("role", "status"); ok.tabIndex = -1;
        b.textContent = open ? "신청을 보냈어요. 곧 메일로 받으실 거예요" : "신청을 보냈어요. 12월 22일에 메일로 받으실 거예요";
        p.textContent = "받을 주소: " + m + (open ? "\n30분이 지나도 안 오면 스팸함을 먼저 봐 주세요. 기다리지 않고 여기서 바로 받으셔도 돼요." : "\n주소가 틀렸으면 한 번 더 신청해 주세요. 22일 저녁까지 메일이 안 보이면 이 자리에서 다시 신청하세요. 그때는 화면에서 바로 받으실 수 있어요.");
        ok.appendChild(b); ok.appendChild(p); if (!open) ok.appendChild(direct());
        if (open) [["pdf", "PDF로 받기"], ["epub", "EPUB으로 받기"]].forEach(function (x) {
          var a = document.createElement("a"); a.className = "btn"; a.href = root + "free/jayfield-2027-preview." + x[0]; a.textContent = x[1]; a.setAttribute("download", "");
          a.addEventListener("click", function () { if (window.gtag) window.gtag("event", "free_download", { file_type: x[0] }); });
          ok.appendChild(a);
        });
        box.replaceChildren(ok); ok.focus();
      }).catch(function (e) {
        console.warn("무료판 신청을 보내지 못했습니다", e);
        btn.disabled = false; btn.textContent = "다시 신청하기"; bad("신청이 안 됐어요. 인터넷 연결을 보고 다시 눌러 주세요."); if (!f.querySelector(".mdirect")) f.appendChild(direct());
      });
    });
  };
})();
